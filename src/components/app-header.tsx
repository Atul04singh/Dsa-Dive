'use client';

import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LayoutDashboard, LogOut, User as UserIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { SidebarTrigger } from './ui/sidebar';
import { useDsa } from '@/contexts/dsa-context';
import { clearActiveGuest } from '@/hooks/use-solved-questions';

export default function AppHeader() {
  const { isGuest, activeGuest } = useDsa();
  const router = useRouter();


  const handleSignOut = () => {
    clearActiveGuest();
    router.push('/login');
  };

  const displayName = activeGuest?.name;
  const displayChar = activeGuest?.name?.charAt(0) || 'G';

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-6">
       <div className="flex items-center gap-2 md:hidden">
         <SidebarTrigger />
         <Link href="/" className="flex items-center gap-2 group" aria-label="DSA Dive Home">
            <h1 className="text-lg font-bold">DSA Dive</h1>
         </Link>
       </div>

      <div className="flex w-full items-center justify-end gap-4">
        {isGuest ? (
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium hidden sm:inline">{displayName}</span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="icon" className="rounded-full">
                  <Avatar>
                    <AvatarFallback>
                      {displayChar}
                    </AvatarFallback>
                  </Avatar>
                  <span className="sr-only">Toggle user menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Guest Session</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="cursor-pointer p-0">
                  <Link href="/" className="flex items-center w-full px-2 py-1.5">
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    <span>Dashboard</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer text-red-500 focus:text-red-500 focus:bg-red-500/10">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Exit Session</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : (
           <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
        )}
      </div>
    </header>
  );
}
