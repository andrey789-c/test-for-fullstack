import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import type { JournalEntry, JournalFilters } from '@/types';
import { EntryFilters } from '@/components/EntryFilters';
import { JournalFormDialog } from '@/components/JournalFormDialog';
import { JournalTable } from '@/components/JournalTable';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const queryClient = new QueryClient();

export default function App() {
  const [filters, setFilters] = useState<JournalFilters>({ sort: 'desc' });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<JournalEntry | null>(null);

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-slate-50">
        <header className="border-b bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
            <h1 className="text-xl font-semibold">Журнал работ</h1>
            <Button
              onClick={() => {
                setEditing(null);
                setDialogOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Добавить запись
            </Button>
          </div>
        </header>

        <main className="mx-auto max-w-6xl space-y-6 p-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Фильтры</CardTitle>
            </CardHeader>
            <CardContent>
              <EntryFilters filters={filters} onChange={setFilters} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Записи</CardTitle>
            </CardHeader>
            <CardContent>
              <JournalTable
                filters={filters}
                onEdit={(entry) => {
                  setEditing(entry);
                  setDialogOpen(true);
                }}
              />
            </CardContent>
          </Card>
        </main>

        <JournalFormDialog
          open={dialogOpen}
          entry={editing}
          onOpenChange={setDialogOpen}
        />
      </div>
    </QueryClientProvider>
  );
}
