
'use client';

import { useMemo } from 'react';
import { useDsa, type Question } from '@/contexts/dsa-context';
import { useSolvedQuestions } from '@/hooks/use-solved-questions';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { ExternalLink, ArrowLeft, Youtube, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';


const difficultyColors: { [key in Question['difficulty']]: string } = {
  Easy: 'bg-green-400/10 text-green-400 border-green-400/20',
  Medium: 'bg-yellow-400/10 text-yellow-400 border-yellow-400/20',
  Hard: 'bg-red-400/10 text-red-400 border-red-400/20',
};

interface QuestionDetailsProps {
    question: Question;
    topicName: string;
}

export default function QuestionDetails({ question, topicName }: QuestionDetailsProps) {

  const { solvedQuestions, toggleSolved } = useSolvedQuestions();
  const isCompleted = useMemo(() => {
    return !!question?.id && solvedQuestions.has(question.id);
  }, [solvedQuestions, question]);


  const handleCompletionChange = (checked: boolean | 'indeterminate') => {
    if (question?.id && typeof checked === 'boolean') {
      toggleSolved(question.id);
    }
  };
  
  if (!question) {
    return (
      <div className="text-center text-muted-foreground p-8">
        Question not found.
      </div>
    );
  }
  
  return (
    <div className="animate-fade-in-up">
        <Link href={`/topics/${topicName}`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4">
            <ArrowLeft className="h-4 w-4" />
            Back to {topicName}
        </Link>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-6">{question.title}</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
                {question.details?.description && (
                    <Card className="border-border/60">
                    <CardHeader>
                        <CardTitle>Description</CardTitle>
                    </CardHeader>
                    <CardContent className="prose prose-invert max-w-none text-muted-foreground leading-relaxed">
                        <p>{question.details.description}</p>
                    </CardContent>
                    </Card>
                )}

                {question.details?.examples && question.details.examples.length > 0 && (
                    <Card className="border-border/60">
                    <CardHeader>
                        <CardTitle>Examples</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {question.details.examples.map((example: any, index: number) => (
                        <div key={index}>
                            <h3 className="font-semibold text-lg mb-2">Example {index + 1}</h3>
                            <div className="bg-muted/50 rounded-md p-4 font-mono text-sm">
                            <p><span className="font-semibold">Input:</span> {example.input}</p>
                            <p><span className="font-semibold">Output:</span> {example.output}</p>
                            {example.explanation && <p className="mt-2 text-muted-foreground/80"><span className="font-semibold">Explanation:</span> {example.explanation}</p>}
                            </div>
                            {index < (question.details.examples.length - 1) && <Separator className="mt-6" />}
                        </div>
                        ))}
                    </CardContent>
                    </Card>
                )}
            </div>
            
            <div className="lg:col-span-1">
                 <div className="sticky top-20 space-y-6">
                    <Card className="border-border/60">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="text-xl">Status</CardTitle>
                            <Badge variant="outline" className={cn('font-semibold text-base', difficultyColors[question.difficulty])}>
                                {question.difficulty}
                            </Badge>
                        </CardHeader>
                        <CardContent>
                             <div 
                                className={cn(
                                    "flex items-center space-x-3 rounded-md p-3 transition-colors cursor-pointer",
                                    isCompleted ? "bg-green-500/10" : "bg-muted/30"
                                )}
                                onClick={() => handleCompletionChange(!isCompleted)}
                            >
                                <Checkbox
                                    id="completed"
                                    checked={isCompleted}
                                    onCheckedChange={handleCompletionChange}
                                    className="h-5 w-5"
                                />
                                <Label htmlFor="completed" className="text-base font-medium cursor-pointer">
                                    {isCompleted ? 'Completed' : 'Mark as Completed'}
                                </Label>
                                {isCompleted && <CheckCircle2 className="h-5 w-5 text-green-500 ml-auto" />}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-border/60">
                        <CardHeader>
                            <CardTitle className="text-xl">Actions</CardTitle>
                        </CardHeader>
                         <CardContent className="flex flex-col gap-3">
                            <a href={question.url} target="_blank" rel="noopener noreferrer" className="w-full">
                                <Button className="w-full">
                                    <ExternalLink className="mr-2 h-4 w-4" />
                                    Solve on LeetCode
                                </Button>
                            </a>
                             <Link href={`/lecture/${topicName}/${question.id}`} className="w-full">
                               <Button variant="secondary" className="w-full">
                                 <Youtube className="mr-2 h-4 w-4" />
                                 Watch Explanations
                               </Button>
                            </Link>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="animate-pulse">
        <Skeleton className="h-6 w-48 mb-4" />
        <Skeleton className="h-10 w-3/4 mb-8" />
      
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
                <Card>
                    <CardHeader><Skeleton className="h-7 w-40" /></CardHeader>
                    <CardContent><Skeleton className="h-24 w-full" /></CardContent>
                </Card>
                <Card>
                    <CardHeader><Skeleton className="h-7 w-40" /></CardHeader>
                    <CardContent className="space-y-4">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                    </CardContent>
                </Card>
            </div>
            <div className="lg:col-span-1 space-y-6">
                <Card>
                    <CardHeader><Skeleton className="h-7 w-24" /></CardHeader>
                    <CardContent><Skeleton className="h-10 w-full" /></CardContent>
                </Card>
                 <Card>
                    <CardHeader><Skeleton className="h-7 w-24" /></CardHeader>
                    <CardContent className="space-y-3">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </CardContent>
                </Card>
            </div>
        </div>
    </div>
  );
}
