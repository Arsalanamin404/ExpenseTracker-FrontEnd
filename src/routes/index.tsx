import { Link, createFileRoute } from "@tanstack/react-router";
import {
  Wallet,
  Receipt,
  Tags,
  BarChart3,
  PieChart,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  IndianRupee,
  LayoutDashboard,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "HisabFlow — Har Kharch Ka Hisab" },
      {
        name: "description",
        content:
          "HisabFlow helps you track expenses, organize categories, and visualize monthly trends. Har kharch ka hisab, simplified.",
      },
      { property: "og:title", content: "HisabFlow — Har Kharch Ka Hisab" },
      {
        property: "og:description",
        content:
          "Track expenses, organize categories, and visualize monthly trends with HisabFlow.",
      },
      { property: "og:url", content: "https://hisabflow.lovable.app/" },
    ],
    links: [{ rel: "canonical", href: "https://hisabflow.lovable.app/" }],
  }),
  component: LandingPage,
});

const features = [
  {
    icon: Receipt,
    title: "Track every expense",
    desc: "Log expenses in seconds with amount, category, and date.",
  },
  {
    icon: Tags,
    title: "Smart categories",
    desc: "Organize spending with custom categories that match your life.",
  },
  {
    icon: BarChart3,
    title: "Monthly reports",
    desc: "See where your money goes with clear monthly summaries.",
  },
  {
    icon: PieChart,
    title: "Category breakdowns",
    desc: "Visualize spending mix and spot patterns instantly.",
  },
  {
    icon: ShieldCheck,
    title: "Private by default",
    desc: "Your data stays yours. No clutter, no noise.",
  },
  {
    icon: Sparkles,
    title: "Built for India",
    desc: "Rupee-first amounts and locale-aware formatting.",
  },
];

const navLinks = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/expenses", label: "Expenses" },
  { to: "/categories", label: "Categories" },
  { to: "/reports", label: "Reports" },
] as const;

function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header — same brand mark + theme as the app sidebar */}
      <header className="sticky top-0 z-20 border-b bg-background/80 backdrop-blur">
        <div className="max-w-6xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 font-semibold shrink-0">
            <span
              className="size-8 rounded-lg flex items-center justify-center text-white"
              style={{ background: "var(--gradient-brand)" }}
            >
              <Wallet className="size-4" />
            </span>
            HisabFlow
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            {navLinks.map((l) => (
              <Link key={l.to} to={l.to} className="hover:text-foreground transition-colors">
                {l.label}
              </Link>
            ))}
          </nav>
          <Button asChild size="sm">
            <Link to="/dashboard">
              <LayoutDashboard className="size-4" /> Dashboard
            </Link>
          </Button>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div
            className="absolute inset-0 -z-10 opacity-30"
            style={{ background: "var(--gradient-brand)" }}
            aria-hidden
          />
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-28 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-1 text-xs text-muted-foreground">
              <Sparkles className="size-3.5" />
              Personal expense tracking, simplified
            </div>
            <h1 className="mt-6 text-4xl sm:text-6xl font-bold tracking-tight">
              HisabFlow — Har Kharch Ka Hisab
            </h1>
            <p className="mt-3 text-lg sm:text-2xl font-medium text-muted-foreground">
              Track every rupee. See where it goes. Stay in control.
            </p>
            <p className="mt-6 max-w-2xl mx-auto text-muted-foreground">
              Organize spending into categories and see clear monthly trends — all in one calm, fast
              dashboard.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button asChild size="lg">
                <Link to="/dashboard">
                  Go to dashboard <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/expenses">Add an expense</Link>
              </Button>
            </div>
            <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <IndianRupee className="size-3.5" /> Rupee-first · Free to use
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Everything you need, nothing you don't
            </h2>
            <p className="mt-3 text-muted-foreground">
              Built around the basics that actually move the needle on your spending.
            </p>
          </div>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-xl border bg-card p-6 shadow-[var(--shadow-card)] hover:shadow-md transition-shadow"
              >
                <div
                  className="size-10 rounded-lg flex items-center justify-center text-white"
                  style={{ background: "var(--gradient-brand)" }}
                >
                  <f.icon className="size-5" />
                </div>
                <h3 className="mt-4 font-semibold">{f.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="bg-secondary/30 border-y">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Three steps to clarity
              </h2>
              <p className="mt-3 text-muted-foreground">Start tracking in under a minute.</p>
            </div>
            <ol className="mt-12 grid md:grid-cols-3 gap-4">
              {[
                {
                  t: "Create categories",
                  d: "Groceries, rent, travel — whatever fits your life.",
                  to: "/categories",
                },
                { t: "Log expenses", d: "Add amount, pick a category, done.", to: "/expenses" },
                {
                  t: "Review reports",
                  d: "Monthly totals and category breakdowns.",
                  to: "/reports",
                },
              ].map((s, i) => (
                <li key={s.t} className="rounded-xl border bg-background p-6">
                  <div className="text-sm font-medium text-muted-foreground">Step {i + 1}</div>
                  <div className="mt-2 font-semibold flex items-center gap-2">
                    <CheckCircle2 className="size-4 text-primary" /> {s.t}
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{s.d}</p>
                  <Link
                    to={s.to}
                    className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                  >
                    Open <ArrowRight className="size-3.5" />
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 py-20 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Ready to take charge of your kharch?
          </h2>
          <p className="mt-3 text-muted-foreground">
            Jump into the dashboard and start tracking — your future self will thank you.
          </p>
          <div className="mt-8">
            <Button asChild size="lg">
              <Link to="/dashboard">
                Go to dashboard <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 text-sm text-muted-foreground flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="size-6 rounded-md flex items-center justify-center text-white"
              style={{ background: "var(--gradient-brand)" }}
            >
              <Wallet className="size-3" />
            </span>
            HisabFlow — Har Kharch Ka Hisab.
          </div>
          <div>© {new Date().getFullYear()} HisabFlow</div>
        </div>
      </footer>
    </div>
  );
}
