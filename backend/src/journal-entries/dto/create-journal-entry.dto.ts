import { Type } from 'class-transformer';
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateJournalEntryDto {
  @IsDateString()
  performedAt: string;

  @IsInt()
  @Type(() => Number)
  workTypeId: number;

  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  volume: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  unit: string;

  @IsString()
  @MinLength(2)
  @MaxLength(200)
  performerName: string;
}
