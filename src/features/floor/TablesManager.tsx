import Button from '@/components/ui/Button';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import type { Table, TableBody, Zone } from '@/types';
import { Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import { TABLE_STATUS_STYLES } from './constants';
import TableForm from './TableForm';
import useCreateTable from './useCreateTable';
import useUpdateTable from './useUpdateTable';
import useDeleteTable from './useDeleteTable';

type ManagerView =
  | { screen: 'list' }
  | { screen: 'create' }
  | { screen: 'edit'; table: Table }
  | { screen: 'delete'; table: Table };

export type TablesManagerProps = {
  zone: Zone;
  tables: Table[];
};

export default function TablesManager({ zone, tables }: TablesManagerProps) {
  const [managerView, setManagerView] = useState<ManagerView>({
    screen: 'list',
  });
  const { mutate: createTable, isPending: isCreating } = useCreateTable();
  const { mutate: updateTable, isPending: isUpdating } = useUpdateTable();
  const { mutate: deleteTable, isPending: isDeleting } = useDeleteTable();

  const backToList = () => setManagerView({ screen: 'list' });

  // Send only the fields that actually changed, same as handleEditDish
  function handleEditTable(table: Table, body: TableBody) {
    const changes: Partial<TableBody> = {};
    if (table.number !== body.number) changes.number = body.number;
    if (table.seats !== body.seats) changes.seats = body.seats;
    if (table.zone !== body.zone) changes.zone = body.zone;

    if (Object.keys(changes).length === 0) {
      backToList();
      return;
    }
    updateTable({ id: table.id, changes }, { onSuccess: backToList });
  }

  return (
    <>
      {managerView.screen === 'list' && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">
              {`${tables.length} tables · ${tables.reduce((acc, table) => acc + table.seats, 0)} seats`}
            </p>
            <Button size="sm" onClick={() => setManagerView({ screen: 'create' })}>
              <Plus className="size-4" aria-hidden="true" />
              Add table
            </Button>
          </div>

          <ul className="flex flex-col divide-y divide-input">
            {tables.map((table) => (
              <li key={table.id} className="flex h-14 items-center gap-3">
                <span className="w-12 font-display text-lg font-semibold">T{table.number}</span>
                <span className="flex-1 text-sm text-muted">{table.seats} seats</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-bold ${TABLE_STATUS_STYLES[table.status].className}`}
                >
                  {TABLE_STATUS_STYLES[table.status].label}
                </span>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={`Edit table ${table.number}`}
                  onClick={() => setManagerView({ screen: 'edit', table })}
                >
                  <Pencil className="size-4" />
                </Button>
              </li>
            ))}
          </ul>
          {tables.length === 0 && (
            <p className="py-6 text-center text-sm text-muted">No tables in this zone yet.</p>
          )}
        </div>
      )}

      {managerView.screen === 'create' && (
        <TableForm
          defaultZone={zone}
          onSave={(body) => createTable(body, { onSuccess: backToList })}
          isSaving={isCreating}
          onBack={backToList}
        />
      )}

      {managerView.screen === 'edit' && (
        <TableForm
          table={managerView.table}
          defaultZone={zone}
          onSave={(body) => handleEditTable(managerView.table, body)}
          isSaving={isUpdating}
          onBack={backToList}
          onDelete={() => setManagerView({ screen: 'delete', table: managerView.table })}
        />
      )}

      {managerView.screen === 'delete' && (
        <ConfirmDialog
          message={`Delete table T${managerView.table.number}? It will disappear from the floor plan. Tables with an active order can't be deleted.`}
          confirmLabel={isDeleting ? 'Deleting…' : 'Delete table'}
          cancelLabel="Keep table"
          onConfirm={() => deleteTable(managerView.table.id, { onSuccess: backToList })}
          onCancel={() => setManagerView({ screen: 'edit', table: managerView.table })}
        />
      )}
    </>
  );
}
