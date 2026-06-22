import { Module } from '@nestjs/common';
import { SubjectsController } from './subjects.controller';
import { PrismaService } from '../prisma.service';
@Module({ controllers: [SubjectsController], providers: [PrismaService]})
export class SubjectsModule {}
