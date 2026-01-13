import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Worker } from './worker.entity';
import { CreateWorkerDto } from './dto/create-worker.dto';
import { UpdateWorkerDto } from './dto/update-worker.dto';

@Injectable()
export class WorkersService {
  constructor(
    @InjectRepository(Worker)
    private workersRepository: Repository<Worker>,
  ) {}

  async getAllWorkers(companyId?: string): Promise<Worker[]> {
    const query = this.workersRepository.createQueryBuilder('worker');

    if (companyId) {
      query.where('worker.companyId = :companyId', { companyId });
    }

    return await query.orderBy('worker.createdAt', 'DESC').getMany();
  }

  async getWorkerById(id: string): Promise<Worker> {
    const worker = await this.workersRepository.findOne({
      where: { id },
      relations: ['company', 'attendance', 'advances'],
    });

    if (!worker) {
      throw new NotFoundException(`Worker with ID ${id} not found`);
    }

    return worker;
  }

  async createWorker(createWorkerDto: CreateWorkerDto): Promise<Worker> {
    const worker = this.workersRepository.create({
      ...createWorkerDto,
      joinDate: new Date(createWorkerDto.joinDate),
      role: createWorkerDto.role || 'Labour',
      status: createWorkerDto.status || 'active',
    });

    return await this.workersRepository.save(worker);
  }

  async updateWorker(id: string, updateWorkerDto: UpdateWorkerDto): Promise<Worker> {
    const worker = await this.getWorkerById(id);

    if (updateWorkerDto.joinDate) {
      updateWorkerDto.joinDate = new Date(updateWorkerDto.joinDate) as any;
    }

    Object.assign(worker, updateWorkerDto);
    return await this.workersRepository.save(worker);
  }

  async deleteWorker(id: string): Promise<void> {
    const worker = await this.getWorkerById(id);
    await this.workersRepository.remove(worker);
  }
}

