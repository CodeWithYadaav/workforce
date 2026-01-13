import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { AuthGuard } from '@nestjs/passport';
import { Attendance } from './attendance.entity';

@Controller('attendance')
@UseGuards(AuthGuard('jwt'))
export class AttendanceController {
  constructor(private attendanceService: AttendanceService) {}

  @Get()
  getAllAttendance(
    @Query('workerId') workerId?: string,
    @Query('companyId') companyId?: string,
    @Query('month') month?: string,
  ): Promise<Attendance[]> {
    return this.attendanceService.getAllAttendance(workerId, companyId, month);
  }

  @Get('/:id')
  getAttendanceById(@Param('id') id: string): Promise<Attendance> {
    return this.attendanceService.getAttendanceById(id);
  }

  @Post()
  markAttendance(@Body() createAttendanceDto: CreateAttendanceDto): Promise<Attendance> {
    return this.attendanceService.markAttendance(createAttendanceDto);
  }

  @Delete('/:id')
  deleteAttendance(@Param('id') id: string): Promise<void> {
    return this.attendanceService.deleteAttendance(id);
  }
}

