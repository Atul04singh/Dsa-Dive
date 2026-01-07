
'use client';

import React, { type FC, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import AppHeader from './app-header';
import Link from 'next/link';
import { FolderKanban, Code } from 'lucide-react';

interface DsaAppProps {
  initialTopics: string[];
  children: ReactNode;
}

const topicOrder = [
  "Array", "Dynamic Programming", "Strings", "Maths", "Greedy", "DFS", "Tree",
  "Hash Table", "Binary Search", "BFS", "Two Pointer", "Stack", "Graph",
  "Linked List", "Heap", "Sliding Window", "Bit Manipulation", "Misc"
];

const DsaApp: FC<DsaAppProps> = ({ initialTopics, children }) => {
  const pathname = usePathname();

  const sortedTopics = [...new Set(initialTopics)].sort((a, b) => {
    const indexA = topicOrder.indexOf(a);
    const indexB = topicOrder.indexOf(b);
    if (indexA !== -1 && indexB !== -1) return indexA - indexB;
    if (indexA !== -1) return -1;
    if (indexB !== -1) return 1;
    return a.localeCompare(b);
  });

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <Link href="/" className="flex items-center gap-2 p-2 group" aria-label="DSA Dive Home">
            <Code className="text-primary size-7 transition-transform group-hover:scale-110" />
            <h1 className="text-xl font-bold tracking-tight">DSA Dive</h1>
          </Link>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel className="flex items-center gap-2">
              <FolderKanban className="size-4" />
              Topics
            </SidebarGroupLabel>
            <SidebarMenu>
              {sortedTopics.map(topicName => (
                <SidebarMenuItem key={topicName}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={decodeURIComponent(pathname) === `/topics/${topicName}`}
                    tooltip={topicName}
                  >
                    <Link href={`/topics/${topicName}`}>
                      {topicName}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <div className="flex-1">
        <AppHeader />
        <main className="p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
};

export default DsaApp;
