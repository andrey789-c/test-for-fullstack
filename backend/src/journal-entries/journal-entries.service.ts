import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateJournalEntryDto } from './dto/create-journal-entry.dto';
import { QueryJournalEntriesDto } from './dto/query-journal-entries.dto';
import { UpdateJournalEntryDto } from './dto/update-journal-entry.dto';

const entryInclude = {
  workType: { select: { id: true, name: true } },
} satisfies Prisma.JournalEntryInclude;

@Injectable()
export class JournalEntriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: QueryJournalEntriesDto) {
    const where: Prisma.JournalEntryWhereInput = {};

    if (query.dateFrom || query.dateTo) {
      where.performedAt = {};
      if (query.dateFrom) {
        where.performedAt.gte = new Date(query.dateFrom);
      }
      if (query.dateTo) {
        where.performedAt.lte = new Date(query.dateTo);
      }
    }

    return this.prisma.journalEntry.findMany({
      where,
      include: entryInclude,
      orderBy: { performedAt: query.sort ?? 'desc' },
    });
  }

  async findOne(id: number) {
    const entry = await this.prisma.journalEntry.findUnique({
      where: { id },
      include: entryInclude,
    });
    if (!entry) {
      throw new NotFoundException(`Запись #${id} не найдена`);
    }
    return entry;
  }

  async create(dto: CreateJournalEntryDto) {
    await this.ensureWorkTypeExists(dto.workTypeId);
    return this.prisma.journalEntry.create({
      data: {
        performedAt: new Date(dto.performedAt),
        workTypeId: dto.workTypeId,
        volume: dto.volume,
        unit: dto.unit.trim(),
        performerName: dto.performerName.trim(),
      },
      include: entryInclude,
    });
  }

  async update(id: number, dto: UpdateJournalEntryDto) {
    await this.findOne(id);
    if (dto.workTypeId !== undefined) {
      await this.ensureWorkTypeExists(dto.workTypeId);
    }

    try {
      return await this.prisma.journalEntry.update({
        where: { id },
        data: {
          ...(dto.performedAt !== undefined && {
            performedAt: new Date(dto.performedAt),
          }),
          ...(dto.workTypeId !== undefined && { workTypeId: dto.workTypeId }),
          ...(dto.volume !== undefined && { volume: dto.volume }),
          ...(dto.unit !== undefined && { unit: dto.unit.trim() }),
          ...(dto.performerName !== undefined && {
            performerName: dto.performerName.trim(),
          }),
        },
        include: entryInclude,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Запись #${id} не найдена`);
      }
      throw error;
    }
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.journalEntry.delete({ where: { id } });
    return { ok: true };
  }

  private async ensureWorkTypeExists(workTypeId: number) {
    const workType = await this.prisma.workType.findUnique({
      where: { id: workTypeId },
    });
    if (!workType) {
      throw new BadRequestException(`Вид работ #${workTypeId} не найден`);
    }
  }
}
