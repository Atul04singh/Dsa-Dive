
'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { BrainCircuit, ExternalLink } from 'lucide-react';
import { CardContent, CardHeader } from './ui/card';

interface AIExplanationProps {
  questionTitle: string;
}

export default function AIExplanation({ questionTitle }: AIExplanationProps) {
  return (
    <>
      <CardHeader>
        <div className="flex items-center gap-2 text-lg font-semibold">
            <BrainCircuit className="h-5 w-5" />
            <span>AI Workbench</span>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col sm:flex-row gap-4">
          <a href={`https://search.brave.com/ask?q=${encodeURIComponent(questionTitle)}`} target="_blank" rel="noopener noreferrer" className="flex-1">
            <Button variant="outline" className="w-full">
              <ExternalLink className="mr-2" />
              Ask Brave AI
            </Button>
          </a>
          <a href={`https://gemini.google.com/app?q=${encodeURIComponent(questionTitle)}`} target="_blank" rel="noopener noreferrer" className="flex-1">
            <Button variant="outline" className="w-full">
              <ExternalLink className="mr-2" />
              Ask Gemini
            </Button>
          </a>
          <a href={`https://chat.openai.com/?q=${encodeURIComponent(questionTitle)}`} target="_blank" rel="noopener noreferrer" className="flex-1">
            <Button variant="outline" className="w-full">
              <ExternalLink className="mr-2" />
              Ask ChatGPT
            </Button>
          </a>
      </CardContent>
    </>
  );
}
