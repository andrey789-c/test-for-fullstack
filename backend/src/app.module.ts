import { Module } from '@nestjs/common';
import { JournalEntriesModule } from './journal-entries/journal-entries.module';
import { PrismaModule } from './prisma/prisma.module';
import { WorkTypesModule } from './work-types/work-types.module';

@Module({
  imports: [PrismaModule, WorkTypesModule, JournalEntriesModule],
})
export class AppModule {}
