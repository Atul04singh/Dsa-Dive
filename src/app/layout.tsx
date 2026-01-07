'use client';

import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { getTopics } from './actions/get-topics';
import DsaApp from '@/components/dsa-app';
import { DsaContext, type Topic } from '@/contexts/dsa-context';
import { usePathname, useRouter } from 'next/navigation';
import { useSolvedQuestions, getActiveGuest, clearActiveGuest } from '@/hooks/use-solved-questions';
import { useEffect, useMemo, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

const topicOrder = [
  "Array", "Dynamic Programming", "Strings", "Maths", "Greedy", "DFS", "Tree",
  "Hash Table", "Binary Search", "BFS", "Two Pointer", "Stack", "Graph",
  "Linked List", "Heap", "Sliding Window", "Bit Manipulation", "Misc"
];

const publicPaths = ['/login'];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  
  const [initialTopics, setInitialTopics] = useState<string[]>([]);
  useEffect(() => {
    getTopics().then(setInitialTopics);
  }, []);

  return (
    <html lang="en" className="dark">
      <head>
        <title>DSA Dive</title>
        <meta name="description" content="Browse LeetCode questions categorized by Data Structures and Algorithms topics." />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <AuthAndDsaWrapper initialTopics={initialTopics}>
          {children}
        </AuthAndDsaWrapper>
        <Toaster />
      </body>
    </html>
  );
}

function AuthAndDsaWrapper({ children, initialTopics }: { children: React.ReactNode, initialTopics: string[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  
  const [topics, setTopics] = useState<string[]>(initialTopics);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    setTopics(initialTopics);
  }, [initialTopics]);
  
  const activeGuest = useMemo(() => getActiveGuest(), [pathname]);

  const { solvedQuestions } = useSolvedQuestions();
  
  const isLoginPage = pathname === '/login';

  useEffect(() => {
    // This effect now simply checks for an active guest.
    // If there's no guest and we're not on the login page, redirect.
    const guest = getActiveGuest();
    if (!guest && !publicPaths.includes(pathname)) {
      router.push('/login');
    }
    setIsLoading(false);
  }, [pathname, router]);

  const sortedTopics = useMemo(() => {
    return [...new Set(topics)].sort((a, b) => {
      const indexA = topicOrder.indexOf(a);
      const indexB = topicOrder.indexOf(b);
      if (indexA !== -1 && indexB !== -1) return indexA - indexB;
      if (indexA !== -1) return -1;
      if (indexB !== -1) return 1;
      return a.localeCompare(b);
    });
  }, [topics]);

  const refreshTopics = async () => {
    try {
      const freshTopicsFromServer = await getTopics();
      setTopics(freshTopicsFromServer);
      toast({
        title: "Topics Refreshed",
        description: "The list of topics has been updated.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Refresh Failed",
        description: "Could not refresh the topic list from the server.",
      });
    }
  };

  const dsaContextValue = useMemo(() => ({
    topics: sortedTopics.map(name => ({ name, questions: [] })),
    setTopics: (newTopicsOrFn: React.SetStateAction<Topic[]>) => {
        if (typeof newTopicsOrFn === 'function') {
            setTopics(prev => {
                const result = newTopicsOrFn(prev.map(name => ({name, questions: []})));
                return result.map(t => t.name);
            });
        } else {
            setTopics(newTopicsOrFn.map(t => t.name));
        }
    },
    refreshTopics,
    solvedQuestions,
    isGuest: !!activeGuest,
    activeGuest
  }), [sortedTopics, refreshTopics, solvedQuestions, activeGuest]);

  if (isLoading && !isLoginPage) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (isLoginPage) {
    return (
        <DsaContext.Provider value={dsaContextValue}>
            {children}
        </DsaContext.Provider>
    )
  }

  // If not on login page and no active guest, show loading until redirect happens
  if (!activeGuest) {
     return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }
  
  return (
    <DsaContext.Provider value={dsaContextValue}>
      <DsaApp initialTopics={topics}>
        {children}
      </DsaApp>
    </DsaContext.Provider>
  );
}
