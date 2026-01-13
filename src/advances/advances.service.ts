import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Advance } from './advance.entity';
import { CreateAdvanceDto } from './dto/create-advance.dto';
import { UpdateAdvanceDto } from './dto/update-advance.dto';

@Injectable()
export class AdvancesService {
  constructor(
    @InjectRepository(Advance)
    private advancesRepository: Repository<Advance>,
  ) {}

  async getAllAdvances(workerId?: string, companyId?: string): Promise<Advance[]> {
    const query = this.advancesRepository.createQueryBuilder('advance');

    if (workerId) {
      query.where('advance.workerId = :workerId', { workerId });
    }

    if (companyId) {
      query.andWhere('advance.companyId = :companyId', { companyId });
    }

    return await query.orderBy('advance.createdAt', 'DESC').getMany();
  }

  async getAdvanceById(id: string): Promise<Advance> {
    const advance = await this.advancesRepository.findOne({
      where: { id },
      relations: ['worker', 'company'],
    });

    if (!advance) {
      throw new NotFoundException(`Advance with ID ${id} not found`);
    }

    return advance;
  }

  async createAdvance(createAdvanceDto: CreateAdvanceDto): Promise<Advance> {
    const advance = this.advancesRepository.create({
      ...createAdvanceDto,
      date: createAdvanceDto.date ? new Date(createAdvanceDto.date) : new Date(),
      status: createAdvanceDto.status || 'pending',
    });

    return await this.advancesRepository.save(advance);
  }

  async updateAdvance(id: string, updateAdvanceDto: UpdateAdvanceDto): Promise<Advance> {
    const advance = await this.getAdvanceById(id);
    Object.assign(advance, updateAdvanceDto);
    return await this.advancesRepository.save(advance);
  }

  async deleteAdvance(id: string): Promise<void> {
    const advance = await this.getAdvanceById(id);
    await this.advancesRepository.remove(advance);
  }
}

