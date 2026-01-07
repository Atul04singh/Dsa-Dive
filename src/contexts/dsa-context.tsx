'use client';
import { createContext, useContext, type Dispatch, type SetStateAction } from 'react';
import type { GuestProfile } from '@/hooks/use-solved-questions';

export type Question = {
  id: string;
  title: string;
  url: string;
  link?: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  topic: string;
  details?: {
    description: string | null;
    examples: any | null;
    constraints: any | null;
    additionalInfo: any | null;
    fetchedAt: any | null;
  }
}

export type Topic = {
  name: string;
  questions: Question[];
};

interface DsaContextType {
  topics: Topic[];
  setTopics: Dispatch<SetStateAction<Topic[]>>;
  refreshTopics: () => Promise<void>;
  solvedQuestions: Set<string>;
  isGuest: boolean;
  activeGuest: GuestProfile | null;
}

export const DsaContext = createContext<DsaContextType | null>(null);

export function useDsa() {
  const context = useContext(DsaContext);
  if (!context) {
    throw new Error('useDsa must be used within a DsaProvider');
  }
  return context;
}
