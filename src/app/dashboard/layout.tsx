"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import {
  LayoutDashboard,
  Users,
  School,
  AlertTriangle,
  LogOut,
  Menu,
  X,
  ShieldCheck,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/siswa", label: "Siswa", icon: Users },
  { href: "/dashboard/kelas", label: "Kelas", icon: School },
  { href: "/dashboard/pelanggaran", label: "Pelanggaran", icon: AlertTriangle },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userRole, setUserRole] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Cek sesi Supabase
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) {
        router.replace("/auth/login");
        return;
      }

      const user = session.user;
      setUserEmail(user.email ?? "");

      // Ambil profil dari user_profile
      const { data: profile } = await supabase
        .from("user_profile")
        .select("nama_lengkap, role")
        .eq("id", user.id)
        .single();

      setUserName(profile?.nama_lengkap ?? user.email ?? "User");
      setUserRole(profile?.role ?? "guru");
      setReady(true);
    });

    // Listen perubahan auth state
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        router.replace("/auth/login");
      }
    });

    return () => subscription.unsubscribe();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace("/auth/login");
  };

  const getInitials = (name: string) =>
    name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

  const roleBadge: Record<string, string> = {
    admin: "bg-blue-100 text-blue-700",
    guru: "bg-green-100 text-green-700",
    wali_kelas: "bg-purple-100 text-purple-700",
    kepala_sekolah: "bg-amber-100 text-amber-700",
  };

  // Tampilkan loading tipis saat cek sesi
  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f0f5ff]">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-400">Memuat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#f0f5ff]">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/30 z-30 lg:hidden animate-fade-in" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-[240px] bg-white border-r border-gray-100 flex flex-col transition-transform duration-300 ease-in-out ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        {/* Logo */}
        <div className="h-16 px-5 flex items-center gap-3 border-b border-gray-100 shrink-0">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold text-xs" style={{ background: "linear-gradient(135deg, #3b82f6, #2563eb)" }}>
            MS
          </div>
          <span className="font-bold text-gray-800 text-sm">Manajemen Siswa</span>
          <button className="ml-auto lg:hidden text-gray-400 hover:text-gray-600 cursor-pointer" onClick={() => setSidebarOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${isActive ? "text-white shadow-md shadow-blue-500/30" : "text-gray-500 hover:text-gray-800 hover:bg-gray-50"}`}
                style={isActive ? { background: "linear-gradient(135deg, #3b82f6, #2563eb)" } : {}}
              >
                <Icon className={`w-[18px] h-[18px] ${isActive ? "text-white" : "text-gray-400 group-hover:text-gray-600"}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User Info */}
        <div className="px-3 py-4 border-t border-gray-100 shrink-0">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0" style={{ background: "linear-gradient(135deg, #3b82f6, #60a5fa)" }}>
              {getInitials(userName)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-800 truncate">{userName}</p>
              <div className="flex items-center gap-1 mt-0.5">
                {userRole === "admin" && <ShieldCheck className="w-3 h-3 text-blue-500" />}
                <span className={`text-xs px-1.5 py-0.5 rounded font-medium capitalize ${roleBadge[userRole] ?? "bg-gray-100 text-gray-600"}`}>
                  {userRole.replace("_", " ")}
                </span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6 shrink-0 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button className="lg:hidden text-gray-500 hover:text-gray-800 transition-colors cursor-pointer" onClick={() => setSidebarOpen(true)}>
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-sm font-semibold text-gray-800">SMK Negeri 2 Malang || Fahry</h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400 hidden sm:block">{userEmail}</span>
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold cursor-pointer hover:opacity-90 transition-opacity"
              style={{ background: "linear-gradient(135deg, #3b82f6, #60a5fa)" }}
              title={userName}
            >
              {getInitials(userName)}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
