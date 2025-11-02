import { BadRequestException, ForbiddenException, Injectable, InternalServerErrorException, UnauthorizedException } from "@nestjs/common";
import { JsonWebTokenError, JwtService, TokenExpiredError } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import * as argon from 'argon2';
import { PrismaService } from "src/prisma/prisma.service";
import { InstitutionSignUpDto, ProfessionalSignUpDto, SignInDto, SignUpDto } from "./dto";
// import * as twilio from 'twilio';
import { EmailService } from "src/email/email.service";
import { UserService } from "src/user/user.service";
import { ApprovalStatus, Role, Sex } from "./enum/auth.enum";
import { generateSecureNumericOtp } from "src/utils/generateSecureNumericOtp";

@Injectable()
export class AuthService {
    constructor(private prisma: PrismaService, private mail: EmailService, private user: UserService, private jwt: JwtService, private config: ConfigService) { }

    private async checkCredentials(email?: string, phoneNo?: string) {
        const errors = [];
        if (email) {
            const exists = await this.prisma.user.findUnique({ where: { email } });
            const institutionEmail = await this.prisma.institution.findUnique({ where: { email } });
            if (exists || institutionEmail) errors.push('Email already taken.');
        }
        if (phoneNo) {
            const exists = await this.prisma.user.findUnique({ where: { phoneNo } });
            const institutionPhoneNo = await this.prisma.institution.findUnique({ where: { phoneNo } });
            if (exists || institutionPhoneNo) errors.push('Phone number already taken.');
        }
        if (errors.length) {
            return new ForbiddenException(errors.length === 2 ? 'Email and Phone number already taken.' : errors.join(' '));
        }
    }

    async signUp(dto: SignUpDto) {
        try {
            // Check if the credential taken
            const credentialTaken = await this.checkCredentials(dto.email, dto.phoneNo);
            if (credentialTaken) {
                return credentialTaken;
            }

            const hashedPassword = await argon.hash(dto.password);

            const user = await this.prisma.user.create({
                data: {
                    ...dto,
                    password: hashedPassword,
                    role: { connect: { type: Role.user } },
                    sex: { connect: { type: dto.sex } }, // Adjusted to match the expected nested input
                    // maritalStatus: { connect: { type: dto.maritalStatus } }, // Corrected to match the expected nested input
                    religion: { connect: { type: dto.religion } }, // Corrected to match the expected nested input
                },
            });

            // Send otp verification email
            const emailSent = await this.sendOtpEmail(dto.email);

            if (!emailSent) {
                await this.prisma.user.delete({ where: { id: user.id } }); // Rollback user creation if email sending fails
                throw new InternalServerErrorException('Email not accepted by server');
            }

            return { message: 'User created and email verification sent successfully.' };
        } catch (error) {
            return new InternalServerErrorException(error.message)
        }
    }

    async signUpProfessional(dto: ProfessionalSignUpDto) {
        try {
            // Check if the credential taken
            const credentialTaken = await this.checkCredentials(dto.email, dto.phoneNo);
            if (credentialTaken) {
                return credentialTaken;
            }

            const hashedPassword = await argon.hash(dto.password);

            const user = await this.prisma.user.create({
                data: {
                    firstName: dto.firstName,
                    lastName: dto.lastName,
                    email: dto.email,
                    phoneNo: dto.phoneNo,
                    // dateOfBirth: dto.dateOfBirth,
                    password: hashedPassword,
                    role: { connect: { type: Role.professional } },
                    sex: { connect: { type: dto.sex } }, // Adjusted to match the expected nested input
                    // maritalStatus: { connect: { type: dto.maritalStatus } }, // Corrected to match the expected nested input
                    religion: { connect: { type: dto.religion } }, // Corrected to match the expected nested input
                    MedicalStaff: {
                        create: {
                            profession: { connect: { name: dto.profession } },
                            licenseNumber: dto.licenseNumber,
                            status: { connect: { name: ApprovalStatus.pending } }, // Adjusted to match the expected nested input
                        }
                    },
                },
            });

            // Send otp verification email
            const emailSent = await this.sendOtpEmail(dto.email);

            if (!emailSent) {
                await this.prisma.user.delete({ where: { id: user.id } }); // Rollback user creation if email sending fails
                throw new InternalServerErrorException('Email not accepted by server');
            }

            return { message: 'User created and email verification sent successfully.' };

        } catch (error) {
            return new InternalServerErrorException(error.message)
        }
    }

