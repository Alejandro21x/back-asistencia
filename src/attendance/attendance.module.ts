import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Asistencia } from './entities/asistencia.entity';
import { AttendanceService } from './attendance.service';
import { AttendanceController } from './attendance.controller';
import { StudentsModule } from '../students/students.module'; // Importa StudentsModule

@Module({
  imports: [
    TypeOrmModule.forFeature([Asistencia]),
    StudentsModule, // Aseguramos el acceso a StudentsService
  ],
  controllers: [AttendanceController],
  providers: [AttendanceService],
  exports: [AttendanceService] // Lo exportamos para la Fase 4 (Exportación)
})
export class AttendanceModule {}