import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Attendance } from './attendance.entity';
import { CreateAttendanceDto } from './dto/create-attendance.dto';

@Injectable()
export class AttendanceService {
  constructor(
    @InjectRepository(Attendance)
    private attendanceRepository: Repository<Attendance>,
  ) {}

  async getAllAttendance(workerId?: string, companyId?: string, month?: string): Promise<Attendance[]> {
    const query = this.attendanceRepository.createQueryBuilder('attendance');

    if (workerId) {
      query.where('attendance.workerId = :workerId', { workerId });
    }

    if (companyId) {
      query.andWhere('attendance.companyId = :companyId', { companyId });
    }

    if (month) {
      query.andWhere("TO_CHAR(attendance.date, 'YYYY-MM') = :month", { month });
    }

    return await query.orderBy('attendance.date', 'DESC').getMany();
  }

  async getAttendanceById(id: string): Promise<Attendance> {
    const attendance = await this.attendanceRepository.findOne({
      where: { id },
      relations: ['worker', 'company'],
    });

    if (!attendance) {
      throw new NotFoundException(`Attendance with ID ${id} not found`);
    }

    return attendance;
  }

  async markAttendance(createAttendanceDto: CreateAttendanceDto): Promise<Attendance> {
    // Check if attendance already exists for this worker and date
    const existing = await this.attendanceRepository.findOne({
      where: {
        workerId: createAttendanceDto.workerId,
        date: new Date(createAttendanceDto.date),
      },
    });

    if (existing) {
      // Update existing record
      existing.status = createAttendanceDto.status;
      existing.markedBy = createAttendanceDto.markedBy || 'admin';
      return await this.attendanceRepository.save(existing);
    }

    // Create new record
    const attendance = this.attendanceRepository.create({
      ...createAttendanceDto,
      date: new Date(createAttendanceDto.date),
      markedBy: createAttendanceDto.markedBy || 'admin',
    });

    return await this.attendanceRepository.save(attendance);
  }

  async deleteAttendance(id: string): Promise<void> {
    const attendance = await this.getAttendanceById(id);
    await this.attendanceRepository.remove(attendance);
  }
}

