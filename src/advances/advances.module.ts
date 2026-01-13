import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdvancesController } from './advances.controller';
import { AdvancesService } from './advances.service';
import { Advance } from './advance.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Advance])],
  controllers: [AdvancesController],
  providers: [AdvancesService],
  exports: [AdvancesService],
})
export class AdvancesModule {}

