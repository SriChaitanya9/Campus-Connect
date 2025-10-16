
'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarTrigger,
  SidebarFooter,
  useSidebar,
} from '@/components/ui/sidebar';
import { Button } from './ui/button';
import { UserNav } from './user-nav';
import { Bot } from 'lucide-react';

interface NavLink {
  href: string;
  label: string;
  icon: LucideIcon;
}

interface DashboardLayoutProps {
  navLinks: NavLink[];
  children: React.ReactNode;
}

function DashboardNav({ navLinks }: { navLinks: NavLink[] }) {
    const pathname = usePathname();
    const { setOpenMobile, isMobile } = useSidebar();

    const handleLinkClick = () => {
        if (isMobile) {
            setOpenMobile(false);
        }
    };

    return (
        <SidebarMenu>
            {navLinks.map((link) => (
                <SidebarMenuItem key={link.href}>
                    <SidebarMenuButton
                        asChild
                        isActive={pathname.startsWith(link.href)}
                        tooltip={{ children: link.label }}
                        onClick={handleLinkClick}
                    >
                        <Link href={link.href}>
                            <link.icon />
                            <span>{link.label}</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            ))}
        </SidebarMenu>
    );
}

export function DashboardLayout({ navLinks, children }: DashboardLayoutProps) {
  const pathname = usePathname();
  const role = pathname.split('/')[1];
  const homePath = `/${role}/dashboard`;

  return (
    <SidebarProvider defaultOpen={false}>
      <Sidebar collapsible="offcanvas" className="print:hidden" data-sidebar="sidebar">
        <SidebarHeader>
          <Link href={homePath}>
            <Button variant="ghost" className="h-auto justify-start p-2 text-base font-bold font-headline w-full">
              <Bot className="mr-2 h-6 w-6" />
              <span>CampusConnect</span>
            </Button>
          </Link>
        </SidebarHeader>
        <SidebarContent>
            <DashboardNav navLinks={navLinks} />
        </SidebarContent>
        <SidebarFooter>
          {/* Can add footer items here */}
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6 sm:pb-4 print:hidden">
          <SidebarTrigger />
          <div className="ml-auto flex items-center gap-2">
            <UserNav />
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4 sm:px-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