    async signUpInstitution(dto: InstitutionSignUpDto) {
        try {
            // Check if the credential taken
            const credentialTaken = await this.checkCredentials(dto.email, dto.phoneNo);
            if (credentialTaken) {
                return credentialTaken;
            }

            const hashedPassword = await argon.hash(dto.password);
            const institution = await this.prisma.institution.create({
                data: {
                    companyName: dto.companyName,
                    email: dto.email,
                    phoneNo: dto.phoneNo,
                    password: hashedPassword,
                    license: dto.license,
                    type: { connect: { name: dto.type } },
                    status: { connect: { name: ApprovalStatus.pending } },
                    role: { connect: { type: Role.institution } },
                    Location: {
                        create: {
                            ...dto.location,
                        }
                    },
                },
            });

            // Send otp verification email
            const emailSent = await this.sendOtpEmail(dto.email);

            if (!emailSent) {
                await this.prisma.institution.delete({ where: { id: institution.id } }); // Rollback institution creation if email sending fails
                throw new InternalServerErrorException('Email not accepted by server');
            }

            return { message: 'Inistitution created and email verification sent successfully.' };
        } catch (err) {
            throw new InternalServerErrorException(err.message);
        }
    }

    async signIn(dto: SignInDto) {
        try {
            // check if user exists
            const personalUser = await this.prisma.user.findUnique({
                where: {
                    email: dto.email
                },
                include: {
                    role: true,
                    MedicalStaff: {
                        include: {
                            status: true,
                        },
                    }
                },
            });
            const institutionalUser = await this.prisma.institution.findUnique({
                where: {
                    email: dto.email
                },
                include: {
                    role: true,
                    status: true,
                }
            });

            const user = personalUser ? personalUser : institutionalUser; // Check if either user or institution exists
            if (!user) {
                return new ForbiddenException('Invalid credentials.');
            }

            // check if password is valid
            const isPasswordValid = await argon.verify(user.password, dto.password);
            if (!isPasswordValid) {
                return new ForbiddenException('Invalid credentials.');
            }

            // check the user's verification status
            if (!user.emailVerified && !user.phoneNoVerified) {

                // Send otp verification email
                const emailSent = await this.sendOtpEmail(dto.email);

                if (!emailSent) {
                    throw new InternalServerErrorException('Email not accepted by server');
                }

                return { message: 'Email verification sent successfully. Verify your email.' };
            }

            // // check if user is institution and not approved
            // if ('status' in user && user.role.type === Role.institution && user.status.name !== ApprovalStatus.approved) {
            //     return new ForbiddenException('Institution not approved.');
            // }
            // // check if user is medical staff and not approved  
            // else if ('MedicalStaff' in user && user.role.type === Role.professional && user.MedicalStaff.status.name !== ApprovalStatus.approved) {
            //     return new ForbiddenException('Medical staff user not approved.');
            // }

            return this.signToken(user.id, user.email, user.role.type);
        } catch (error) {
            return new BadRequestException(error.message);

        }
    }

    async googleLogin(req, role: Role) {
        if (!req.user) {
            throw new UnauthorizedException('No user from Google');
        }

        console.log('User Info from Google', req.user);

        // 1. Check if the user exists in your DB
        const existingUser = role === Role.institution ? await this.prisma.institution.findUnique({
            where: { email: req.user.email },
            include: { role: true }
        }) : await this.prisma.user.findUnique({
            where: { email: req.user.email },
            include: { role: true }
        });
        // 2. If not, create a new user
        if (!existingUser) {
            // If user does not exist, create a new user
            const newUser = role === Role.institution ? await this.prisma.institution.create({
                data: {
                    email: req.user.email,
                    phoneNo: req.user.phoneNo ?? undefined, // Google may not provide phone number
                    companyName: req.user.firstName,
                    role: { connect: { type: role } }, // Default role
                    emailVerified: true, // Assuming Google-verified emails are trusted
                    phoneNoVerified: req.user.phoneNo ? true : false, // If phone number is provided, mark as verified
                },
                include: {
                    role: true,
                }
            }) : await this.prisma.user.create({
                data: {
                    email: req.user.email,
                    firstName: req.user.firstName,
                    lastName: req.user.lastName,
                    // Google may not provide phone number
                    sex: req.user.gender && Object.values(Sex).includes(req.user.gender.toLowerCase())
                        ? { connect: { type: req.user.gender.toLowerCase() } }
                        : undefined,
                    role: { connect: { type: role } }, // Default role
                    emailVerified: true, // Assuming Google-verified emails are trusted
                    phoneNoVerified: req.user.phoneNo ? true : false, // If phone number is provided, mark as verified
                },
                include: {
                    role: true,
                }
            });
            return await this.signToken(newUser.id, newUser.email, newUser.role.type);
        }

        return await this.signToken(existingUser.id, existingUser.email, existingUser.role.type);
    }

