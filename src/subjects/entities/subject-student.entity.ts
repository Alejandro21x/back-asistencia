// src/subjects/entities/subject-student.entity.ts

import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, Unique } from 'typeorm';
import { Materia } from './materia.entity'; 
import { Alumno } from '../../students/entities/alumno.entity';

@Entity('subject_students') 
@Unique(['materiaId', 'alumnoId']) // Un alumno solo se inscribe una vez por materia
export class SubjectStudent {

    @PrimaryGeneratedColumn()
    id: number;
    
    // --- Claves Foráneas (FK) ---
    @Column()
    materiaId: number; 

    @Column({ type: 'varchar', length: 20 })
    alumnoId: string; // Tipo 'string' para el ID de alumno

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    enrolled_at: Date;

    // --- Definiciones de Relación ---
    @ManyToOne(() => Materia, materia => materia.alumnosInscritos, { onDelete: 'CASCADE' })
    materia: Materia;

    @ManyToOne(() => Alumno, alumno => alumno.materiasInscritas)
    alumno: Alumno;
}