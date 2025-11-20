// src/attendance/attendance.service.ts

import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm'; 
import * as ExcelJS from 'exceljs';
import { Asistencia } from './entities/asistencia.entity';
import { CreateAttendanceDto } from './dto/attendance-record.dto';
import { StudentsService } from '../students/students.service'; 
import { Alumno } from '../students/entities/alumno.entity';

@Injectable()
export class AttendanceService {
  private readonly logger = new Logger(AttendanceService.name);

  constructor(
    @InjectRepository(Asistencia)
    private asistenciaRepository: Repository<Asistencia>,
    private dataSource: DataSource,
    private studentsService: StudentsService, 
  ) {}

  // ==========================================================
  // ✅ TAREA 3: Registro de Asistencia (Bulk Upsert con Transacción)
  // ==========================================================
  async registerAttendance(materiaId: number, dto: CreateAttendanceDto): Promise<Asistencia[]> {
    const recordsProcessed: Asistencia[] = [];
    const fechaString = new Date(dto.fecha).toISOString().split('T')[0]; // YYYY-MM-DD

    try {
        await this.dataSource.transaction(async transactionalEntityManager => {
            
            for (const record of dto.registros) { // 'registros' coincide con el DTO
                // alumnoId ya es string gracias a la corrección del DTO
                const alumnoIdString = record.alumnoId; 

                // 1. Intentar encontrar un registro existente
                const existingRecord = await transactionalEntityManager.findOne(Asistencia, {
                    where: { 
                        materiaId: materiaId, 
                        fecha: fechaString as any, // typeORM usa fecha como Date, pero en where se acepta string
                        alumnoId: alumnoIdString 
                    },
                });

                // Valores a actualizar/crear
                const newValues = {
                    presente: record.presente,
                    // CORRECCIÓN 2: Aseguramos que observacion es string o null.
                    observacion: record.observacion || null,
                };

                if (existingRecord) {
                    // 2. Si existe, actualizar
                    Object.assign(existingRecord, newValues);
                    const updated = await transactionalEntityManager.save(Asistencia, existingRecord);
                    recordsProcessed.push(updated);
                } else {
                // 3. Si NO existe, crear uno nuevo
                // CORRECCIÓN 3: Usamos el constructor vacío y asignamos manualmente (new Asistencia())
                const newRecord = new Asistencia(); 
                
                newRecord.materiaId = materiaId;
                newRecord.alumnoId = alumnoIdString; 
                newRecord.fecha = fechaString as any; 
                
                // Aplicamos los nuevos valores (incluye presente y observacion)
                Object.assign(newRecord, newValues); 
                
                const created = await transactionalEntityManager.save(Asistencia, newRecord); 
                recordsProcessed.push(created);
            }
            }
        });
    } catch (error) {
        this.logger.error(`Error en la transacción de asistencia: ${error.message}`, error.stack);
        throw new BadRequestException('Error al registrar la asistencia. La transacción falló.');
    }

    return recordsProcessed;
  }
  
  // Consultar registros de asistencia por materia y fecha
  async getAttendanceRecords(materiaId: number, fecha: string): Promise<Asistencia[]> {
    const fechaString = new Date(fecha).toISOString().split('T')[0];
    
    return this.asistenciaRepository.find({
      where: { 
        materiaId, 
        fecha: fechaString as any, 
      },
      relations: ['alumno'], 
      order: { alumno: { apellido1: 'ASC', apellido2: 'ASC', nombres: 'ASC' } } 
    });
  }

  // Obtener fechas únicas de asistencia tomada
  async getAttendanceDates(materiaId: number): Promise<string[]> {
      const dates = await this.asistenciaRepository
          .createQueryBuilder('asistencia')
          .select('CAST(asistencia.fecha AS TEXT)', 'fecha')
          .distinct(true)
          .where('asistencia.materiaId = :materiaId', { materiaId })
          .orderBy('fecha', 'DESC')
          .getRawMany();
          
      return dates.map(d => d.fecha);
  }


  // ==========================================================
  // 💾 TAREA 4: Exportar un Archivo Excel
  // ==========================================================
  async exportAttendance(materiaId: number, date: string): Promise<Buffer> {
        // NOTA: Asumo que studentsService.findAllBySubject ya fue corregido 
    const allStudents: Alumno[] = await this.studentsService.findAllBySubject(materiaId);
    
    if (allStudents.length === 0) {
        throw new BadRequestException('No hay alumnos registrados en esta materia para generar el reporte.');
    }

    const attendanceRecords = await this.getAttendanceRecords(materiaId, date);
    
    // Mapeamos por alumnoId (ID del alumno, clave de Asistencia)
    const recordsMap = new Map(
        attendanceRecords.map(record => [record.alumnoId, record])
    );

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(`Asistencia ${date}`);

    worksheet.columns = [
        { header: 'Nombres', key: 'nombres', width: 25 },
        { header: 'Primer Apellido', key: 'apellido1', width: 20 },
        { header: 'Segundo Apellido', key: 'apellido2', width: 20 },
        { header: 'Presente', key: 'presente', width: 10 },
        { header: 'Observación', key: 'observacion', width: 40 }
    ];

    allStudents.forEach(student => {
        const record = recordsMap.get(student.id); 
        
        const isPresent = record ? record.presente : false;
        // La observación es la del registro, o 'AUSENTE' si no se registró
        const observationText = record ? record.observacion : (isPresent ? null : 'AUSENTE (No registrado)');

        worksheet.addRow({
            nombres: student.nombres,
            apellido1: student.apellido1,
            apellido2: student.apellido2 || '',
            presente: isPresent ? 'Sí' : 'No', 
            observacion: observationText
        });
    });
    
    const buffer = await workbook.xlsx.writeBuffer() as unknown as Buffer; 
    
    return buffer;
  }
}