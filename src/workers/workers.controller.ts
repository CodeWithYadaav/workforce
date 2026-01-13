import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { WorkersService } from './workers.service';
import { CreateWorkerDto } from './dto/create-worker.dto';
import { UpdateWorkerDto } from './dto/update-worker.dto';
import { AuthGuard } from '@nestjs/passport';
import { Worker } from './worker.entity';

@Controller('workers')
@UseGuards(AuthGuard('jwt'))
export class WorkersController {
  constructor(private workersService: WorkersService) {}

  @Get()
  getAllWorkers(@Query('companyId') companyId?: string): Promise<Worker[]> {
    return this.workersService.getAllWorkers(companyId);
  }

  @Get('/:id')
  getWorkerById(@Param('id') id: string): Promise<Worker> {
    return this.workersService.getWorkerById(id);
  }

  @Post()
  createWorker(@Body() createWorkerDto: CreateWorkerDto): Promise<Worker> {
    return this.workersService.createWorker(createWorkerDto);
  }

  @Patch('/:id')
  updateWorker(
    @Param('id') id: string,
    @Body() updateWorkerDto: UpdateWorkerDto,
  ): Promise<Worker> {
    return this.workersService.updateWorker(id, updateWorkerDto);
  }

  @Delete('/:id')
  deleteWorker(@Param('id') id: string): Promise<void> {
    return this.workersService.deleteWorker(id);
  }
}

