import { SidebarProvider, SidebarTrigger, SidebarInset } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/dashboard/app-sidebar';
import { getSession } from '@/lib/auth';
import { UserNav } from '@/components/dashboard/user-nav';
import { Separator } from '@/components/ui/separator';
import { mockUsers } from '@/lib/mock-db';

export default async function DriverLayout({ children }: { children: React.ReactNode }) {
  // Providing a static driver session for this layout
  const driverUser = mockUsers.find(u => u.role === 'DRIVER');
  const session = {
    id: driverUser!.id,
    email: driverUser!.email,
    role: 'DRIVER' as const,
    name: driverUser!.name,
    companyId: driverUser!.companyId,
  };

  return (
    <SidebarProvider>
      <AppSidebar user={session} />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4 bg-background/50 backdrop-blur sticky top-0 z-10">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <div className="flex-1">
            <h1 className="text-sm font-medium font-headline text-muted-foreground uppercase tracking-wider">
              FleetFlow Driver Portal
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
