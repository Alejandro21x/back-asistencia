// src/subjects/entities/materia.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { SubjectStudent } from './subject-student.entity'; 
import { Asistencia } from '../../attendance/entities/asistencia.entity'; // Importa Asistencia

@Entity('materias') 
export class Materia {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true, nullable: false }) 
    nombre: string; 

    @CreateDateColumn() 
    createdAt: Date;
  
    // --- Relación Muchos a Muchos (N:M) a través de SubjectStudent ---
    @OneToMany(() => SubjectStudent, inscripcion => inscripcion.materia)
    alumnosInscritos: SubjectStudent[]; 

    // --- Relación con Asistencias (para la FK) ---
    @OneToMany(() => Asistencia, asistencia => asistencia.materia)
    asistencias: Asistencia[];
}