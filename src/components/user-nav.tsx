
'use client';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { getMockData } from '@/lib/mock-data';
import type { Student, Teacher, Admin } from '@/lib/types';

export function UserNav() {
  const pathname = usePathname();
  const [currentUser, setCurrentUser] = useState<{name: string, email: string, avatar: string} | null>(null);

  useEffect(() => {
    const updateUser = () => {
      const loggedInUserStr = localStorage.getItem('loggedInUser');
      const data = getMockData();
      
      let user: Student | Teacher | Admin | undefined;

      if (loggedInUserStr) {
        const { role, id } = JSON.parse(loggedInUserStr);
        if (role === 'admin') {
          user = data.admins.find(u => u.id === id);
        } else if (role === 'teacher') {
          user = data.teachers.find(u => u.id === id);
        } else if (role === 'student') {
          user = data.students.find(u => u.id === id);
        }
      }

      // Fallback to default if no specific user is found
      if (!user) {
        const currentRole = pathname.split('/')[1] || 'student';
        if (currentRole === 'admin') user = data.admins[0];
        else if (currentRole === 'teacher') user = data.teachers[0];
        else user = data.students[0];
      }
      
      if (user) {
        setCurrentUser({ name: user.name, email: user.email, avatar: user.avatar });
      }
    };

    updateUser();
    window.addEventListener('storage', updateUser);
    return () => {
      window.removeEventListener('storage', updateUser);
    };
  }, [pathname]);

  if (!currentUser) {
    return null; // Or a loading skeleton
  }
  
  const role = pathname.split('/')[1] || 'student';
  const profileLink = `/${role}/profile`;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8">
            <AvatarImage src={currentUser.avatar} alt="User" data-ai-hint="person portrait" />
            <AvatarFallback>{currentUser.name.charAt(0)}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{currentUser.name}</p>
            <p className="text-xs leading-none text-muted-foreground">
              {currentUser.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href={profileLink}>Profile</Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/">Log out</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
