'use client';

import { AlertCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from './Button';
import { EmptyState } from './EmptyState';
import { Skeleton } from './Skeleton';

export function DataTable({
  columns = [],
  data = [],
  keyField = 'id',
  loading = false,
  error = null,
  onRetry,
  emptyTitle,
  emptyDescription,
  onRowClick,
}) {
  const t = useTranslations('common');

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Skeleton key={idx} className="h-14 w-full" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={AlertCircle}
        title={t('error')}
        description={typeof error === 'string' ? error : undefined}
        action={
          onRetry ? (
            <Button variant="outline" onClick={onRetry}>
              {t('retry')}
            </Button>
          ) : null
        }
      />
    );
  }

  if (!data.length) {
    return (
      <EmptyState
        title={emptyTitle || t('empty')}
        description={emptyDescription}
      />
    );
  }

  return (
    <>
      {/* Mobile & Tablet stacked cards */}
      <div className="space-y-3 lg:hidden">
        {data.map((row, rowIdx) => (
          <div
            key={row[keyField] ?? rowIdx}
            onClick={() => onRowClick?.(row)}
            className={`rounded-xl border border-border bg-surface p-4 space-y-2 ${
              onRowClick ? 'cursor-pointer active:bg-surface-muted' : ''
            }`}
          >
            {columns.map((col) => {
              const value = col.render ? col.render(row) : row[col.key];
              return (
                <div
                  key={col.key}
                  className="flex items-start justify-between gap-3 text-sm"
                >
                  <span className="font-medium text-muted-foreground">
                    {col.label}
                  </span>
                  <span className="text-right text-foreground">{value}</span>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Desktop table */}
      <div className="hidden lg:block overflow-x-auto rounded-xl border border-border bg-surface shadow-sm">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 z-10 bg-surface-muted/90 backdrop-blur-xs">
            <tr className="border-b border-border">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-4 py-3 font-semibold text-muted-foreground"
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.map((row, rowIdx) => (
              <tr
                key={row[keyField] ?? rowIdx}
                onClick={() => onRowClick?.(row)}
                className={
                  onRowClick
                    ? 'cursor-pointer hover:bg-surface-muted/50 transition-colors'
                    : ''
                }
              >
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3.5 text-foreground">
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
