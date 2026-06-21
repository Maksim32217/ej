import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ScheduleModule } from './schedule/schedule.module';
import { JournalModule } from './journal/journal.module';
import { SubjectsModule } from './subjects/subjects.module';
import { LabsModule } from './labs/labs.module';

@Module({
  imports: [AuthModule, UsersModule, ScheduleModule, JournalModule, SubjectsModule, LabsModule],
})
export class AppModule {}
