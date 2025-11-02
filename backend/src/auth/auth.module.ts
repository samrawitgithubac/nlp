import { Module } from "@nestjs/common";
   import { AuthController } from "./auth.controller";
   import { AuthService } from "./auth.service";
   import { JwtModule } from "@nestjs/jwt";
   import { JwtStrategy } from "./strategy";
   import { EmailModule } from "src/email/email.module";
   import { UserModule } from "src/user/user.module";
   import { ConfigModule, ConfigService } from "@nestjs/config";
   import { GoogleStrategy } from "./strategy/google.strategy";
   @Module({
     imports: [
       ConfigModule.forRoot(),
       JwtModule.registerAsync({
         imports: [ConfigModule],
         useFactory: async (configService: ConfigService) => ({
           secret: configService.get<string>('ACCESS_TOKEN_SECRET'),
           signOptions: { expiresIn: '1d' },
         }),
         inject: [ConfigService],
       }),
       UserModule,
       EmailModule,
     ],
     controllers: [AuthController],
     providers: [AuthService, JwtStrategy, 
     // GoogleStrategy
    ],
   })
   export class AuthModule {}