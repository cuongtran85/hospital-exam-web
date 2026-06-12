"use client";

import { useAuth } from "@/contexts/auth-context";
import { AuthLoader } from "@/components/layout/auth-loader";
import { UserNav } from "@/components/layout/user-nav";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  HelpCircle,
  BookPlus,
  BarChart3,
  ClipboardList,
} from "lucide-react";

const adminNavItems = [
  { href: "/admin", label: "Tổng quan", icon: LayoutDashboard, exact: true },
  { href: "/admin/users", label: "Người dùng", icon: Users },
  { href: "/admin/questions", label: "Câu hỏi", icon: HelpCircle },
  { href: "/admin/exams", label: "Bộ đề thi", icon: BookPlus },
  { href: "/admin/results", label: "Kết quả", icon: ClipboardList },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { userProfile, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (!userProfile || userProfile.role !== "admin")) {
      router.push("/dashboard");
    }
  }, [loading, userProfile, router]);

  if (loading) return <AuthLoader>{children}</AuthLoader>;

  if (!userProfile || userProfile.role !== "admin") {
    return null;
  }

  const isActive = (item: typeof adminNavItems[0]) => {
    if (item.exact) return pathname === item.href;
    return pathname.startsWith(item.href);
  };

  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      <aside className="w-64 border-r bg-white shrink-0">
        <div className="flex h-16 items-center border-b px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary">
              <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <span className="font-bold text-secondary">Quản trị</span>
          </div>
        </div>
        <nav className="space-y-1 p-3">
          {adminNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                isActive(item)
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b bg-white px-6 shadow-sm">
          <h2 className="text-lg font-semibold text-secondary">
            {adminNavItems.find((item) => isActive(item))?.label ?? "Quản trị"}
          </h2>
          <UserNav />
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
