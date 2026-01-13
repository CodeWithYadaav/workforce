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
import { AdvancesService } from './advances.service';
import { CreateAdvanceDto } from './dto/create-advance.dto';
import { UpdateAdvanceDto } from './dto/update-advance.dto';
import { AuthGuard } from '@nestjs/passport';
import { Advance } from './advance.entity';

@Controller('advances')
@UseGuards(AuthGuard('jwt'))
export class AdvancesController {
  constructor(private advancesService: AdvancesService) {}

  @Get()
  getAllAdvances(
    @Query('workerId') workerId?: string,
    @Query('companyId') companyId?: string,
  ): Promise<Advance[]> {
    return this.advancesService.getAllAdvances(workerId, companyId);
  }

  @Get('/:id')
  getAdvanceById(@Param('id') id: string): Promise<Advance> {
    return this.advancesService.getAdvanceById(id);
  }

  @Post()
  createAdvance(@Body() createAdvanceDto: CreateAdvanceDto): Promise<Advance> {
    return this.advancesService.createAdvance(createAdvanceDto);
  }

  @Patch('/:id')
  updateAdvance(
    @Param('id') id: string,
    @Body() updateAdvanceDto: UpdateAdvanceDto,
  ): Promise<Advance> {
    return this.advancesService.updateAdvance(id, updateAdvanceDto);
  }

  @Delete('/:id')
  deleteAdvance(@Param('id') id: string): Promise<void> {
    return this.advancesService.deleteAdvance(id);
  }
}

