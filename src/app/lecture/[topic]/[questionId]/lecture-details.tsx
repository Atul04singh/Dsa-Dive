
'use client';

import { type Question } from '@/contexts/dsa-context';
import YouTubeCarousel from '@/components/YouTubeCarousel';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import AIExplanation from '@/components/AIExplanation';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

interface LectureDetailsProps {
    question: Question;
    topicName: string;
}

export default function LectureDetails({ question, topicName }: LectureDetailsProps) {
  
  if (!question) {
    return <div>Question not found.</div>;
  }

  return (
    <div className="animate-fade-in-up space-y-6">
       <Link href={`/topics/${topicName}/${question.id}`} className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-2">
        <ArrowLeft className="h-4 w-4" />
        Back to Question
      </Link>
      <h1 className="text-3xl font-bold">{question.title}</h1>
      <Card className="border-border/60 overflow-hidden">
        <YouTubeCarousel searchQuery={`LeetCode ${question.title} ${topicName}`} />
        <Separator />
        <AIExplanation questionTitle={`${question.title} LeetCode Solution`} />
      </Card>
    </div>
  );
}
