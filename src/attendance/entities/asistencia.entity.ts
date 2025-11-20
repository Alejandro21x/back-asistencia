// src/attendance/entities/asistencia.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, Unique } from 'typeorm';
import { Materia } from '../../subjects/entities/materia.entity';
import { Alumno } from '../../students/entities/alumno.entity';

@Entity('asistencias')
// La unicidad es por Materia, Alumno y Fecha (una asistencia por día)
@Unique(['materiaId', 'alumnoId', 'fecha']) 
export class Asistencia {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'date' })
  fecha: Date;

  @Column({ default: false })
  presente: boolean;

  @Column({ type: 'varchar', length: 255, nullable: true })
  observacion: string | null; 

  // --- Claves Foráneas (FK) ---

  @Column()
  materiaId: number;
  @ManyToOne(() => Materia, materia => materia.asistencias)
  materia: Materia;

  // Tipo 'string' para el ID de alumno
  @Column({ type: 'varchar', length: 20 }) 
  alumnoId: string;
  @ManyToOne(() => Alumno, alumno => alumno.asistencias)
  alumno: Alumno;
}