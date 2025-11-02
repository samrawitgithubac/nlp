import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Validation pipe
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true, // Throw error on extra properties
    transform: true, // Auto-transform types
  }));

  // Enable cors
  app.enableCors();

  // WebSocket adapter
  app.useWebSocketAdapter(new IoAdapter(app));

  // Serve static files from uploads folder
  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads/', // accessible at http://localhost:3000/uploads/
  });

  // Swagger configuration
  const options = new DocumentBuilder()
    .setTitle('NCM API Documentation')
    .setDescription('The API description for ncm application.')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  // Swagger setup
  const document = SwaggerModule.createDocument(app, options);
  SwaggerModule.setup('api-docs', app, document);

  const config = app.get(ConfigService);
  await app.listen(config.get('PORT') || 3000, '0.0.0.0');
}

bootstrap();
