import type { JournalFilters } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Props {
  filters: JournalFilters;
  onChange: (filters: JournalFilters) => void;
}

export function EntryFilters({ filters, onChange }: Props) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="space-y-2">
        <Label htmlFor="dateFrom">Дата с</Label>
        <Input
          id="dateFrom"
          type="date"
          value={filters.dateFrom ?? ''}
          onChange={(e) =>
            onChange({ ...filters, dateFrom: e.target.value || undefined })
          }
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="dateTo">Дата по</Label>
        <Input
          id="dateTo"
          type="date"
          value={filters.dateTo ?? ''}
          onChange={(e) =>
            onChange({ ...filters, dateTo: e.target.value || undefined })
          }
        />
      </div>
      <div className="space-y-2">
        <Label>Сортировка по дате</Label>
        <Select
          value={filters.sort}
          onValueChange={(sort: 'asc' | 'desc') => onChange({ ...filters, sort })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="desc">Сначала новые</SelectItem>
            <SelectItem value="asc">Сначала старые</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-end">
        <Button
          variant="outline"
          className="w-full"
          onClick={() => onChange({ sort: 'desc' })}
        >
          Сбросить фильтры
        </Button>
      </div>
    </div>
  );
}
