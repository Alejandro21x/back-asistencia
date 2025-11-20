// src/main.ts (Backend - NestJS)

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // === CRÍTICO: Configuración de CORS ===
  // Permite solicitudes solo desde tu frontend de Angular
  app.enableCors({
    origin: 'http://localhost:4200', 
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE', // Métodos HTTP permitidos
    credentials: true,
  });
  // =====================================

  await app.listen(3000); // O el puerto que estés usando (generalmente 3000)
}
bootstrap();