    async signToken(userId: string, email: string, role: string): Promise<{ access_token: string, refresh_token: string }> {
        const payload = {
            sub: userId,
            email,
            role
        };

        // sign token
        const access_secret = this.config.get('ACCESS_TOKEN_SECRET');
        const refresh_secret = this.config.get('REFRESH_TOKEN_SECRET');
        const access_token = await this.jwt.signAsync(payload, {
            expiresIn: '60m',
            secret: access_secret,
        })
        const refresh_token = await this.jwt.signAsync({ sub: payload.sub }, {
            expiresIn: '7d',
            secret: refresh_secret,
        })

        return {
            access_token: access_token,
            refresh_token: refresh_token
        }
    }



    async refreshToken(refreshToken: string) {
        try {
            const refresh_secret = this.config.get('REFRESH_TOKEN_SECRET');

            // Verify refresh token
            const payload = await this.jwt.verifyAsync(refreshToken, {
                secret: refresh_secret,
            });
            const personalUser = await this.prisma.user.findUnique({
                where: {
                    id: payload.sub,
                },
                include: {
                    role: true,
                },
            });
            const institutionalUser = await this.prisma.institution.findUnique({
                where: {
                    id: payload.sub,
                },
                include: {
                    role: true,
                },
            });

            const user = personalUser ? personalUser : institutionalUser; // Check if either user or institution exists
            if (!user) {
                throw new UnauthorizedException('User not found');
            }
            // Sign and return new access token
            return this.signToken(user.id, user.email, user.role.type);
        } catch (error) {
            if (
                error instanceof JsonWebTokenError ||
                error instanceof TokenExpiredError
            ) {
                throw new UnauthorizedException('Invalid or expired refresh token');
            }

            throw new InternalServerErrorException(error.message);
        }
    }



    async checkEmailVerificationStatus(email: string) {
        try {
            // Check if the user exists
            const personalUser = await this.prisma.user.findUnique({

                where: {
                    email
                },
                include: {
                    role: true,
                },
            });

            const institutionalUser = await this.prisma.institution.findUnique({
                where: {
                    email
                },
                include: {
                    role: true,
                },
            });

            const user = personalUser ? personalUser : institutionalUser;
            if (!user) {
                return new ForbiddenException('User not found.');
            }

            // Check if the email is already verified
            if (user.emailVerified) {
                return new ForbiddenException('Email already verified.');
            }
            return user; // Return the user object if it exists and email is not verified
        }
        catch (error) {
            return new InternalServerErrorException(error.message);
        }
    }

    async checkPhoneVerificationStatus(phoneNo: string) {
        try {
            // Check if the user exists
            const personalUser = await this.prisma.user.findUnique({
                where: {
                    phoneNo
                },
                include: {
                    role: true,
                },
            });
            const institutionalUser = await this.prisma.institution.findUnique({
                where: {
                    phoneNo
                },
                include: {
                    role: true,
                },
            });
            const user = personalUser ? personalUser : institutionalUser;
            if (!user) {
                return new ForbiddenException('User not found.');
            }

            // Check if the phone number is already verified
            if (user.phoneNoVerified) {
                return new ForbiddenException('Phone number already verified.');
            }
            return user; // Return the user object if it exists and phone number is not verified
        }
        catch (error) {
            return new InternalServerErrorException(error.message);
        }
    }

