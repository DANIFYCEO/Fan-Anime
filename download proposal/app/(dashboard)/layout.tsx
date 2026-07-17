"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { DownloadProgressOverlay } from "@/components/anime/download-progress";
import { useUIStore } from "@/store/ui-store";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { sidebarOpen } = useUIStore();

  return (
    <div className="relative min-h-screen bg-surface-950">
      <Sidebar />
      <MobileNav />
      <div className={`transition-all duration-300 ${sidebarOpen ? "lg:ml-64" : "lg:ml-0"} pb-20 lg:pb-0`}>
        <Topbar />
        <main className="p-4 lg:p-6 max-w-7xl mx-auto">
          {children}
        </main>
      </div>
      <DownloadProgressOverlay />
    </div>
  );
}
