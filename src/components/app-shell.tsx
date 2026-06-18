import { Link, useRouterState } from "@tanstack/react-router";
import {
  Home,
  LayoutDashboard,
  Receipt,
  Tags,
  BarChart3,
  Wallet,
  Menu,
  LogOut,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/auth";

const nav = [
  { to: "/", label: "Home", icon: Home },
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/expenses", label: "Expenses", icon: Receipt },
  { to: "/categories", label: "Categories", icon: Tags },
  { to: "/reports", label: "Reports", icon: BarChart3 },
] as const;

export function AppShell({
  children,
  contained = true,
}: {
  children: React.ReactNode;
  contained?: boolean;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user, logout, isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen flex bg-secondary/30">
      <aside className="hidden md:flex w-64 shrink-0 flex-col border-r bg-sidebar text-sidebar-foreground">
        <div className="h-16 flex items-center px-6 border-b">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <span
              className="size-8 rounded-lg flex items-center justify-center text-white"
              style={{ background: "var(--gradient-brand)" }}
            >
              <Wallet className="size-4" />
            </span>
            HisabFlow
          </Link>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {nav.map((n) => {
            const active =
              n.to === "/"
                ? pathname === "/"
                : pathname === n.to || pathname.startsWith(n.to + "/");
            return (
              <Link
                key={n.to}
                to={n.to}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground shadow-[var(--shadow-card)]"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <n.icon className="size-4" />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t">
          <div className="rounded-lg bg-accent/60 p-3 text-xs text-accent-foreground">
            <p className="font-medium">Har Kharch Ka Hisab</p>
            <p className="text-muted-foreground mt-1">
              Tag every expense with a category to unlock better insights.
            </p>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b bg-background/80 backdrop-blur sticky top-0 z-10 flex items-center justify-between px-4 sm:px-8 gap-2">
          <div className="md:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open navigation menu">
                  <Menu className="size-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {nav.map((n) => (
                  <DropdownMenuItem key={n.to} asChild>
                    <Link to={n.to} className="flex items-center gap-2">
                      <n.icon className="size-4" />
                      {n.label}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <div className="md:hidden flex items-center gap-2 font-semibold">
            <span
              className="size-7 rounded-md flex items-center justify-center text-white"
              style={{ background: "var(--gradient-brand)" }}
            >
              <Wallet className="size-3.5" />
            </span>
            HisabFlow
          </div>
          <div className="hidden md:block font-semibold capitalize">
            {nav.find((n) => (n.to === "/" ? pathname === "/" : pathname.startsWith(n.to)))
              ?.label ?? "HisabFlow"}
          </div>
          <div className="flex items-center gap-1">
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="Account menu">
                    <User className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel className="font-normal">
                    <div className="text-sm font-medium">{user?.fullName ?? "Account"}</div>
                    <div className="text-xs text-muted-foreground">{user?.email}</div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout}>
                    <LogOut className="size-4 mr-2" /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button asChild size="sm" variant="default">
                <Link to="/auth">Sign in</Link>
              </Button>
            )}
          </div>
        </header>
        <main className={contained ? "flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto" : "flex-1"}>
          {children}
        </main>
      </div>
    </div>
  );
}
