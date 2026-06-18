import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { ArrowUpRight, Receipt, TrendingUp, Wallet, Plus } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  expensesApi,
  reportsApi,
  normalizeMonthlyByCategory,
  normalizeMonthlySummary,
  unwrapPage,
  unwrapTotal,
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ExpenseDialog } from "@/components/expense-dialog";
import { format, parseISO } from "date-fns";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — HisabFlow" },
      {
        name: "description",
        content:
          "Your HisabFlow dashboard: month-to-date spending, top categories, and recent expenses at a glance.",
      },
      { property: "og:title", content: "Dashboard — HisabFlow" },
      {
        property: "og:description",
        content: "Month-to-date spending, top categories, and recent expenses at a glance.",
      },
      { property: "og:url", content: "https://hisabflow.lovable.app/dashboard" },
    ],
    links: [{ rel: "canonical", href: "https://hisabflow.lovable.app/dashboard" }],
  }),
  component: DashboardPage,
});

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const PIE_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

function DashboardPage() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const [open, setOpen] = useState(false);

  const totalQ = useQuery({
    queryKey: ["expenses", "monthly-total", year, month],
    queryFn: () => reportsApi.monthlyTotal(year, month),
  });
  const yearQ = useQuery({
    queryKey: ["expenses", "yearly-summary", year],
    queryFn: () => reportsApi.yearlySummary(year),
  });
  const byCatQ = useQuery({
    queryKey: ["expenses", "monthly-by-cat", year, month],
    queryFn: () => reportsApi.monthlyByCategory(year, month),
  });
  const monthlySumQ = useQuery({
    queryKey: ["expenses", "monthly-summary", year],
    queryFn: () => reportsApi.monthlySummary(year),
  });
  const recentQ = useQuery({
    queryKey: ["expenses", "recent"],
    queryFn: () => expensesApi.list({ pageNumber: 0, pageSize: 5, asc: false }),
  });

  const monthTotal = unwrapTotal(totalQ.data);
  const yearTotal = unwrapTotal(yearQ.data as never);
  const categoriesData = normalizeMonthlyByCategory(byCatQ.data);
  const monthlySeries = useMemo(() => {
    const map = new Map(normalizeMonthlySummary(monthlySumQ.data).map((d) => [d.month, d.total]));
    return MONTHS.map((m, i) => ({ month: m, total: Number(map.get(i + 1) ?? 0) }));
  }, [monthlySumQ.data]);
  const recent = unwrapPage(recentQ.data).items;

  const topCategory = categoriesData.slice().sort((a, b) => b.total - a.total)[0];
  const avgDaily = monthTotal / Math.max(1, now.getDate());

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">{format(now, "EEEE, MMMM d")}</p>
          <h1 className="text-3xl font-semibold tracking-tight mt-1">Overview</h1>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="size-4 mr-1" />
          New expense
        </Button>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="This month"
          value={fmt(monthTotal)}
          icon={<Wallet className="size-4" />}
          accent
        />
        <Stat label="This year" value={fmt(yearTotal)} icon={<TrendingUp className="size-4" />} />
        <Stat
          label="Top category"
          value={topCategory?.category ?? "—"}
          sub={topCategory ? fmt(topCategory.total) : undefined}
          icon={<ArrowUpRight className="size-4" />}
        />
        <Stat label="Avg / day" value={fmt(avgDaily)} icon={<Receipt className="size-4" />} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2 shadow-[var(--shadow-card)]">
          <CardHeader>
            <CardTitle>Spending this year</CardTitle>
            <CardDescription>Monthly totals for {year}</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "var(--accent)" }}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid var(--border)",
                    fontSize: 12,
                  }}
                  formatter={(v: number) => fmt(v)}
                />
                <Bar dataKey="total" fill="var(--chart-1)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-[var(--shadow-card)]">
          <CardHeader>
            <CardTitle>By category</CardTitle>
            <CardDescription>{format(now, "MMMM")} breakdown</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {categoriesData.length === 0 ? (
              <EmptyChart />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoriesData}
                    dataKey="total"
                    nameKey="category"
                    innerRadius={50}
                    outerRadius={85}
                    paddingAngle={2}
                  >
                    {categoriesData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid var(--border)",
                      fontSize: 12,
                    }}
                    formatter={(v: number) => fmt(v)}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-[var(--shadow-card)]">
        <CardHeader>
          <CardTitle>Recent expenses</CardTitle>
          <CardDescription>Latest 5 entries</CardDescription>
        </CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">
              No expenses yet — add your first one.
            </p>
          ) : (
            <ul className="divide-y">
              {recent.map((e) => (
                <li key={e.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{e.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {e.category} · {safeDate(e.date)}
                    </p>
                  </div>
                  <span className="font-semibold tabular-nums">{fmt(e.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <ExpenseDialog open={open} onOpenChange={setOpen} />
    </div>
  );
}

function Stat({
  label,
  value,
  sub,
  icon,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  icon: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <Card
      className={`shadow-[var(--shadow-card)] ${accent ? "text-white border-0" : ""}`}
      style={accent ? { background: "var(--gradient-brand)" } : undefined}
    >
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <p
            className={`text-xs font-medium ${accent ? "text-white/80" : "text-muted-foreground"}`}
          >
            {label}
          </p>
          <span
            className={`size-7 rounded-md flex items-center justify-center ${accent ? "bg-white/15" : "bg-accent text-accent-foreground"}`}
          >
            {icon}
          </span>
        </div>
        <p className="mt-3 text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
        {sub && (
          <p className={`text-xs mt-1 ${accent ? "text-white/70" : "text-muted-foreground"}`}>
            {sub}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function EmptyChart() {
  return (
    <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
      No data for this month
    </div>
  );
}

function fmt(n: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(n || 0);
}
function safeDate(s: string) {
  try {
    return format(parseISO(s), "MMM d, yyyy");
  } catch {
    return s;
  }
}
