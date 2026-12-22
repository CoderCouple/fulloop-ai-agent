import * as React from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Columns3,
  EllipsisVertical,
} from "lucide-react";
import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  FlexRender,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type ColumnFiltersState,
  type ColumnVisibilityState,
  type SortingState,
} from "@tanstack/react-table";
import { Link } from "react-router";

import type { Company, InterviewType, Preset, SessionSummary } from "@/api/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { isActive, StatusBadge, VerdictBadge } from "@/features/shared/session-ui";
import { formatDate, formatScore, LEVEL_LABEL, TYPE_LABEL } from "@/lib/format";
import { ScorePill } from "@/components/app/score-pill";

// TanStack Table v9 (as shipped by the shadcn dashboard-01 block): register the features used.
const features = tableFeatures({
  columnFilteringFeature,
  columnVisibilityFeature,
  rowPaginationFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
});

const columnHelper = createColumnHelper<typeof features, SessionSummary>();

type View = "all" | "completed" | "active";

const COLUMN_LABEL: Record<string, string> = {
  interviewType: "Round",
  level: "Level",
  mode: "Mode",
  overallScore: "Score",
  verdict: "Verdict",
  status: "Status",
  createdAt: "Date",
};

function SortHeader({ label, sorted, onClick, align }: { label: string; sorted: false | "asc" | "desc"; onClick?: (e: unknown) => void; align?: "right" }) {
  const Icon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ArrowUpDown;
  return (
    <Button variant="ghost" size="sm" className={align === "right" ? "-mr-3 ml-auto flex" : "-ml-3"} onClick={onClick}>
      {label}
      <Icon className="size-3.5 text-muted-foreground" />
    </Button>
  );
}

export interface SessionsDataTableProps {
  data: SessionSummary[];
  presets?: Preset[];
  companies?: Company[];
  onDelete?: (session: SessionSummary) => void;
  /** Show the round filter + view tabs (History). Home shows a compact version. */
  toolbar?: "full" | "compact";
  pageSize?: number;
}

