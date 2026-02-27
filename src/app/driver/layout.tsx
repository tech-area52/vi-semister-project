import { SidebarProvider, SidebarTrigger, SidebarInset } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/dashboard/app-sidebar';
import { UserNav } from '@/components/dashboard/user-nav';
import { Separator } from '@/components/ui/separator';
import { db } from '@/lib/mock-db';

export default async function DriverLayout({ children }: { children: React.ReactNode }) {
  // Providing the first driver session from the live database
  const users = db.users.getAll();
  const driverUser = users.find(u => u.role === 'DRIVER');
  
  const session = driverUser ? {
    id: driverUser.id,
    email: driverUser.email,
    role: 'DRIVER' as const,
    name: driverUser.name,
    companyId: driverUser.companyId,
  } : null;

  if (!session) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-muted-foreground">No driver account found. Please create one in the Admin Portal.</p>
      </div>
    );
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
