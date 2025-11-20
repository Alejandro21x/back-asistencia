// src/subjects/subjects.controller.ts

import { 
  Controller, Get, Post, Body, Param, Put, 
  Delete, HttpCode, HttpStatus, Query, 
  BadRequestException, 
  Res 
} from '@nestjs/common';
// CORRECCIÓN: Importamos Response de express con un alias
import { Response as ExpressResponse } from 'express'; 
import { SubjectsService } from './subjects.service';
import { StudentsService } from '../students/students.service';
import { AttendanceService } from '../attendance/attendance.service'; 
import { CreateMateriaDto } from './dto/create-materia.dto';
import { CreateAlumnoDto } from '../students/dto/create-alumno.dto';
import { CreateAttendanceDto } from '../attendance/dto/attendance-record.dto'; 

@Controller('subjects')
export class SubjectsController {
  constructor(
    private readonly subjectsService: SubjectsService,
    private readonly studentsService: StudentsService, 
    private readonly attendanceService: AttendanceService, 
  ) {}

  // ==========================================================
  // 🧭 ENDPOINTS CRUD DE MATERIAS (TAREA 1)
  // ==========================================================

  // POST /subjects
  @Post()
  create(@Body() createMateriaDto: CreateMateriaDto) {
    return this.subjectsService.create(createMateriaDto);
  }

  // GET /subjects
  @Get()
  findAll() {
    return this.subjectsService.findAll();
  }

  // GET /subjects/:id
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.subjectsService.findOne(+id); 
  }

  // PUT /subjects/:id
  @Put(':id')
  update(@Param('id') id: string, @Body() updateMateriaDto: CreateMateriaDto) {
    return this.subjectsService.update(+id, updateMateriaDto);
  }

  // DELETE /subjects/:id
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.subjectsService.remove(+id);
  }
  
  // ==========================================================
  // 🧑‍🎓 ENDPOINTS ALUMNOS POR MATERIA (TAREA 2) - Lógica N:M
  // ==========================================================

  // GET /subjects/:materiaId/students: Listar alumnos de una materia
  @Get(':materiaId/students')
  findAllStudents(@Param('materiaId') materiaId: string) {
    return this.studentsService.findAllBySubject(+materiaId);
  }

  // POST /subjects/:materiaId/students: Agregar estudiante a la materia
  @Post(':materiaId/students')
  async addStudent(
    @Param('materiaId') materiaId: string, 
    @Body() createAlumnoDto: CreateAlumnoDto,
  ) {
    // 1. Aseguramos que la materia existe
    await this.subjectsService.findOne(+materiaId); 
    
    // 2. Creamos/Actualizamos el registro del alumno (en la tabla 'alumnos')
    const alumno = await this.studentsService.create(createAlumnoDto);

    // 3. ¡Inscribimos al alumno! (Crea registro en subject_students)
    return this.subjectsService.enrollStudent(+materiaId, alumno.id); 
  }

  // DELETE /subjects/:materiaId/students/:studentId: Eliminar inscripción
  @Delete(':materiaId/students/:studentId')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeStudent(
    @Param('materiaId') materiaId: string, 
    @Param('studentId') studentId: string,
  ) {
    return this.studentsService.remove(+materiaId, studentId); 
  }
  
  // ==========================================================
  // ✅ ENDPOINTS DE ASISTENCIA (TAREA 3)
  // ==========================================================
  
  // POST /subjects/:id/attendance-records (Bulk Upsert de asistencia)
  @Post(':materiaId/attendance-records')
  async registerAttendance(
    @Param('materiaId') materiaId: string,
    @Body() createAttendanceDto: CreateAttendanceDto,
  ) {
    await this.subjectsService.findOne(+materiaId);
    
    return this.attendanceService.registerAttendance(+materiaId, createAttendanceDto);
  }

  // GET /subjects/:id/attendance-records?date=YYYY-MM-DD (Consultar asistencia por fecha)
  @Get(':materiaId/attendance-records')
  getAttendanceRecords(
    @Param('materiaId') materiaId: string,
    @Query('date') date: string, 
  ) {
    if (!date) {
        throw new BadRequestException('El parámetro "date" (YYYY-MM-DD) es obligatorio para consultar la asistencia.');
    }
    return this.attendanceService.getAttendanceRecords(+materiaId, date);
  }

  // GET sesiones (Fechas únicas de asistencia tomada)
  @Get(':materiaId/attendance-sessions')
  getAttendanceSessions(@Param('materiaId') materiaId: string) {
      return this.attendanceService.getAttendanceDates(+materiaId);
  }

  // ==========================================================
  // 💾 ENDPOINT DE EXPORTACIÓN (TAREA 4)
  // ==========================================================
  
  // GET /subjects/:id/attendance/export?date=YYYY-MM-DD
  @Get(':materiaId/attendance/export')
  async exportAttendance(
      @Param('materiaId') materiaId: string,
      @Query('date') date: string,
      @Res() res: ExpressResponse // Usamos el alias corregido
  ) {
      if (!date) {
          throw new BadRequestException('El parámetro "date" (YYYY-MM-DD) es obligatorio para la exportación.');
      }

      // Generar el archivo (Buffer)
      const excelBuffer: Buffer = await this.attendanceService.exportAttendance(+materiaId, date);
      
      // Configurar las cabeceras de la respuesta para forzar la descarga
      res.set({
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="Reporte_Asistencia_Materia_${materiaId}_${date}.xlsx"`,
          'Content-Length': excelBuffer.length,
      });

      // Enviar el Buffer como respuesta y finalizar el stream
      res.send(excelBuffer);
  }
}