import {
  Body,
  Controller,
  Post,
  HttpCode,
  HttpStatus,
  Res,
  ForbiddenException,
  BadRequestException,
  UnauthorizedException,
  Get,
  UseGuards,
  Req,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { EmailDto, EmailOtpDto, InstitutionSignUpDto, ProfessionalSignUpDto, PhoneNoDto, PhoneNoOtpDto, RefreshTokenDto, ResetPassDto, SignInDto, SignUpDto } from './dto';
import { Response } from 'express';
import * as jwt from 'jsonwebtoken';
import { AuthGuard } from '@nestjs/passport';
import { Role } from './enum';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) { }

  @Get('google')
  async googleAuth(@Query('role') role: Role, @Res() res: Response) {
    const statePayload = { role }; // e.g., "doctor" or "patient"
    const signedState = jwt.sign(statePayload, process.env.STATE_SECRET, { expiresIn: '10m' });

    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
      `client_id=${process.env.GOOGLE_CLIENT_ID}` +
      `&redirect_uri=${encodeURIComponent(process.env.BASE_URL + '/auth/google/callback')}` +
      `&response_type=code` +
      `&scope=openid%20email%20profile%20https://www.googleapis.com/auth/user.birthday.read%20https://www.googleapis.com/auth/user.gender.read%20https://www.googleapis.com/auth/user.phonenumbers.read` +
      `&state=${encodeURIComponent(signedState)}`;

    res.redirect(googleAuthUrl);
  }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleAuthRedirect(@Query('state') state: string, @Req() req, @Res() res: Response) {
    try {
      // Verify the state
      const decodedState = jwt.verify(state, process.env.STATE_SECRET) as { role: Role };

      const role = decodedState.role || Role.user;
      const tokenData = await this.authService.googleLogin(req, role);

      // Redirect with tokens
      return res.redirect(
        `http://127.0.0.1:5633/?access_token=${tokenData.access_token}&refresh_token=${tokenData.refresh_token}`
      );
    } catch (err) {
      console.error('Invalid or expired state:', err.message);
      return res.redirect('http://127.0.0.1:5633/?error=invalid_state');
    }
  }


  @ApiOperation({ summary: 'Sign up a user' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'User created successfully.' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid input.' })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'User already exists .' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Server error.' })
  @Post('signup')
  signUp(@Body() dto: SignUpDto) {
    return this.authService.signUp(dto);
  }

  @ApiOperation({ summary: 'Sign up a medical staff' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Medical staff created successfully.' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid input.' })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'User already exists with the provided credentials.' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Server error.' })
  @Post('signup/medical-staff')
  signUpProfessional(@Body() dto: ProfessionalSignUpDto) {
    return this.authService.signUpProfessional(dto);
  }

  @ApiOperation({ summary: 'Sign up an institution' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Institution created successfully.' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid input.' })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'User already exists with the provided credentials.' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Server error.' })
  @Post('signup/institution')
  signUpInstitution(@Body() dto: InstitutionSignUpDto) {
    return this.authService.signUpInstitution(dto);
  }

  @Post('signin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sign in a user' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Sign-in successful.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Invalid credentials.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input.',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Email or Phone Number not verified.',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Server error.'
  })
  async signIn(@Body() dto: SignInDto, @Res() res: Response) {
    const result = await this.authService.signIn(dto);

    if (result instanceof ForbiddenException) {
      return res.status(HttpStatus.FORBIDDEN).json({ error: result.message });
    }
    if (result instanceof UnauthorizedException) {
      return res.status(HttpStatus.UNAUTHORIZED).json({ error: result.message });
    }

    return res.status(HttpStatus.OK).json({
      message: 'Sign-in successful.',
      tokens: result,
    });
  }

  @Post('refresh-token')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token using refresh token' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Token refreshed successfully.',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Invalid refresh token.',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Server error.',
  })
  async refreshToken(
    @Body() dto: RefreshTokenDto,
    @Res() res: Response,
  ) {
    const result = await this.authService.refreshToken(dto.refreshToken);

    if (result instanceof Error) {
      return res
        .status(HttpStatus.INTERNAL_SERVER_ERROR)
        .json({ error: result.message });
    }

    return res.status(HttpStatus.OK).json({
      message: 'Token refreshed successfully.',
      tokens: result,
    });
  }

  @Post('email/send-verification')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send verification email' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Verification email sent.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid email address.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: "User doesn't exists with the provided email.",
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'The user email already verified.',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Server error.',
  })
  async sendEmailVerification(@Body() dto: EmailDto, @Res() res: Response) {
    const result = await this.authService.sendEmailVerification(dto.email);

    if (result instanceof Error) {
      return res.status(HttpStatus.BAD_REQUEST).json({ error: result.message });
    }

    return res.status(HttpStatus.OK).json(result);
  }

  @Post('email/verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify email with OTP' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Email verified successfully.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User not found.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Email already verified.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Invalid OTP.',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Server error.',
  })
  async verifyEmail(
    @Body() dto: EmailOtpDto,
    @Res() res: Response,
  ) {
    const result = await this.authService.verifyEmail(dto.email, dto.otp);

    if (result instanceof Error) {
      return res.status(HttpStatus.FORBIDDEN).json({ error: result.message });
    }

    return res.status(HttpStatus.OK).json({
      result,
    });
  }

  // @Post('sms/send-verification')
  // @HttpCode(HttpStatus.OK)
  // @ApiOperation({ summary: 'Send verification SMS' })
  // @ApiResponse({
  //   status: HttpStatus.OK,
  //   description: 'Verification SMS sent.',
  // })
  // @ApiResponse({
  //   status: HttpStatus.BAD_REQUEST,
  //   description: 'Invalid phone number.',
  // })
  // @ApiResponse({
  //   status: HttpStatus.INTERNAL_SERVER_ERROR,
  //   description: 'Server error.',
  // })
  // async sendSmsVerification(@Body() dto: PhoneNoDto, @Res() res: Response) {
  //   const result = await this.authService.sendsmsVerification(dto.phoneNo);

  //   if (result instanceof Error) {
  //     return res.status(HttpStatus.BAD_REQUEST).json({ error: result.message });
  //   }

  //   return res.status(HttpStatus.OK).json({ message: result });
  // }

  // @Post('sms/verify')
  // @HttpCode(HttpStatus.OK)
  // @ApiOperation({ summary: 'Verify phone number with OTP' })
  // @ApiResponse({
  //   status: HttpStatus.OK,
  //   description: 'Phone number verified successfully.',
  // })
  // @ApiResponse({
  //   status: HttpStatus.FORBIDDEN,
  //   description: 'Invalid OTP.',
  // })
  // @ApiResponse({
  //   status: HttpStatus.INTERNAL_SERVER_ERROR,
  //   description: 'Server error.',
  // })
  // async verifyPhoneNo(
  //   @Body() dto: PhoneNoOtpDto,
  //   @Res() res: Response,
  // ) {
  //   const result = await this.authService.verifyPhoneNo(dto.phoneNo, dto.otp);

  //   if (result instanceof Error) {
  //     return res.status(HttpStatus.FORBIDDEN).json({ error: result.message });
  //   }

  //   return res.status(HttpStatus.OK).json({
  //     result,
  //   });
  // }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send reset password email' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Reset password email sent.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid email address.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User not found.',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Server error.',
  })
  async forgotPassword(@Body() dto: EmailDto, @Res() res: Response) {
    const result = await this.authService.sendResetPasswordEmail(dto.email);

    if (result instanceof ForbiddenException) {
      return res.status(HttpStatus.FORBIDDEN).json({ error: result.message });
    }
    if (result instanceof BadRequestException) {
      return res.status(HttpStatus.BAD_REQUEST).json({ error: result.message });
    }
    if (result instanceof Error) {
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ error: result.message });
    }

    return res.status(HttpStatus.OK).json({ message: result });
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset user password' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Password reset successful. Token will be given.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Invalid OTP.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User not found.',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Server error.',
  })
  async resetPassword(
    @Body() dto: ResetPassDto,
    @Res() res: Response,
  ) {
    const result = await this.authService.resetPassword(dto.email, dto.otp, dto.newPassword);
    if (result instanceof BadRequestException) {
      return res.status(HttpStatus.BAD_REQUEST).json({ error: result.message });
    }
    if (result instanceof ForbiddenException) {
      return res.status(HttpStatus.FORBIDDEN).json({ error: result.message });
    }
    if (result instanceof Error) {
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ error: result.message });
    }

    return res.status(HttpStatus.OK).json({ result });
  }

  @Post('internaluser/signin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sign in a user' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Sign-in successful.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Invalid credentials.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input.',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Server error.'
  })
  @ApiBody({
    schema: {
      example: {
        email: 'admin@gmail.com',
        password: 'password',
      },
    },
  })
  async internalUserSignIn(@Body() dto: SignInDto, @Res() res: Response) {
    const result = await this.authService.internalUserSignIn(dto.email, dto.password);

    if (result instanceof ForbiddenException) {
      return res.status(HttpStatus.FORBIDDEN).json({ error: result.message });
    }

    return res.status(HttpStatus.OK).json({
      message: 'Sign-in successful.',
      tokens: result,
    });
  }
}
