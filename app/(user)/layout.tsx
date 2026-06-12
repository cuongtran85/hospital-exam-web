"use client";

import { useAuth } from "@/contexts/auth-context";
import { AuthLoader } from "@/components/layout/auth-loader";
import { UserNav } from "@/components/layout/user-nav";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { cn } from "@/lib/utils";
import { BookOpen, ClipboardList, BarChart3 } from "lucide-react";

const userNavItems = [
  { href: "/dashboard", label: "Trang chủ", icon: BookOpen },
  { href: "/dashboard/exam", label: "Bài thi", icon: ClipboardList },
  { href: "/dashboard/result", label: "Kết quả", icon: BarChart3 },
];

export default function UserLayout({ children }: { children: React.ReactNode }) {
  const { userProfile, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loading && userProfile && userProfile.role === "admin") {
      router.push("/admin");
    }
  }, [loading, userProfile, router]);

  if (loading) return <AuthLoader>{children}</AuthLoader>;

  if (!userProfile || userProfile.role !== "user") {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <header className="sticky top-0 z-40 border-b bg-white shadow-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary">
                <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <span className="font-bold text-secondary hidden sm:inline">Hệ Thống Thi Bệnh Viện</span>
            </Link>
            <nav className="hidden md:flex items-center gap-1">
              {userNavItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                    )}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
          <UserNav />
        </div>
      </header>
      <main className="container mx-auto px-4 py-6">{children}</main>
    </div>
  );
}
