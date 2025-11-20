// src/subjects/subjects.service.ts

import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Materia } from './entities/materia.entity';
import { CreateMateriaDto } from './dto/create-materia.dto';
// Importamos la entidad intermedia
import { SubjectStudent } from './entities/subject-student.entity'; 

@Injectable()
export class SubjectsService {
  constructor(
    @InjectRepository(Materia)
    private materiasRepository: Repository<Materia>,
    // Inyectamos el repositorio de la tabla intermedia
    @InjectRepository(SubjectStudent)
    private subjectStudentRepository: Repository<SubjectStudent>,
  ) {}

  // POST /subjects: Crear una materia
  create(createMateriaDto: CreateMateriaDto): Promise<Materia> {
    const materia = this.materiasRepository.create(createMateriaDto);
    return this.materiasRepository.save(materia);
  }

  // GET /subjects: Listar todas las materias
  findAll(): Promise<Materia[]> {
    return this.materiasRepository.find();
  }

  // GET /subjects/:id: Obtener una materia por ID
  async findOne(id: number): Promise<Materia> {
    const materia = await this.materiasRepository.findOneBy({ id });
    if (!materia) {
        throw new NotFoundException(`Materia con ID ${id} no encontrada.`);
    }
    return materia;
  }
  
  // PUT /subjects/:id: Actualizar una materia
  async update(id: number, updateMateriaDto: CreateMateriaDto): Promise<Materia> {
    await this.materiasRepository.update(id, updateMateriaDto);
    return this.findOne(id);
  }

  // DELETE /subjects/:id: Eliminar una materia
  async remove(id: number): Promise<void> {
    const result = await this.materiasRepository.delete(id);
    if (result.affected === 0) {
        throw new NotFoundException(`Materia con ID ${id} no encontrada para eliminar.`);
    }
  }

  // ==========================================================
  // ✅ MÉTODO FALTANTE: Inscribir un alumno a una materia (N:M)
  // ==========================================================
  async enrollStudent(materiaId: number, studentId: string): Promise<SubjectStudent> {
    
    // 1. Intentamos buscar si ya existe la inscripción
    const existingEnrollment = await this.subjectStudentRepository.findOne({
        where: { materiaId, alumnoId: studentId }
    });

    if (existingEnrollment) {
        // Si ya está inscrito, retornamos el registro existente (comportamiento idempotente)
        return existingEnrollment;
    }

    try {
        // 2. Si no existe, creamos el nuevo registro de inscripción
        const newEnrollment = this.subjectStudentRepository.create({
            materiaId,
            alumnoId: studentId // studentId es string
        });

        // 3. Guardamos y retornamos
        return await this.subjectStudentRepository.save(newEnrollment);

    } catch (error) {
        // Manejamos cualquier otro error de base de datos
        throw new ConflictException(`Error al inscribir al alumno ${studentId} en la materia ${materiaId}.`);
    }
  }
}