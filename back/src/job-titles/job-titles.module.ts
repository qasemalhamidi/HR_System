import { Controller, Get, Module } from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JobTitle } from '../database/entities/job-title.entity';

@Controller('job-titles')
export class JobTitlesController {
  constructor(@InjectRepository(JobTitle) private repo: Repository<JobTitle>) {}
  @Get() findAll() { return this.repo.find({ order: { id: 'ASC' } }); }
}

@Module({ imports: [TypeOrmModule.forFeature([JobTitle])], controllers: [JobTitlesController] })
export class JobTitlesModule {}
