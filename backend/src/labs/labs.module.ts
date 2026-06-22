import { Module } from '@nestjs/common';
import { LabsController } from './labs.controller';
import { PrismaService } from '../prisma.service';
@Module({ controllers: [LabsController], providers: [PrismaService]})
export class LabsModule {}
