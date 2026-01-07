
'use client';

import React, { useState, useEffect, useMemo, type ReactNode } from 'react';
import { type Question } from '@/app/actions/get-questions';
import { useSolvedQuestions } from '@/hooks/use-solved-questions';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { BookCheck, FileCode2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SolvedQuestion extends Question {
  solvedAt: number;
}

interface SolvedQuestionsDialogProps {
  allQuestions: Question[];
  children: ReactNode;
  byDifficulty?: boolean;
}

const difficultyColors: { [key in Question['difficulty']]: string } = {
    Easy: 'bg-green-400/10 text-green-400 border-green-400/20',
    Medium: 'bg-yellow-400/10 text-yellow-400 border-yellow-400/20',
    Hard: 'bg-red-400/10 text-red-400 border-red-400/20',
};

const getQuestionSlug = (question: Question) => {
    return question.id || question.title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
}

export default function SolvedQuestionsDialog({ allQuestions, children, byDifficulty }: SolvedQuestionsDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { solvedQuestionsData, solvedQuestions } = useSolvedQuestions();

  const solvedQuestionsList = useMemo(() => {
    const questionMap = new Map(allQuestions.map(q => [q.id, q]));
    const solved: SolvedQuestion[] = [];
    
    for (const [questionId, timestamp] of solvedQuestionsData.entries()) {
      const question = questionMap.get(questionId);
      if (question && timestamp) {
        solved.push({
          ...question,
          solvedAt: timestamp,
        });
      }
    }
    
    solved.sort((a, b) => b.solvedAt - a.solvedAt);
    return solved;
  }, [solvedQuestionsData, allQuestions]);


  const difficultyCounts = useMemo(() => {
    const counts = { Easy: 0, Medium: 0, Hard: 0 };
     solvedQuestionsList.forEach(q => {
        counts[q.difficulty]++;
     });
    return counts;
  }, [solvedQuestionsList]);

  const TriggerCard = byDifficulty ? (
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">Solved By Difficulty</CardTitle>
      <FileCode2 className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
  ) : (
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">Total Solved</CardTitle>
      <BookCheck className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
  );

  const TriggerContent = byDifficulty ? (
    <CardContent className="flex items-center justify-around gap-2 pt-1.5">
        <div className="text-center">
            <p className="text-2xl font-bold">{difficultyCounts.Easy}</p>
            <Badge variant="outline" className="text-xs font-semibold bg-green-400/10 text-green-400 border-green-400/20">Easy</Badge>
        </div>
        <div className="text-center">
            <p className="text-2xl font-bold">{difficultyCounts.Medium}</p>
            <Badge variant="outline" className="text-xs font-semibold bg-yellow-400/10 text-yellow-400 border-yellow-400/20">Medium</Badge>
        </div>
        <div className="text-center">
            <p className="text-2xl font-bold">{difficultyCounts.Hard}</p>
            <Badge variant="outline" className="text-xs font-semibold bg-red-400/10 text-red-400 border-red-400/20">Hard</Badge>
        </div>
    </CardContent>
  ) : (
      <CardContent>
          <div className="text-2xl font-bold">{solvedQuestions.size}</div>
          <p className="text-xs text-muted-foreground">Click to view solved</p>
      </CardContent>
  );
  
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <div className="contents" onClick={() => setIsOpen(true)}>
            {React.cloneElement(children as React.ReactElement, {
                children: (
                    <>
                        {TriggerCard}
                        {TriggerContent}
                    </>
                ),
            })}
        </div>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle>Completed Questions ({solvedQuestions.size})</DialogTitle>
        </DialogHeader>
        <ScrollArea className="h-[60vh] pr-4">
          {solvedQuestionsList.length > 0 ? (
            <div className="space-y-4">
              {solvedQuestionsList.map((q) => (
                <Link
                  key={q.id}
                  href={`/topics/${q.topic}/${getQuestionSlug(q)}`}
                  onClick={() => setIsOpen(false)}
                  className="block p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <h4 className="font-semibold">{q.title}</h4>
                    <div className="flex gap-2 shrink-0">
                      {q.topic && <Badge variant="secondary">{q.topic}</Badge>}
                      <Badge variant="outline" className={cn('font-semibold', difficultyColors[q.difficulty])}>
                          {q.difficulty}
                      </Badge>
                    </div>
                  </div>
                   {q.solvedAt && !isNaN(q.solvedAt) && (
                     <p className="text-sm text-muted-foreground mt-1">
                       Solved {formatDistanceToNow(new Date(q.solvedAt), { addSuffix: true })}
                     </p>
                   )}
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex h-[50vh] items-center justify-center">
              <p className="text-muted-foreground">No questions solved yet. Keep going!</p>
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
