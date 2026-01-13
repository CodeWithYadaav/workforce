import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { CompaniesService } from './companies.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { AuthGuard } from '@nestjs/passport';
import { Company } from './company.entity';

@Controller('companies')
@UseGuards(AuthGuard('jwt'))
export class CompaniesController {
  constructor(private companiesService: CompaniesService) {}

  @Get()
  getAllCompanies(): Promise<Company[]> {
    return this.companiesService.getAllCompanies();
  }

  @Get('/:id')
  getCompanyById(@Param('id') id: string): Promise<Company> {
    return this.companiesService.getCompanyById(id);
  }

  @Post()
  createCompany(@Body() createCompanyDto: CreateCompanyDto): Promise<Company> {
    return this.companiesService.createCompany(createCompanyDto);
  }

  @Patch('/:id')
  updateCompany(
    @Param('id') id: string,
    @Body() updateCompanyDto: UpdateCompanyDto,
  ): Promise<Company> {
    return this.companiesService.updateCompany(id, updateCompanyDto);
  }

  @Delete('/:id')
  deleteCompany(@Param('id') id: string): Promise<void> {
    return this.companiesService.deleteCompany(id);
  }
}

