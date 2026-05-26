import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { JournalEntry, JournalFilters } from '@/types';
import { Button } from '@/components/ui/button';

interface Props {
  filters: JournalFilters;
  onEdit: (entry: JournalEntry) => void;
}

export function JournalTable({ filters, onEdit }: Props) {
  const queryClient = useQueryClient();

  const { data = [], isLoading, error } = useQuery({
    queryKey: ['journal-entries', filters],
    queryFn: () => api.getEntries(filters),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deleteEntry(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['journal-entries'] }),
  });

  if (isLoading) {
    return <p className="text-muted-foreground">Загрузка...</p>;
  }

  if (error) {
    return <p className="text-destructive">{(error as Error).message}</p>;
  }

  if (!data.length) {
    return <p className="text-muted-foreground">Записей нет</p>;
  }

  return (
    <div className="overflow-x-auto rounded-md border">
      <table className="w-full text-sm">
        <thead className="border-b bg-muted/50">
          <tr>
            <th className="px-4 py-3 text-left font-medium">Дата</th>
            <th className="px-4 py-3 text-left font-medium">Вид работ</th>
            <th className="px-4 py-3 text-left font-medium">Объём</th>
            <th className="px-4 py-3 text-left font-medium">Исполнитель</th>
            <th className="px-4 py-3 text-right font-medium">Действия</th>
          </tr>
        </thead>
        <tbody>
          {data.map((entry) => (
            <tr key={entry.id} className="border-b last:border-0">
              <td className="px-4 py-3">{formatDate(entry.performedAt)}</td>
              <td className="px-4 py-3">{entry.workType.name}</td>
              <td className="px-4 py-3">
                {entry.volume} {entry.unit}
              </td>
              <td className="px-4 py-3">{entry.performerName}</td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => onEdit(entry)}
                    aria-label="Редактировать"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="icon"
                    disabled={deleteMutation.isPending}
                    onClick={() => {
                      if (confirm('Удалить запись?')) {
                        deleteMutation.mutate(entry.id);
                      }
                    }}
                    aria-label="Удалить"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
