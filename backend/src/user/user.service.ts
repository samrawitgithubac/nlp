import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  changePasswordDto,
  UpdateInstitutionDto,
  UpdateLocationDto,
  UpdateProfessionalDto,
  UpdateUserDto,
} from './dto/user.request.dto';
import * as argon from 'argon2';
import { ApprovalStatus, Role } from 'src/auth/enum';
import { Institution, User } from '@prisma/client';
import { mapToUserResponseDto, UserResponseDto } from './dto';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

    async getUserById(userId: string, role: Role) {
        try {
            // Fetch user by id
            if (role === Role.institution) {
                const institutionalUser = await this.prisma.institution.findUnique({
                    where: {
                        id: userId
                    },
                    include: {
                        status: true,
                        type: true,
                        Location: true,
                    }
                });

        // delete institutionalUser.password;
        return plainToInstance(UserResponseDto, institutionalUser);
      } else {
        const personaluser = await this.prisma.user.findUnique({
          where: {
            id: userId,
          },
          include: {
            AdditionalUserInfo: {
              include: { maritalStatus: true },
            },
            sex: true,
            religion: true,
            MedicalStaff: {
              include: {
                profession: true,
                status: true,
              },
            },
          },
        });

        // delete personaluser.password;
        return mapToUserResponseDto(personaluser);
      }
    } catch (error) {
      console.log(error);
      return new InternalServerErrorException(error.message);
    }
  }

    async getPersonalUserById(userId: string) {
        try {
            // Fetch user by id
            const user = await this.prisma.user.findUnique({
                where: {
                    id: userId,
                },
                include: {
                    AdditionalUserInfo: {
                        include: { maritalStatus: true }
                    },
                    MedicalStaff: {
                        where: {
                            status: {
                                name: ApprovalStatus.approved
                            }
                        },
                        include: {
                            profession: true,
                        }
                    },
                },
            });
            // If no data found, return notfound exception
            if (!user) {
                return new NotFoundException('User not found.');
            }

            // Remove password field from user object
            const { password, ...rest } = user;
            return rest;
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }

    async getInstitutionById(institutionId: string) {
        try {
            const institution = await this.prisma.institution.findUnique({
                where: {
                    id: institutionId,
                    status: {
                        name: ApprovalStatus.approved
                    }
                },
                include: {
                    type: true,
                }
            });
            // If no data found, return notfound exception
            if (!institution) {
                return new NotFoundException('Institution not found.');
            }
            // Remove password field from institution object
            const { password, ...rest } = institution;
            return rest;

        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }

    async getPersonalUsersByNameEmailorPhone(search: string, limit: number = 10, cursor?: string) {
        try {
            // Fetch user by email
            const users = await this.prisma.user.findMany({
                where: {
                    AND: [
                        {
                            OR: [
                                { email: search },
                                { phoneNo: search },
                                { firstName: { contains: search, mode: 'insensitive' } },
                                { lastName: { contains: search, mode: 'insensitive' } },
                            ],
                        },
                        {
                            OR: [
                                // Users with no staff
                                { MedicalStaff: null },
                                // Users with at least one approved staff
                                { MedicalStaff: { is: { status: { name: 'approved' } } } },
                            ],
                        },
                    ],
                },
                take: limit,
                cursor: cursor ? { id: cursor } : undefined,
                include: {
                    MedicalStaff: {
                        where: {
                            status: {
                                name: ApprovalStatus.approved
                            }
                        },
                        include: {
                            profession: true,
                            status: true,
                        }
                    },
                }
            });
            // If no data found, return notfound exception
            if (users.length === 0) {
                return new NotFoundException('User not found.');
            }
            // Remove password field from each user object
            const sanitizedUsers = users.map(({ password, ...rest }) => rest);
            // determine if there is a next page
            let nextCursor: string | null = null;
            if (users.length > limit) {
                const nextItem = users.pop();
                nextCursor = nextItem?.id || null;
            }

            return {
                data: sanitizedUsers,
                meta: {
                    nextCursor,
                    hasMore: nextCursor !== null,
                    limit,
                }
            };
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }

    // async getInstitutionInfoByEmail(email: string, limit: number = 10, cursor?: string) {
    //     try {
    //         // Fetch institution by email
    //         const institutions = await this.prisma.institution.findMany({
    //             where: {
    //                 email: {
    //                     contains: email,
    //                     mode: 'insensitive'
    //                 }
    //             },
    //             take: limit,
    //             cursor: cursor ? { id: cursor } : undefined,
    //             include: {
    //                 type: true,
    //             },
    //         });
    //         // If no data found, return notfound exception
    //         if (institutions.length === 0) {
    //             return new NotFoundException('Institution not found.');
    //         }
    //         // Remove password field from each institution object
    //         const sanitizedInstitution = institutions.map(({ password, ...rest }) => rest);
    //         // determine if there is a next page
    //         let nextCursor: string | null = null;
    //         if (institutions.length > limit) {
    //             const nextItem = institutions.pop();
    //             nextCursor = nextItem?.id || null;
    //         }
    //         return {
    //             data: sanitizedInstitution,
    //             meta: {
    //                 nextCursor,
    //                 hasMore: nextCursor !== null,
    //                 limit,
    //             }
    //         };

    //     } catch (error) {
    //         throw new InternalServerErrorException(error.message);
    //     }
    // }

    // async getUserInfoByPhoneNo(phoneNo: string, limit: number = 10, cursor?: string) {
    //     try {
    //         // Fetch user by phone number
    //         const users = await this.prisma.user.findMany({
    //             where: {
    //                 phoneNo: {
    //                     contains: phoneNo,
    //                     mode: 'insensitive'
    //                 }
    //             },
    //             take: limit,
    //             cursor: cursor ? { id: cursor } : undefined,
    //             include: {
    //                 MedicalStaff: {
    //                     include: {
    //                         profession: true,
    //                     }
    //                 },
    //                 sex: true,
    //             }
    //         });
    //         // If no data found, return notfound exception
    //         if (!users || users.length === 0) {
    //             return new NotFoundException('User not found.');
    //         }
    //         // Remove password field from each user object
    //         const sanitizedUsers = users.map(({ password, ...rest }) => rest);
    //         // determine if there is a next page
    //         let nextCursor: string | null = null;
    //         if (users.length > limit) {
    //             const nextItem = users.pop();
    //             nextCursor = nextItem?.id || null;
    //         }
    //         return {
    //             data: sanitizedUsers,
    //             meta: {
    //                 nextCursor,
    //                 hasMore: nextCursor !== null,
    //                 limit,
    //             }
    //         };

    //     } catch (error) {
    //         throw new InternalServerErrorException(error.message);
    //     }
    // }

    // async getUserbyname(name: string, limit: number = 10, cursor?: string) {
    //     try {
    //         const [firstName, lastName] = name.trim().split(' ');
    //         const users = await this.prisma.user.findMany({
    //             where: {
    //                 AND: [
    //                     {
    //                         firstName: {
    //                             contains: firstName,
    //                             mode: 'insensitive'
    //                         },
    //                     },
    //                     lastName ? {
    //                         lastName: {
    //                             contains: lastName,
    //                             mode: 'insensitive'
    //                         }
    //                     } : {}
    //                 ]
    //             },
    //             take: limit,
    //             cursor: cursor ? { id: cursor } : undefined,
    //             include: {
    //                 MedicalStaff: {
    //                     include: {
    //                         profession: true,
    //                     }
    //                 },
    //             }
    //         });
    //         // If no data found, return notfound exception
    //         if (!users || users.length === 0) {
    //             return new NotFoundException('User not found.');
    //         }
    //         // Remove password field from each user object
    //         const sanitizedUsers = users.map(({ password, ...rest }) => rest);

    //         // determine if there is a next page
    //         let nextCursor: string | null = null;
    //         if (users.length > limit) {
    //             const nextItem = users.pop();
    //             nextCursor = nextItem?.id || null;
    //         }
    //         return {
    //             data: sanitizedUsers,
    //             meta: {
    //                 nextCursor,
    //                 hasMore: nextCursor !== null,
    //                 limit,
    //             }
    //         };
    //     } catch (error) {
    //         throw new InternalServerErrorException(error.message);
    //     }
    // }

    async getInstitutionsByCompanyName(name: string, limit: number = 10, cursor?: string) {
        try {
            const institutions = await this.prisma.institution.findMany({
                where: {
                    companyName: {
                        contains: name,
                        mode: 'insensitive'
                    },
                    status: {
                        name: ApprovalStatus.approved
                    }
                },
                take: limit + 1,
                cursor: cursor ? { id: cursor } : undefined,
                include: {
                    type: true
                }
            })
            // If no data found, return notfound exception
            if (institutions.length === 0) {
                return new NotFoundException('Institution not found.');
            }
            // Remove password field from each institution object
            const sanitizedInstitution = institutions.map(({ password, ...rest }) => rest);
            // determine if there is a next page
            let nextCursor: string | null = null;
            if (institutions.length > limit) {
                const nextItem = institutions.pop();
                nextCursor = nextItem?.id || null;
            }
            return {
                data: sanitizedInstitution,
                meta: {
                    nextCursor,
                    hasMore: nextCursor !== null,
                    limit,
                }
            };
        } catch (error) {
            throw new InternalServerErrorException(error.message)
        }
    }

    async getInstitutionLocations(institutionId: string, limit: number = 10, cursor?: string) {
        try {
            const locations = await this.prisma.location.findMany({
                where: {
                    institutionId: institutionId
                },
                take: limit + 1,
                cursor: cursor ? { id: cursor } : undefined,
            })
            // If no data found, return notfound exception
            if (!locations || locations.length === 0) {
                return new NotFoundException('User not found.');
            }

            // determine if there is a next page
            let nextCursor: string | null = null;
            if (locations.length > limit) {
                const nextItem = locations.pop();
                nextCursor = nextItem?.id || null;
            }
            return {
                data: locations,
                meta: {
                    nextCursor,
                    hasMore: nextCursor !== null,
                    limit,
                }
            };
        }
        catch (error) {
            throw new InternalServerErrorException(error.message)
        }
    }

  async updateUserInfo(user: any, dto: UpdateUserDto) {
    try {
      let credentialsTakenError = [];
      // Check if email is provided and already exists
      if (dto.email) {
        const emailExists = await this.prisma.user.findFirst({
          where: { email: dto.email },
        });

        if (emailExists && emailExists.id !== user.id) {
          credentialsTakenError.push('Email already exists.');
        }
      }

      // Check if phone number is provided and already exists
      if (dto.phoneNo) {
        const phoneNoExists = await this.prisma.user.findFirst({
          where: { phoneNo: dto.phoneNo },
        });

        if (phoneNoExists && phoneNoExists.id !== user.id) {
          credentialsTakenError.push('Phone number already exists.');
        }
      }
      // If email or phone number already exists, return forbidden exception
      if (credentialsTakenError.length > 0) {
        return new ForbiddenException(credentialsTakenError.join(' '));
      }
      // Update user info
      const updatedUser = await this.prisma.user.update({
        where: {
          id: user.id,
        },
        data: {
          ...dto,
          emailVerified:
            dto.email && dto.email !== user.email ? false : undefined,
          phoneNoVerified:
            dto.phoneNo && dto.phoneNo !== user.phoneNo ? false : undefined,
          sex: dto.sex ? { connect: { type: dto.sex } } : undefined,
          religion: dto.religion
            ? { connect: { type: dto.religion } }
            : undefined,
          AdditionalUserInfo: {
            upsert: {
              update: {
                maritalStatus: dto.maritalStatus
                  ? { connect: { type: dto.maritalStatus } }
                  : undefined,
              },
              create: {
                maritalStatus: dto.maritalStatus
                  ? { connect: { type: dto.maritalStatus } }
                  : undefined,
              },
            },
          },
        },
        include: {
          AdditionalUserInfo: {
            include: { maritalStatus: true },
          },
          sex: true,
          religion: true,
        },
      });
      delete updatedUser.password;
      return updatedUser;
    } catch (error) {
      return new ForbiddenException(error.message);
    }
  }

  async updateprofessionalInfo(userId: string, dto: UpdateProfessionalDto) {
    try {
      // Fetch user by id
      const medicalInfo = await this.prisma.medicalStaff.findFirst({
        where: {
          userId: userId,
        },
      });
      // Update medical staff
      const updatedprofessional = await this.prisma.medicalStaff.update({
        where: {
          userId: userId,
        },
        data: {
          ...dto,
          profession: dto.profession
            ? { connect: { name: dto.profession } }
            : undefined,
          status:
            dto.licenseNumber && dto.licenseNumber !== medicalInfo.licenseNumber
              ? { connect: { name: ApprovalStatus.pending } }
              : undefined,
        },
        include: {
          profession: true,
          status: true,
        },
      });

      return updatedprofessional;
    } catch (error) {
      return new InternalServerErrorException(error.message);
    }
  }

  async updateInstitutionInfo(institution: any, dto: UpdateInstitutionDto) {
    try {
      // Update institution info
      const updatedInstitution = await this.prisma.institution.update({
        where: {
          id: institution.id,
        },
        data: {
          ...dto,
          emailVerified:
            dto.email !== '' && dto.email !== institution.email
              ? false
              : undefined,
          phoneNoVerified:
            dto.phoneNo !== '' && dto.phoneNo !== institution.phoneNo
              ? false
              : undefined,
          type: dto.type ? { connect: { name: dto.type } } : undefined,
          status:
            dto.license && dto.license !== institution.license
              ? { connect: { name: ApprovalStatus.pending } }
              : undefined,
        },
        include: {
          status: true,
        },
      });

      delete updatedInstitution.password;
      return updatedInstitution;
    } catch (error) {
      return new ForbiddenException(error.message);
    }
  }

  async updateLocationInfo(
    institutionId: string,
    locationId: string,
    dto: UpdateLocationDto,
  ) {
    try {
      // Check if location already exists
      const locationExists = await this.prisma.location.findFirst({
        where: {
          id: locationId,
          institutionId: institutionId,
        },
      });

      if (!locationExists) {
        return new NotFoundException('Location not found.');
      }
      // Update location info
      const updatedLocation = await this.prisma.location.update({
        where: {
          id: locationId,
        },
        data: {
          ...dto,
        },
      });
      return updatedLocation;
    } catch (error) {
      return new ForbiddenException(error.message);
    }
  }
  async changePassword(userId: string, role: Role, dto: changePasswordDto) {
    try {
      if (role === Role.institution) {
        const institution = await this.prisma.institution.findUnique({
          where: {
            id: userId,
          },
        });
        const isPasswordValid = await argon.verify(
          institution.password,
          dto.oldPassword,
        );
        // If old password is incorrect, return forbidden exception
        if (!isPasswordValid) {
          return new ForbiddenException('Old password is incorrect.');
        }
        // Update password after hashing
        const newPassword = await argon.hash(dto.newPassword);
        await this.prisma.institution.update({
          where: {
            id: userId,
          },
          data: {
            password: newPassword,
          },
        });
      } else {
        const user = await this.prisma.user.findUnique({
          where: {
            id: userId,
          },
        });
        const isPasswordValid = await argon.verify(
          user.password,
          dto.oldPassword,
        );
        // If old password is incorrect, return forbidden exception
        if (!isPasswordValid) {
          return new ForbiddenException('Old password is incorrect.');
        }
        // Update password after hashing
        const newPassword = await argon.hash(dto.newPassword);
        await this.prisma.user.update({
          where: {
            id: userId,
          },
          data: {
            password: newPassword,
          },
        });
      }

      return 'Password changed successfully.';
    } catch (error) {
      return new InternalServerErrorException(error.message);
    }
  }

  async deleteUser(userId: string, role: Role) {
    try {
      // Delete user and all related data
      if (role === Role.institution) {
        const deletedInstitution = await this.prisma.institution.delete({
          where: {
            id: userId,
          },
        });
      } else {
        await this.prisma.user.delete({
          where: {
            id: userId,
          },
        });
      }
      // If user is deleted successfully, return success message
      return 'User deleted successfully.';
    } catch (error) {
      return new ForbiddenException(error.message);
    }
  }
}
