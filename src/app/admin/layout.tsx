import { SidebarProvider, SidebarTrigger, SidebarInset } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/dashboard/app-sidebar';
import { getSession } from '@/lib/auth';
import { UserNav } from '@/components/dashboard/user-nav';
import { Separator } from '@/components/ui/separator';
import { redirect } from 'next/navigation';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  // Ensure user is authenticated and has ADMIN role
  if (!session || session.role !== 'ADMIN') {
    redirect('/');
  }

  return (
    <SidebarProvider>
      <AppSidebar user={session} />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4 bg-background/50 backdrop-blur sticky top-0 z-10">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <div className="flex-1">
            <h1 className="text-sm font-medium font-headline text-muted-foreground uppercase tracking-wider">
              Smart Fleet Management System
            </h1>
          </div>
          <UserNav user={session} />
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 lg:p-6 bg-background/30">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
