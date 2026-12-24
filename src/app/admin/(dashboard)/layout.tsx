import { Suspense } from 'react';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminLoadingProvider } from '@/components/admin/AdminLoadingProvider';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminLoadingProvider>
      <div className="min-h-screen bg-[#faf8ff] font-adm-sans text-adm-text [color-scheme:light]">
        <Suspense fallback={<div className="h-14 bg-adm-navy lg:fixed lg:inset-y-0 lg:left-0 lg:h-auto lg:w-64" />}>
          <AdminSidebar />
        </Suspense>
        <div className="lg:pl-64 min-h-screen flex flex-col">
          <main className="flex-1 min-w-0 p-4 sm:p-6 xl:p-8 [overflow-wrap:anywhere]">
            {children}
          </main>
        </div>
      </div>
    </AdminLoadingProvider>
  );
}
