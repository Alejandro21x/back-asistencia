import { IsString, IsNotEmpty, IsOptional, IsNumber } from 'class-validator';

export class CreateAlumnoDto {

  @IsString()
  @IsNotEmpty({ message: 'Los nombres son obligatorios.' })
  nombres: string;

  @IsString()
  @IsNotEmpty({ message: 'El primer apellido es obligatorio.' })
  apellido1: string;

  @IsString()
  @IsOptional()
  apellido2?: string;
  
  // Incluimos materiaId para que el Service lo use internamente
  @IsNumber()
  @IsNotEmpty()
  materiaId: number; 
}