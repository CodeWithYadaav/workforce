import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Company } from './company.entity';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';

@Injectable()
export class CompaniesService {
  constructor(
    @InjectRepository(Company)
    private companiesRepository: Repository<Company>,
  ) {}

  async getAllCompanies(): Promise<Company[]> {
    return await this.companiesRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async getCompanyById(id: string): Promise<Company> {
    const company = await this.companiesRepository.findOne({
      where: { id },
      relations: ['workers'],
    });

    if (!company) {
      throw new NotFoundException(`Company with ID ${id} not found`);
    }

    return company;
  }

  async createCompany(createCompanyDto: CreateCompanyDto): Promise<Company> {
    const company = this.companiesRepository.create({
      ...createCompanyDto,
      numberOfWorkers: createCompanyDto.numberOfWorkers || 0,
      status: createCompanyDto.status || 'active',
    });

    return await this.companiesRepository.save(company);
  }

  async updateCompany(id: string, updateCompanyDto: UpdateCompanyDto): Promise<Company> {
    const company = await this.getCompanyById(id);

    Object.assign(company, updateCompanyDto);
    return await this.companiesRepository.save(company);
  }

  async deleteCompany(id: string): Promise<void> {
    const company = await this.getCompanyById(id);

    // Check if company has workers
    const workersCount = await this.companiesRepository
      .createQueryBuilder('company')
      .leftJoin('company.workers', 'worker')
      .where('company.id = :id', { id })
      .select('COUNT(worker.id)', 'count')
      .getRawOne();

    if (parseInt(workersCount.count) > 0) {
      throw new Error('Cannot delete company with existing workers');
    }

    await this.companiesRepository.remove(company);
  }
}

