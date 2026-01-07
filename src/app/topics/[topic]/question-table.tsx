'use client';

import { useMemo } from 'react';
import { type Question } from '@/contexts/dsa-context';
import { useSolvedQuestions } from '@/hooks/use-solved-questions';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ExternalLink, CheckCircle2 } from "lucide-react";
import { cn } from '@/lib/utils';
import Link from 'next/link';

interface QuestionTableProps {
  questions: Question[];
  topicName: string;
}

const difficultyColors: { [key in Question['difficulty']]: string } = {
  Easy: 'bg-green-400/10 text-green-400 border-green-400/20',
  Medium: 'bg-yellow-400/10 text-yellow-400 border-yellow-400/20',
  Hard: 'bg-red-400/10 text-red-400 border-red-400/20',
};

export default function QuestionTable({ questions, topicName }: QuestionTableProps) {
  const { solvedQuestions } = useSolvedQuestions();

  const sortedQuestions = useMemo(() => {
    const difficultyOrder = { Easy: 1, Medium: 2, Hard: 3 };
    return [...questions].sort((a, b) => difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty]);
  }, [questions]);

  return (
    <Card className="border-border/60 mb-8">
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12 pl-6">Status</TableHead>
                <TableHead className="w-[55%]">Title</TableHead>
                <TableHead>Difficulty</TableHead>
                <TableHead className="text-right pr-6">Link</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedQuestions.map((question, index) => {
                const isCompleted = question.id ? solvedQuestions.has(question.id) : false;
                if (!question.id) return null;

                return (
                <TableRow 
                  key={question.id || index} 
                  className={cn(
                    "transition-colors",
                    isCompleted && "bg-green-500/10 hover:bg-green-500/20"
                  )}
                >
                    <TableCell className="pl-6">
                        <Link href={`/topics/${topicName}/${question.id}`} className="block w-full h-full">
                            {isCompleted ? <CheckCircle2 className="h-5 w-5 text-green-500" /> : <div className="h-5 w-5 rounded-full border-2 border-muted-foreground/50" />}
                        </Link>
                    </TableCell>
                    <TableCell className="font-medium">
                        <Link href={`/topics/${topicName}/${question.id}`} className="block w-full h-full hover:underline">
                            {question.title}
                        </Link>
                    </TableCell>
                    <TableCell>
                        <Link href={`/topics/${topicName}/${question.id}`} className="block w-full h-full">
                            <Badge variant="outline" className={cn('font-semibold', difficultyColors[question.difficulty])}>
                            {question.difficulty}
                            </Badge>
                        </Link>
                    </TableCell>
                  <TableCell className="text-right pr-6">
                    <a 
                       href={question.url} 
                       target="_blank" 
                       rel="noopener noreferrer" 
                       className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors group"
                       onClick={(e) => e.stopPropagation()}
                    >
                      <span className="hidden sm:inline group-hover:underline">View</span>
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </TableCell>
                </TableRow>
              )})}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