    async sendOtpEmail(email: string) {
        // Generate OTP and save it to the database
        const otp = generateSecureNumericOtp(); // Generate a 6-character OTP
        await this.prisma.emailOtp.create({
            data: {
                otp,
                email,
                expiresAt: new Date(Date.now() + 5 * 60 * 1000), // Expires in 5 minutes
            },
        });

        // Replace OTP placeholder in email content
        const emailHtml = `
            <p>Hello,</p>
            <p>Your OTP for email verification is: <strong>${otp}</strong>.</p>
            <p>This OTP is valid for 5 minutes.</p>
            <p>If you did not request this OTP, please ignore this email.</p>
            <p>Thank you,</p>
            <p>Tena Link Team</p>
        `;

        // Send the email
        const result = await this.mail.sendMail(email, 'Verify Your Email', emailHtml);
        return result.accepted.includes(email);
    }

    async sendEmailVerification(email: string): Promise<{ message: string }> {
        try {
            // Check if the user exists and if the email is verified
            const status = await this.checkEmailVerificationStatus(email);
            if (status instanceof Error) {
                return status;
            }
            // Send otp verification email
            const emailSent = await this.sendOtpEmail(email);
            if (!emailSent) {
                throw new InternalServerErrorException('Email not accepted by server');
            }

            return { message: 'Email verification sent successfully.' };
        } catch (error) {
            console.error('Error sending email verification:', error);
            return new InternalServerErrorException(error.message);
        }
    }




    async verifyEmail(email: string, otp: string) {
        try {
            // Check if the user exists and if the email is verified
            const status = await this.checkEmailVerificationStatus(email);
            if (status instanceof Error) {
                return status;
            }

            const user = status; // Use the user object returned from checkEmailVerificationStatus
            // verify otp
            const emailVerification = await this.prisma.emailOtp.findFirst({
                where: {
                    email,
                    otp,
                }
            });

            if (!emailVerification || emailVerification.expiresAt.getTime() < Date.now()) {
                return new ForbiddenException('Invalid or expired OTP.');
            }
            // update user emailVerified status
            if (user.role.type === Role.institution) {
                await this.prisma.institution.update({
                    where: {
                        email
                    },
                    data: {
                        emailVerified: true
                    }
                });
            } else {
                await this.prisma.user.update({
                    where: {
                        email
                    },
                    data: {
                        emailVerified: true
                    }
                });
            }
            // delete otp from database
            await this.prisma.emailOtp.deleteMany({
                where: {
                    email
                }
            });

            return this.signToken(user.id, user.email, user.role.type);
        } catch (error) {
            return new InternalServerErrorException(error.message);
        }
    }

    // async sendsmsVerification(phoneNo: string) {
    //     try {
    //         // Check if the user exists and if the phone number is verified
    //         const status = await this.checkPhoneVerificationStatus(phoneNo);
    //         if (status instanceof Error) {
    //             return status;
    //         }

    //         // generate otp and save to database
    //         const otp =  this.generateSecureNumericOtp();
    //         await this.prisma.phoneNoOtp.create({
    //             data: {
    //                 otp,
    //                 phoneNo,
    //                 expiresAt: new Date(Date.now() + 1000 * 60 * 5)
    //             }
    //         });

    //         // send sms verification
    //         const accountSid = this.config.get('TWILIO_ACCOUNT_SID');
    //         const authToken = this.config.get('TWILIO_AUTH_TOKEN');
    //         // const clinet = twilio(accountSid, authToken)
    //         // clinet.messages.create({
    //         //     body: `Your verification number is ${otp}. This OTP is valid for 5 minutes.`,
    //         //     from: this.config.get('TWILIO_PHONE_NUMBER'),
    //         //     to: phoneNo
    //         // });

    //         console.log('OTP sent successfully.');
    //         return 'otp send successfully.'
    //     } catch (error) {
    //         return new InternalServerErrorException(error.message);
    //     }
    // }

    // async verifyPhoneNo(phoneNo: string, otp: string) {
    //     try {
    //         // Check if the user exists and if the phone number is verified
    //         const status = await this.checkPhoneVerificationStatus(phoneNo);
    //         if (status instanceof Error) {
    //             return status;
    //         }
    //         const user = status; // Use the user object returned from checkPhoneVerificationStatus
    //         // verify otp
    //         const phoneNoOtp = await this.prisma.phoneNoOtp.findFirst({
    //             where: {
    //                 phoneNo,
    //                 otp
    //             }
    //         });
    //         if (!phoneNoOtp || phoneNoOtp.expiresAt.getTime() < Date.now()) {
    //             return new ForbiddenException('Invalid or expired OTP.');
    //         }
    //         // update phoneNoVerified status
    //         if (user.role.type === Role.institution) {
    //             await this.prisma.institution.update({
    //                 where: {
    //                     phoneNo
    //                 },
    //                 data: {
    //                     emailVerified: true
    //                 }
    //             });
    //         } else {
    //             await this.prisma.user.update({
    //                 where: {
    //                     phoneNo
    //                 },
    //                 data: {
    //                     emailVerified: true
    //                 }
    //             });
    //         }
    //         await this.prisma.phoneNoOtp.deleteMany({
    //             where: {
    //                 phoneNo
    //             }
    //         });
    //         return this.signToken(user.id, user.email, user.role.type);
    //     } catch (error) {
    //         return new InternalServerErrorException(error.message);
    //     }
    // }

