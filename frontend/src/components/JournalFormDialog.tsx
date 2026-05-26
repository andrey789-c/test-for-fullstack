import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { JournalEntry, JournalEntryInput } from '@/types';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const UNITS = ['м³', 'м²', 'м', 'шт', 'т'];

const emptyForm: JournalEntryInput = {
  performedAt: new Date().toISOString().slice(0, 10),
  workTypeId: 0,
  volume: 0,
  unit: 'м³',
  performerName: '',
};

interface Props {
  open: boolean;
  entry?: JournalEntry | null;
  onOpenChange: (open: boolean) => void;
}

export function JournalFormDialog({ open, entry, onOpenChange }: Props) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<JournalEntryInput>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: workTypes = [] } = useQuery({
    queryKey: ['work-types'],
    queryFn: api.getWorkTypes,
  });

  useEffect(() => {
    if (!open) return;
    if (entry) {
      setForm({
        performedAt: entry.performedAt.slice(0, 10),
        workTypeId: entry.workTypeId,
        volume: entry.volume,
        unit: entry.unit,
        performerName: entry.performerName,
      });
    } else {
      setForm({
        ...emptyForm,
        workTypeId: workTypes[0]?.id ?? 0,
      });
    }
    setErrors({});
  }, [open, entry, workTypes]);

  const saveMutation = useMutation({
    mutationFn: (data: JournalEntryInput) =>
      entry ? api.updateEntry(entry.id, data) : api.createEntry(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['journal-entries'] });
      onOpenChange(false);
    },
  });

  function validate() {
    const next: Record<string, string> = {};
    if (!form.performedAt) next.performedAt = 'Укажите дату';
    if (!form.workTypeId) next.workTypeId = 'Выберите вид работ';
    if (!form.volume || form.volume <= 0) next.volume = 'Укажите объём > 0';
    if (!form.unit.trim()) next.unit = 'Укажите единицу';
    if (!form.performerName.trim()) next.performerName = 'Укажите ФИО';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    saveMutation.mutate(form);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {entry ? 'Редактировать запись' : 'Новая запись'}
          </DialogTitle>
        </DialogHeader>
        <form className="grid gap-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="performedAt">Дата выполнения</Label>
            <Input
              id="performedAt"
              type="date"
              value={form.performedAt}
              onChange={(e) => setForm({ ...form, performedAt: e.target.value })}
            />
            {errors.performedAt && (
              <p className="text-sm text-destructive">{errors.performedAt}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Вид работ</Label>
            <Select
              value={String(form.workTypeId || '')}
              onValueChange={(v) =>
                setForm({ ...form, workTypeId: Number(v) })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Выберите вид работ" />
              </SelectTrigger>
              <SelectContent>
                {workTypes.map((wt) => (
                  <SelectItem key={wt.id} value={String(wt.id)}>
                    {wt.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.workTypeId && (
              <p className="text-sm text-destructive">{errors.workTypeId}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="volume">Объём</Label>
              <Input
                id="volume"
                type="number"
                min="0"
                step="0.01"
                value={form.volume || ''}
                onChange={(e) =>
                  setForm({ ...form, volume: Number(e.target.value) })
                }
              />
              {errors.volume && (
                <p className="text-sm text-destructive">{errors.volume}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Единица</Label>
              <Select
                value={form.unit}
                onValueChange={(unit) => setForm({ ...form, unit })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {UNITS.map((u) => (
                    <SelectItem key={u} value={u}>
                      {u}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="performerName">ФИО исполнителя</Label>
            <Input
              id="performerName"
              value={form.performerName}
              onChange={(e) =>
                setForm({ ...form, performerName: e.target.value })
              }
            />
            {errors.performerName && (
              <p className="text-sm text-destructive">{errors.performerName}</p>
            )}
          </div>

          {saveMutation.error && (
            <p className="text-sm text-destructive">
              {(saveMutation.error as Error).message}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Отмена
            </Button>
            <Button type="submit" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? 'Сохранение...' : 'Сохранить'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
