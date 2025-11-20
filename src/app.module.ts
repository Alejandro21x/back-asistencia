import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SubjectsModule } from './subjects/subjects.module';
import { StudentsModule } from './students/students.module';
import { AttendanceModule } from './attendance/attendance.module';

@Module({
  imports: [
    // 1. Cargar configuracion desde .env
    ConfigModule.forRoot({ isGlobal: true }),

    // 2. Configurar la conexion a la BD
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (ConfigService: ConfigService) => ({
        type: 'postgres',
        host: ConfigService.get<string>('POSTGRES_HOST'),
        port: ConfigService.get<number>('POSTGRES_PORT'),
        username: ConfigService.get<string>('POSTGRES_USER'),
        password: ConfigService.get<string>('POSTGRES_PASSWORD'),
        database: ConfigService.get<string>('POSTGRES_DB'),
        autoLoadEntities: true, // Carga automáticamente las entidades definidas
        synchronize: true, // ¡Solo para desarrollo! Crea/actualiza tablas automáticamente
      }),
    }),

    SubjectsModule,

    StudentsModule,

    AttendanceModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}