/** dashboard-01 DataTable adapted to interview sessions: sorting, filters, column visibility, pagination, row actions. */
export function SessionsDataTable({ data, presets = [], companies = [], onDelete, toolbar = "full", pageSize = 10 }: SessionsDataTableProps) {
  const [view, setView] = React.useState<View>("all");
  const [round, setRound] = React.useState<InterviewType | "all">("all");
  const [columnVisibility, setColumnVisibility] = React.useState<ColumnVisibilityState>({});
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [sorting, setSorting] = React.useState<SortingState>([{ id: "createdAt", desc: true }]);
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize });
  const presetLabel = React.useMemo(() => new Map(presets.map((p) => [p.id, p.label])), [presets]);
  const companyName = React.useMemo(() => new Map(companies.map((c) => [c.id, c.name])), [companies]);

  const rows = React.useMemo(
    () =>
      data.filter(
        (s) =>
          (round === "all" || s.interviewType === round) &&
          (view === "all" || (view === "completed" ? s.status === "completed" : isActive(s))),
      ),
    [data, round, view],
  );

  const columns = React.useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("interviewType", {
          header: () => COLUMN_LABEL.interviewType,
          cell: ({ row }) => {
            const s = row.original;
            const label = s.presetId ? presetLabel.get(s.presetId) : undefined;
            const company = s.companyId ? companyName.get(s.companyId) : undefined;
            return (
              <div className="flex min-w-0 flex-col gap-1">
                <Link to={s.status === "completed" ? `/app/report/${s.id}` : `/app/interview/${s.id}`} className="font-medium hover:underline">
                  {TYPE_LABEL[s.interviewType]}
                </Link>
                <span className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
                  {s.role}
                  {company && (
                    <Badge variant="secondary" className="px-1.5 text-[11px] font-normal">
                      {company}
                    </Badge>
                  )}
                  {label && (
                    <Badge variant="outline" className="px-1.5 text-[11px] font-normal">
                      {label}
                    </Badge>
                  )}
                </span>
              </div>
            );
          },
          enableHiding: false,
        }),
        columnHelper.accessor("level", {
          header: () => COLUMN_LABEL.level,
          cell: ({ row }) => (
            <Badge variant="outline" className="px-1.5 text-muted-foreground">
              {LEVEL_LABEL[row.original.level]}
            </Badge>
          ),
        }),
        columnHelper.accessor("mode", {
          header: () => COLUMN_LABEL.mode,
          cell: ({ row }) => <span className="capitalize text-muted-foreground">{row.original.mode}</span>,
        }),
        columnHelper.accessor("overallScore", {
          header: ({ column }) => (
            <SortHeader label={COLUMN_LABEL.overallScore} sorted={column.getIsSorted()} onClick={column.getToggleSortingHandler()} />
          ),
          cell: ({ row }) => (row.original.overallScore != null ? <ScorePill score={row.original.overallScore} /> : <span className="text-muted-foreground">—</span>),
          sortUndefined: "last",
        }),
        columnHelper.accessor("verdict", {
          header: () => COLUMN_LABEL.verdict,
          cell: ({ row }) => (row.original.verdict ? <VerdictBadge verdict={row.original.verdict} /> : <span className="text-muted-foreground">—</span>),
        }),
        columnHelper.accessor("status", {
          header: () => COLUMN_LABEL.status,
          cell: ({ row }) => <StatusBadge status={row.original.status} />,
        }),
        columnHelper.accessor("createdAt", {
          header: ({ column }) => <SortHeader label={COLUMN_LABEL.createdAt} sorted={column.getIsSorted()} onClick={column.getToggleSortingHandler()} />,
          cell: ({ row }) => <span className="whitespace-nowrap text-muted-foreground tabular-nums">{formatDate(row.original.createdAt)}</span>,
        }),
        columnHelper.display({
          id: "actions",
          cell: ({ row }) => {
            const s = row.original;
            return (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex size-8 text-muted-foreground data-[state=open]:bg-muted" size="icon">
                    <EllipsisVertical />
                    <span className="sr-only">Open menu</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                  {s.status === "completed" ? (
                    <DropdownMenuItem asChild>
                      <Link to={`/app/report/${s.id}`}>Open report</Link>
                    </DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem asChild>
                      <Link to={`/app/interview/${s.id}`}>Continue</Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem asChild>
                    <Link to={`/app/new?interviewType=${s.interviewType}&level=${s.level}&mode=${s.mode}`}>Practice again</Link>
                  </DropdownMenuItem>
                  {onDelete && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive" onSelect={() => onDelete(s)}>
                        Delete
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            );
          },
        }),
      ]),
    [onDelete, presetLabel, companyName],
  );

  const table = useTable({
    features,
    data: rows,
    columns,
    state: { sorting, columnVisibility, columnFilters, pagination },
    getRowId: (row) => row.id,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
  });

  const counts = {
    all: data.length,
    completed: data.filter((s) => s.status === "completed").length,
    active: data.filter(isActive).length,
  };

  return (
    <Tabs value={view} onValueChange={(v) => { setView(v as View); setPagination((p) => ({ ...p, pageIndex: 0 })); }} className="w-full flex-col justify-start gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label htmlFor="view-selector" className="sr-only">
          View
        </Label>
        <Select value={view} onValueChange={(v) => setView(v as View)}>
          <SelectTrigger className="flex w-fit @4xl/main:hidden" size="sm" id="view-selector">
            <SelectValue placeholder="Select a view" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="active">In progress</SelectItem>
          </SelectContent>
        </Select>
        <TabsList className="hidden **:data-[slot=badge]:size-5 **:data-[slot=badge]:rounded-full **:data-[slot=badge]:bg-muted-foreground/30 **:data-[slot=badge]:px-1 @4xl/main:flex">
          <TabsTrigger value="all">
            All <Badge variant="secondary">{counts.all}</Badge>
          </TabsTrigger>
          <TabsTrigger value="completed">
            Completed <Badge variant="secondary">{counts.completed}</Badge>
          </TabsTrigger>
          <TabsTrigger value="active">
            In progress <Badge variant="secondary">{counts.active}</Badge>
          </TabsTrigger>
        </TabsList>
        <div className="flex items-center gap-2">
          {toolbar === "full" && (
            <Select value={round} onValueChange={(v) => { setRound(v as InterviewType | "all"); setPagination((p) => ({ ...p, pageIndex: 0 })); }}>
              <SelectTrigger size="sm" className="w-40" aria-label="Filter by round">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All rounds</SelectItem>
                {(Object.keys(TYPE_LABEL) as InterviewType[]).map((t) => (
                  <SelectItem key={t} value={t}>
                    {TYPE_LABEL[t]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Columns3 />
                <span className="hidden lg:inline">Customize columns</span>
                <span className="lg:hidden">Columns</span>
                <ChevronDown />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {table
                .getAllColumns()
                .filter((column) => typeof column.accessorFn !== "undefined" && column.getCanHide())
                .map((column) => (
                  <DropdownMenuCheckboxItem key={column.id} checked={column.getIsVisible()} onCheckedChange={(value) => column.toggleVisibility(!!value)}>
                    {COLUMN_LABEL[column.id] ?? column.id}
                  </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader className="sticky top-0 z-10 bg-muted">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} colSpan={header.colSpan}>
                    {header.isPlaceholder ? null : <FlexRender header={header} />}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      <FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                  No interviews here yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between px-1">
        <div className="hidden flex-1 text-sm text-muted-foreground lg:flex">
          {table.getFilteredRowModel().rows.length} interview{table.getFilteredRowModel().rows.length === 1 ? "" : "s"}
        </div>
        <div className="flex w-full items-center gap-8 lg:w-fit">
          <div className="hidden items-center gap-2 lg:flex">
            <Label htmlFor="rows-per-page" className="text-sm font-medium">
              Rows per page
            </Label>
            <Select value={`${table.state.pagination.pageSize}`} onValueChange={(value) => table.setPageSize(Number(value))}>
              <SelectTrigger size="sm" className="w-20" id="rows-per-page">
                <SelectValue placeholder={table.state.pagination.pageSize} />
              </SelectTrigger>
              <SelectContent side="top">
                {[5, 10, 20, 30, 50].map((n) => (
                  <SelectItem key={n} value={`${n}`}>
                    {n}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex w-fit items-center justify-center text-sm font-medium">
            Page {table.state.pagination.pageIndex + 1} of {Math.max(1, table.getPageCount())}
          </div>
          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <Button variant="outline" className="hidden h-8 w-8 p-0 lg:flex" onClick={() => table.setPageIndex(0)} disabled={!table.getCanPreviousPage()}>
              <span className="sr-only">Go to first page</span>
              <ChevronsLeft />
            </Button>
            <Button variant="outline" className="size-8" size="icon" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
              <span className="sr-only">Go to previous page</span>
              <ChevronLeft />
            </Button>
            <Button variant="outline" className="size-8" size="icon" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
              <span className="sr-only">Go to next page</span>
              <ChevronRight />
            </Button>
            <Button variant="outline" className="hidden size-8 lg:flex" size="icon" onClick={() => table.setPageIndex(table.getPageCount() - 1)} disabled={!table.getCanNextPage()}>
              <span className="sr-only">Go to last page</span>
              <ChevronsRight />
            </Button>
          </div>
        </div>
      </div>
    </Tabs>
  );
}

export { formatScore };
