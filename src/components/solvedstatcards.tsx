'use client';

import { Card } from '@/components/ui/card';
import SolvedQuestionsDialog from '@/components/SolvedQuestionsDialog';
import { type Question } from '@/app/actions/get-questions';
import { useDsa } from '@/contexts/dsa-context';

interface SolvedStatCardsProps {
    allQuestions: Question[];
}

export default function SolvedStatCards({ allQuestions }: SolvedStatCardsProps) {
    
    return (
        <div className="grid gap-4 md:grid-cols-2">
            <SolvedQuestionsDialog allQuestions={allQuestions}>
                <Card className="border-border/60 cursor-pointer hover:bg-muted/50 transition-colors" />
            </SolvedQuestionsDialog>
            <SolvedQuestionsDialog allQuestions={allQuestions} byDifficulty>
                <Card className="border-border/60 cursor-pointer hover:bg-muted/50 transition-colors" />
            </SolvedQuestionsDialog>
        </div>
    );
}
