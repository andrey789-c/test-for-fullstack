export interface WorkType {
  id: number;
  name: string;
}

export interface JournalEntry {
  id: number;
  performedAt: string;
  volume: number;
  unit: string;
  performerName: string;
  workTypeId: number;
  workType: WorkType;
}

export interface JournalEntryInput {
  performedAt: string;
  workTypeId: number;
  volume: number;
  unit: string;
  performerName: string;
}

export interface JournalFilters {
  dateFrom?: string;
  dateTo?: string;
  sort: 'asc' | 'desc';
}
