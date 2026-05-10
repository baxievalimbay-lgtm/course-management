import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';


import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug'],
  });

  const config = app.get(ConfigService);

  const port = config.get<number>('app.port');
  const apiPrefix = config.get<string>('app.apiPrefix');
  const allowedOrigins = config.get<string[]>('app.allowedOrigins');


  app.setGlobalPrefix(apiPrefix!);


  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.use(cookieParser(config.get<string>('COOKIE_SECRET')));


  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Course Management API')
    .setDescription('Full backend API documentation')
    .setVersion('1.0')

   
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
      'access-token',
    )
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);

  // Swagger URL
  SwaggerModule.setup(`${apiPrefix}/docs`, app, document);
   http://localhost:3000/api/v1/docs

  await app.listen(port!);

  console.log(
    ` Server running on: http://localhost:${port}/${apiPrefix}`,
  );
  console.log(
    `Swagger docs: http://localhost:${port}/${apiPrefix}/docs`,
  );
}

bootstrap();
