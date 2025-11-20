// src/attendance/dto/attendance-record.dto.ts

import { IsBoolean, IsOptional, IsString, IsDateString, ArrayNotEmpty, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

// 1. DTO para el registro de un solo alumno
export class AlumnoAsistenciaDto {
  // CORRECCIÓN 1: El ID del alumno (Cédula) debe ser STRING
  @IsString()
  alumnoId: string; // <-- CORREGIDO a string

  @IsBoolean()
  presente: boolean;

  @IsOptional()
  @IsString()
  observacion?: string;
}

// 2. DTO para la solicitud de bulk (varios alumnos a la vez)
export class CreateAttendanceDto {
  @IsDateString({ strict: true }) // Garantiza formato YYYY-MM-DD
  fecha: string; 

  @ArrayNotEmpty()
  @ValidateNested({ each: true }) // Valida cada objeto en el array
  @Type(() => AlumnoAsistenciaDto) // Usa class-transformer para anidar el DTO
  registros: AlumnoAsistenciaDto[]; // Nombre de la propiedad usado en el JSON de Postman
  
  // materiaId será inyectado por el controller
  materiaId: number; 
}