    async sendResetPasswordEmail(email: string) {
        try {
            // Check if the user exists
            const personalUser = await this.prisma.user.findUnique({
                where: {
                    email
                },
                include: {
                    role: true,
                },
            });
            const institutionalUser = await this.prisma.institution.findUnique({
                where: {
                    email
                },
                include: {
                    role: true,
                },
            });

            const user = personalUser ? personalUser : institutionalUser;
            if (!user) {
                return new ForbiddenException('User not found.');
            }

            // Generate OTP and save it to the database
            const otp = generateSecureNumericOtp(); //  Generate a 6-character OTP
            await this.prisma.emailOtp.create({
                data: {
                    otp,
                    email,
                    expiresAt: new Date(Date.now() + 5 * 60 * 1000), // Expires in 5 minutes
                },
            });

            // Send token via email 
            const emailHtml = `
                <p>Hello,</p>
                <p>Your OTP for password reset is: <strong>${otp}</strong>.</p>
                <p>This OTP is valid for 5 minutes.</p>
                <p>If you did not request this OTP, please ignore this email.</p>
                <p>Thank you,</p>
                <p>Tena Link Team</p>
            `;

            const emailSent = await this.mail.sendMail(email, 'Reset Your Password', emailHtml);

            if (!emailSent) {
                throw new InternalServerErrorException('Email not accepted by server');
            }

            return 'Password reset OTP sent successfully.';
        } catch (error) {
            return new InternalServerErrorException(error.message);
        }
    }

    async resetPassword(email: string, OTP: string, newPassword: string) {
        try {
            // Check if the user exists
            const personalUser = await this.prisma.user.findUnique({
                where: {
                    email
                },
                include: {
                    role: true,
                },
            });
            const institutionalUser = await this.prisma.institution.findUnique({
                where: {
                    email
                },
                include: {
                    role: true,
                },
            });

            const user = personalUser ? personalUser : institutionalUser;
            if (!user) {
                return new ForbiddenException('User not found.');
            }
            // Verify OTP
            const emailOtp = await this.prisma.emailOtp.findFirst({
                where: {
                    email,
                    otp: OTP,
                }
            });
            // Verify if the OTP exists and is not expired
            if (!emailOtp || emailOtp.expiresAt.getTime() < Date.now()) {
                return new ForbiddenException('Invalid or expired OTP.');
            }
            const hashedPassword = await argon.hash(newPassword);
            if (user.role.type === Role.institution) {
                await this.prisma.institution.update({
                    where: { id: user.id },
                    data: {
                        password: hashedPassword,
                        emailVerified: true,
                    },
                });
            } else {
                await this.prisma.user.update({
                    where: { id: user.id },
                    data: {
                        password: hashedPassword,
                        emailVerified: true,
                    },
                });
            }
            // Delete the OTP after successful password reset
            await this.prisma.emailOtp.deleteMany({
                where: {
                    email
                }
            });
            return this.signToken(user.id, user.email, user.role.type);
        } catch (error) {
            return new InternalServerErrorException(error.message);
        }
    }

    async internalUserSignIn(email: string, password: string) {
        try {
            // Check if the user exists
            const internalUser = await this.prisma.internalUser.findUnique({
                where: {
                    email,
                },
                include: {
                    role: true,
                },
            });
            if (!internalUser) {
                return new ForbiddenException('Invalid credentials.');
            }
            // Check if the password is valid
            const isPasswordValid = await argon.verify(internalUser.password, password);
            if (!isPasswordValid) {
                return new ForbiddenException('Invalid credentials.');
            }

            return this.signToken(internalUser.id, internalUser.email, internalUser.role.type);
        } catch (error) {
            return new InternalServerErrorException(error.message);
        }
    }
}