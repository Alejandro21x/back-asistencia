import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubjectsService } from './subjects.service';
import { SubjectsController } from './subjects.controller';
import { Materia } from './entities/materia.entity'; 
import { SubjectStudent } from './entities/subject-student.entity';

// Importaciones de módulos externos
import { StudentsModule } from '../students/students.module'; // 👈 FASE 2
import { AttendanceModule } from '../attendance/attendance.module'; // 👈 FASE 3

@Module({
  imports: [
    // 1. Entidad propia del módulo (Materia)
    TypeOrmModule.forFeature([Materia, SubjectStudent]),
    
    // 2. Módulos que exportan servicios que necesitamos inyectar en SubjectsController
    StudentsModule, 
    AttendanceModule, // ¡Agregado para el acceso al AttendanceService!
  ],
  controllers: [SubjectsController],
  providers: [SubjectsService],
})
export class SubjectsModule {}