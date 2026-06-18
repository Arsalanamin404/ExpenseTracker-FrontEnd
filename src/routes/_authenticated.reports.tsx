import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  expensesApi,
  normalizeMonthlyByCategory,
  normalizeMonthlySummary,
  unwrapTotal,
} from "@/lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/_authenticated/reports")({
  head: () => ({
    meta: [
      { title: "Reports — HisabFlow" },
      {
        name: "description",
        content:
          "Monthly summaries and category breakdowns in HisabFlow — see where your money actually goes.",
      },
      { property: "og:title", content: "Reports — HisabFlow" },
      {
        property: "og:description",
        content: "Monthly summaries and category breakdowns — see where your money actually goes.",
      },
      { property: "og:url", content: "https://hisabflow.lovable.app/reports" },
    ],
    links: [{ rel: "canonical", href: "https://hisabflow.lovable.app/reports" }],
  }),
  component: ReportsPage,
});

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function ReportsPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const years = [now.getFullYear(), now.getFullYear() - 1, now.getFullYear() - 2];

  const monthlySumQ = useQuery({
    queryKey: ["expenses", "monthly-summary", year],
    queryFn: () => expensesApi.monthlySummary(year),
  });
  const catSumQ = useQuery({
    queryKey: ["expenses", "category-summary"],
    queryFn: () => expensesApi.categorySummary(),
  });
  const yearTotalQ = useQuery({
    queryKey: ["expenses", "yearly-summary", year],
    queryFn: () => expensesApi.yearlySummary(year),
  });

  const monthlySeries = useMemo(() => {
    const map = new Map(normalizeMonthlySummary(monthlySumQ.data).map((d) => [d.month, d.total]));
    return MONTHS.map((m, i) => ({ month: m, total: Number(map.get(i + 1) ?? 0) }));
  }, [monthlySumQ.data]);

  const catSeries = useMemo(
    () =>
      normalizeMonthlyByCategory(catSumQ.data as never)
        .sort((a, b) => b.total - a.total)
        .slice(0, 10),
    [catSumQ.data],
  );

  const yearTotal = unwrapTotal(yearTotalQ.data as never);
  const peak = monthlySeries.reduce((a, b) => (b.total > a.total ? b : a), monthlySeries[0]);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Reports</h1>
          <p className="text-sm text-muted-foreground mt-1">Yearly and category-level insights</p>
        </div>
        <Select value={String(year)} onValueChange={(v) => setYear(Number(v))}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {years.map((y) => (
              <SelectItem key={y} value={String(y)}>
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <KPI label={`Total in ${year}`} value={fmt(yearTotal)} />
        <KPI label="Peak month" value={peak ? `${peak.month} · ${fmt(peak.total)}` : "—"} />
        <KPI label="Monthly average" value={fmt(yearTotal / 12)} />
      </div>

      <Card className="shadow-[var(--shadow-card)]">
        <CardHeader>
          <CardTitle>Monthly trend</CardTitle>
          <CardDescription>Spending across {year}</CardDescription>
        </CardHeader>
        <CardContent className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlySeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="fill1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                </linearGradient>
              </defs>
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
                contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", fontSize: 12 }}
                formatter={(v: number) => fmt(v)}
              />
              <Area
                type="monotone"
                dataKey="total"
                stroke="var(--chart-1)"
                strokeWidth={2}
                fill="url(#fill1)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="shadow-[var(--shadow-card)]">
        <CardHeader>
          <CardTitle>Top categories (all-time)</CardTitle>
          <CardDescription>Where your money goes most</CardDescription>
        </CardHeader>
        <CardContent className="h-80">
          {catSeries.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
              No data yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={catSeries}
                layout="vertical"
                margin={{ left: 0, right: 16, top: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  dataKey="category"
                  type="category"
                  width={100}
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
                <Bar dataKey="total" fill="var(--chart-2)" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function KPI({ label, value }: { label: string; value: string }) {
  return (
    <Card className="shadow-[var(--shadow-card)]">
      <CardContent className="p-5">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
      </CardContent>
    </Card>
  );
}

function fmt(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n || 0);
}
