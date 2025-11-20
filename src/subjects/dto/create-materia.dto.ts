import { IsString, IsNotEmpty } from 'class-validator';

export class CreateMateriaDto {
  @IsString({ message: 'El nombre debe ser una cadena de texto.' })
  @IsNotEmpty({ message: 'El nombre de la materia es obligatorio.' })
  nombre: string;
}