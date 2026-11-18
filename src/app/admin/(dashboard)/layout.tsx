import { Suspense } from 'react';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminLoadingProvider } from '@/components/admin/AdminLoadingProvider';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminLoadingProvider>
      <div className="min-h-screen bg-[#faf8ff] font-adm-sans">
        <Suspense fallback={<aside className="w-64 bg-adm-navy fixed inset-y-0 left-0 z-50" />}>
          <AdminSidebar />
        </Suspense>
        <div className="pl-64 min-h-screen flex flex-col">
          <main className="flex-1 min-w-0 p-6 md:p-8">
            {children}
          </main>
        </div>
      </div>
    </AdminLoadingProvider>
  );
}
