// src/students/students.service.ts

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DeleteResult } from 'typeorm';
import { Alumno } from './entities/alumno.entity';
import { CreateAlumnoDto } from './dto/create-alumno.dto';
// Importa la entidad intermedia (creada en src/subjects/entities/subject-student.entity.ts)
import { SubjectStudent } from '../subjects/entities/subject-student.entity'; 

@Injectable()
export class StudentsService {
  constructor(
    @InjectRepository(Alumno)
    private alumnosRepository: Repository<Alumno>,
    // Repositorio de la tabla intermedia
    @InjectRepository(SubjectStudent)
    private subjectStudentRepository: Repository<SubjectStudent>,
  ) {}

  // POST (Crear/Upsert) alumno (Solo registra el alumno, no lo inscribe)
  async create(createAlumnoDto: CreateAlumnoDto): Promise<Alumno> {
    // NOTA: El alumno se crea aquí, pero se inscribe en SubjectsController
    const alumno = this.alumnosRepository.create(createAlumnoDto);
    return this.alumnosRepository.save(alumno);
  }
  
  // Método auxiliar para buscar un alumno
  async findOne(id: string): Promise<Alumno> {
      const alumno = await this.alumnosRepository.findOne({ where: { id } });
      if (!alumno) {
          throw new NotFoundException(`Alumno con ID ${id} no encontrado.`);
      }
      return alumno;
  }

  // =================================================================
  // CORRECCIÓN 1: Listar alumnos por materia (Usando N:M)
  // =================================================================
  async findAllBySubject(materiaId: number): Promise<Alumno[]> {
    
    // Buscamos todos los registros de inscripción para esa materia
    const studentsInSubject = await this.subjectStudentRepository.find({
        where: { materiaId },
        // Hacemos un JOIN para obtener los datos del alumno real
        relations: ['alumno'], 
        // Ordenar por las propiedades del alumno relacionado
        order: {
            alumno: { apellido1: 'ASC', apellido2: 'ASC', nombres: 'ASC' }
        }
    });

    if (!studentsInSubject || studentsInSubject.length === 0) {
        return [];
    }

    // Mapeamos el resultado para devolver solo los objetos Alumno[]
    return studentsInSubject.map(ss => ss.alumno);
  }

  // =================================================================
  // CORRECCIÓN 2: Eliminar alumno de materia (Eliminar la inscripción N:M)
  // =================================================================
  // Recibe el ID del alumno como string (VARCHAR)
  async remove(materiaId: number, studentId: string): Promise<DeleteResult> {
    
    // Eliminamos el registro de INSCRIPCIÓN en la tabla intermedia
    const result = await this.subjectStudentRepository.delete({ 
        materiaId: materiaId, 
        alumnoId: studentId // studentId es string
    });

    if (result.affected === 0) {
        throw new NotFoundException(`Alumno ${studentId} no estaba inscrito en la materia ${materiaId} o no fue encontrado.`);
    }
    
    return result;
  }
}