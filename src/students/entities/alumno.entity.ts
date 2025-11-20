// src/students/entities/alumno.entity.ts
import { Entity, PrimaryColumn, Column, OneToMany, CreateDateColumn } from 'typeorm';
import { SubjectStudent } from '../../subjects/entities/subject-student.entity'; 
import { Asistencia } from '../../attendance/entities/asistencia.entity'; // Importa Asistencia

@Entity('alumnos')
export class Alumno {
    // ID es Cédula/Documento (VARCHAR(20)), no autoincremental
    @PrimaryColumn({ type: 'varchar', length: 20 })
    id: string; // Tipo 'string' para el ID

    @Column({ nullable: false })
    nombres: string;

    @Column({ nullable: false })
    apellido1: string;

    @Column({ nullable: true })
    apellido2: string;

    @CreateDateColumn()
    createdAt: Date;

    // --- Relación Muchos a Muchos (N:M) a través de SubjectStudent ---
    @OneToMany(() => SubjectStudent, inscripcion => inscripcion.alumno)
    materiasInscritas: SubjectStudent[];

    // --- Relación con Asistencias (para la FK) ---
    @OneToMany(() => Asistencia, asistencia => asistencia.alumno)
    asistencias: Asistencia[];
}