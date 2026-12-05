import React from 'react';
import { TableHead } from '@/components/ui/table';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';

interface SortableHeaderProps {
  children: React.ReactNode;
  field: string;
  sortField: string;
  sortDirection: 'asc' | 'desc';
  onSort: (field: string) => void;
  className?: string;
}

export const SortableHeader: React.FC<SortableHeaderProps> = ({
  children,
  field,
  sortField,
  sortDirection,
  onSort,
  className,
}) => {
  const isSorted = sortField === field;
  const ariaSort: 'ascending' | 'descending' | 'none' = isSorted
    ? sortDirection === 'asc'
      ? 'ascending'
      : 'descending'
    : 'none';

  return (
    <TableHead
      aria-sort={ariaSort}
      className={`h-auto px-3 py-2 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors cursor-pointer select-none hover:bg-muted/30 hover:text-foreground ${
        isSorted ? 'text-foreground font-bold' : 'text-muted-foreground'
      } ${className || ''}`}
      role="button"
      tabIndex={0}
      onClick={() => onSort(field)}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSort(field);
        }
      }}
    >
      <div className="flex items-center gap-1.5">
        {children}
        {isSorted ? (
          sortDirection === 'asc' ? (
            <ChevronUp className="w-3 h-3 text-foreground" />
          ) : (
            <ChevronDown className="w-3 h-3 text-foreground" />
          )
        ) : (
          <ChevronsUpDown className="w-3 h-3 opacity-40" />
        )}
      </div>
    </TableHead>
  );
};
