import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Pencil, Trash2, ChevronLeft, ChevronRight, ArrowUpDown, Search } from "lucide-react";
import { toast } from "sonner";
import { categoriesApi, expensesApi, unwrapPage, type Expense } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ExpenseDialog } from "@/components/expense-dialog";
import { Badge } from "@/components/ui/badge";
import { format, parseISO } from "date-fns";

export const Route = createFileRoute("/_authenticated/expenses")({
  head: () => ({
    meta: [
      { title: "Expenses — HisabFlow" },
      {
        name: "description",
        content:
          "Log, search, and manage every expense in HisabFlow. Filter by category and sort by date.",
      },
      { property: "og:title", content: "Expenses — HisabFlow" },
      {
        property: "og:description",
        content: "Log, search, and manage every expense. Filter by category and sort by date.",
      },
      { property: "og:url", content: "https://hisabflow.lovable.app/expenses" },
    ],
    links: [{ rel: "canonical", href: "https://hisabflow.lovable.app/expenses" }],
  }),
  component: ExpensesPage,
});

const PAGE_SIZE = 10;

function ExpensesPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const [category, setCategory] = useState<string>("all");
  const [asc, setAsc] = useState(false);
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [editing, setEditing] = useState<Expense | null>(null);
  const [open, setOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Expense | null>(null);

  const catsQ = useQuery({
    queryKey: ["categories"],
    queryFn: () => categoriesApi.list(),
  });

  const listQ = useQuery({
    queryKey: ["expenses", "list", page, category, asc, startDate, endDate],
    queryFn: () =>
      expensesApi.list({
        pageNumber: page,
        pageSize: PAGE_SIZE,
        asc,
        category: category === "all" ? undefined : category,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      }),
  });

  const del = useMutation({
    mutationFn: (id: string) => expensesApi.delete(id),

    onSuccess: () => {
      toast.success("Expense deleted");

      qc.invalidateQueries({
        queryKey: ["expenses"],
      });
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const categories = catsQ.data?.content ?? [];

  const { items, totalPages, totalElements } = unwrapPage(listQ.data);

  const filtered = search
    ? items.filter((expense) => expense.title.toLowerCase().includes(search.toLowerCase()))
    : items;
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Expenses</h1>
          <p className="text-sm text-muted-foreground mt-1">{totalElements} total entries</p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
        >
          <Plus className="size-4 mr-1" /> New expense
        </Button>
      </div>

      <Card className="shadow-[var(--shadow-card)]">
        <CardContent className="p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title..."
                className="pl-9"
              />
            </div>
            <Select
              value={category}
              onValueChange={(value) => {
                setCategory(value);
                setPage(0);
              }}
            >
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="All categories" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>

                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.name}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(0);
              }}
              className="w-full sm:w-40"
              aria-label="Start date"
            />
            <Input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPage(0);
              }}
              className="w-full sm:w-40"
              aria-label="End date"
            />
            <Button variant="outline" onClick={() => setAsc((v) => !v)}>
              <ArrowUpDown className="size-4 mr-1" /> {asc ? "Oldest first" : "Newest first"}
            </Button>
            {(startDate || endDate || category !== "all") && (
              <Button
                variant="ghost"
                onClick={() => {
                  setStartDate("");
                  setEndDate("");
                  setCategory("all");
                  setPage(0);
                }}
              >
                Clear
              </Button>
            )}
          </div>

          <div className="rounded-lg border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Title</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="w-24"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {listQ.isLoading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                      No expenses found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((e) => (
                    <TableRow key={e.id}>
                      <TableCell className="font-medium">{e.title}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{e.category}</Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{safeDate(e.date)}</TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">
                        {fmt(e.amount)}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`Edit ${e.title}`}
                            onClick={() => {
                              setEditing(e);
                              setOpen(true);
                            }}
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`Delete ${e.title}`}
                            onClick={() => setToDelete(e)}
                          >
                            <Trash2 className="size-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              Page {page + 1} of {Math.max(1, totalPages)}
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                <ChevronLeft className="size-4" /> Prev
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page + 1 >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <ExpenseDialog open={open} onOpenChange={setOpen} expense={editing} />

      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this expense?</AlertDialogTitle>
            <AlertDialogDescription>
              "{toDelete?.title}" will be permanently removed. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (toDelete) {
                  del.mutate(toDelete.id);
                  setToDelete(null);
                }
              }}
              className="bg-destructive text-destructive-foreground hover:opacity-90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function fmt(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n || 0);
}
function safeDate(s: string) {
  try {
    return format(parseISO(s), "MMM d, yyyy");
  } catch {
    return s;
  }
}
