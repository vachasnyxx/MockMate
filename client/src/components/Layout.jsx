import { useEffect, useState } from "react";
import { NavLink, Outlet, Link, useLocation } from "react-router-dom";
import { BarChart3, FileText, LayoutDashboard, Library, LogOut, Map, Menu, Mic, X } from "lucide-react";
import { useAuth } from "../lib/auth";
import { initials } from "../lib/format";
import Logo from "./Logo";
import { cn } from "./UI";

const NAV = [
  {
    group: "Practice",
    items: [
      { no: "01", to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { no: "02", to: "/resume", label: "Resume Analyzer", icon: FileText },
      { no: "03", to: "/interview", label: "Mock Interview", icon: Mic },
      { no: "04", to: "/questions", label: "Question Bank", icon: Library },
    ],
  },
  {
    group: "Grow",
    items: [
      { no: "05", to: "/progress", label: "Progress", icon: BarChart3 },
      { no: "06", to: "/roadmap", label: "Roadmap", icon: Map },
    ],
  },
];

function SidebarContent({ onNavigate }) {
  const { user, logout } = useAuth();
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-ink/10 px-6 pb-5 pt-6">
        <Link to="/dashboard" onClick={onNavigate} className="inline-block">
          <Logo />
        </Link>
        <p className="mt-2.5 font-mono text-[9px] uppercase tracking-[0.16em] text-ink/45">AI Interview Coach</p>
      </div>

      <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-6">
        {NAV.map((section, gi) => (
          <div key={section.group}>
            <p className="mb-2.5 flex items-center justify-between px-2.5 font-mono text-[9.5px] font-medium uppercase tracking-[0.16em] text-ink/40">
              <span>{section.group}</span>
              <span>0{gi + 1}</span>
            </p>
            <div className="space-y-1">
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(
                      "group flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-all duration-200",
                      isActive
                        ? "bg-ink text-paper shadow-[0_12px_24px_-16px_rgba(22,22,20,0.8)]"
                        : "text-ink/65 hover:bg-ink/[0.055] hover:text-ink"
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={cn(
                          "w-5 shrink-0 font-mono text-[9.5px] tracking-[0.06em]",
                          isActive ? "text-paper/55" : "text-ink/35"
                        )}
                      >
                        {item.no}
                      </span>
                      <item.icon
                        size={16}
                        strokeWidth={1.8}
                        className={cn(
                          "shrink-0 transition",
                          isActive ? "text-paper" : "text-ink/50 group-hover:text-ink"
                        )}
                      />
                      <span className="truncate font-medium">{item.label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-ink/10 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink font-mono text-[10.5px] font-medium text-paper">
            {initials(user?.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink">{user?.name}</p>
            <p className="truncate font-mono text-[9.5px] text-ink/45">{user?.email}</p>
          </div>
          <button
            onClick={logout}
            title="Sign out"
            aria-label="Sign out"
            className="rounded-lg p-2 text-ink/45 transition hover:bg-ink/[0.06] hover:text-ink"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Layout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <div className="relative min-h-screen bg-paper">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="bg-grid absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_62%)]" />
      </div>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] border-r border-ink/12 bg-[#eae7de] lg:block">
        <SidebarContent />
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-ink/10 bg-paper/92 px-4 py-3 backdrop-blur-md lg:hidden">
        <Link to="/dashboard">
          <Logo size="sm" />
        </Link>
        <button
          onClick={() => setOpen(true)}
          className="rounded-lg border border-ink/15 bg-[#f8f6f0] p-2 text-ink"
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[86vw] border-r border-ink/15 bg-[#eae7de] shadow-2xl">
            <button
              onClick={() => setOpen(false)}
              className="absolute right-3 top-6 rounded-lg p-2 text-ink/55 hover:bg-ink/[0.06] hover:text-ink"
              aria-label="Close menu"
            >
              <X size={17} />
            </button>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}

      <main className="lg:pl-[264px]">
        <div className="mx-auto w-full max-w-[1180px] px-4 py-7 sm:px-7 lg:px-10 lg:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
