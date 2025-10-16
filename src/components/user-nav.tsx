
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

// In a real app, this would come from an auth context
const MOCK_LOGGED_IN_USER_BASE = {
    name: 'Principal Davis',
    email: 'principal.davis@example.com',
    role: 'Administrator',
    avatar: 'https://picsum.photos/seed/a1/100/100'
};

export function UserNav() {
  const pathname = usePathname();
  const role = pathname.split('/')[1] || 'student';

  const [avatarUrl, setAvatarUrl] = useState(MOCK_LOGGED_IN_USER_BASE.avatar);

  useEffect(() => {
    const updateAvatar = () => {
      const savedAvatar = localStorage.getItem('adminAvatar');
      setAvatarUrl(savedAvatar || MOCK_LOGGED_IN_USER_BASE.avatar);
    };

    // Initial load
    updateAvatar();

    // Listen for changes from other tabs/windows or our manual dispatch
    window.addEventListener('storage', updateAvatar);

    // Cleanup
    return () => {
      window.removeEventListener('storage', updateAvatar);
    };
  }, []);

  // Determine the correct profile link based on the user's role
  const profileLink = `/${role}/profile`;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8">
            <AvatarImage src={avatarUrl} alt="User" data-ai-hint="person portrait" />
            <AvatarFallback>{MOCK_LOGGED_IN_USER_BASE.name.charAt(0)}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{MOCK_LOGGED_IN_USER_BASE.name}</p>
            <p className="text-xs leading-none text-muted-foreground">
              {MOCK_LOGGED_IN_USER_BASE.email}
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
