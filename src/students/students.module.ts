// src/students/students.module.ts

import { Module } from '@nestjs/common';
import { StudentsService } from './students.service';
import { StudentsController } from './students.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Alumno } from './entities/alumno.entity';
// Importa la entidad intermedia
import { SubjectStudent } from '../subjects/entities/subject-student.entity'; 

@Module({
  imports: [
    // CORRECCIÓN: Agregar la entidad intermedia
    TypeOrmModule.forFeature([Alumno, SubjectStudent]) 
  ],
  controllers: [StudentsController],
  providers: [StudentsService],
  // Exportamos StudentsService para que AttendanceService pueda usarlo
  exports: [StudentsService], 
})
export class StudentsModule {}