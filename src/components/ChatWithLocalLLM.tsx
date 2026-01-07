
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useChat } from 'ai/react';
import { getOllamaModels, type OllamaModel } from '@/app/actions/get-ollama-models';
import { streamOllamaChat } from '@/app/actions/stream-ollama-chat';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Bot, User, CornerDownLeft, Loader2, AlertTriangle, MessageSquare, Power } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Question } from '@/contexts/dsa-context';

interface ChatWithLocalLLMProps {
  question: Question | null;
}

export default function ChatWithLocalLLM({ question }: ChatWithLocalLLMProps) {
  const [ollamaModels, setOllamaModels] = useState<OllamaModel[]>([]);
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  const { messages, input, handleInputChange, handleSubmit, isLoading, setMessages } = useChat({
    // The `body` is ignored by the streamOllamaChat action, but the hook requires it.
    async onFinish(message) {
      // The onFinish handler is called when the stream is finished.
    },
    // The `create` function is a factory that returns a readable stream.
    // We are using a server action to call the Ollama API and return a stream.
    create: async ({ messages, streamMode }) => {
      if (!selectedModel) {
        throw new Error("No model selected");
      }
      return streamOllamaChat(selectedModel, messages);
    },
  });

  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    // When the component mounts, seed the conversation with a system prompt.
    if (question) {
        setMessages([{
            id: '0',
            role: 'system',
            content: `You are an expert programming assistant specializing in Data Structures and Algorithms. The user is currently working on the LeetCode problem: "${question.title}". Problem description: ${question.details?.description || 'Not available.'}`
        }]);
    }
  }, [question, setMessages]);

  const handleConnect = async () => {
    setIsConnecting(true);
    setConnectionError(null);
    try {
      const result = await getOllamaModels();
      if (result.error) {
        throw new Error(result.error);
      }
      setOllamaModels(result.models || []);
      if (result.models && result.models.length > 0) {
        setIsConnected(true);
      } else {
        setConnectionError("No models found in Ollama. Please pull a model first, e.g., `ollama pull llama3`");
      }
    } catch (err: any) {
      setConnectionError(err.message || 'An unknown error occurred.');
      setIsConnected(false);
    } finally {
      setIsConnecting(false);
    }
  };
  
  const customHandleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedModel) return;
    handleSubmit(e);
  };

  const renderConnectionView = () => (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center">
      <Power className="h-12 w-12 text-muted-foreground mb-4" />
      <h3 className="text-lg font-semibold mb-2">Chat with Local LLM</h3>
      <p className="text-muted-foreground mb-4 text-sm max-w-sm">Connect to your local Ollama instance to chat with your own models, right here.</p>
      <Button onClick={handleConnect} disabled={isConnecting}>
        {isConnecting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Power className="mr-2 h-4 w-4" />}
        {isConnecting ? 'Connecting...' : 'Connect to Local AI'}
      </Button>
      {connectionError && (
        <Alert variant="destructive" className="mt-4 text-left">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Connection Failed</AlertTitle>
          <AlertDescription>{connectionError}</AlertDescription>
        </Alert>
      )}
    </div>
  );
  
  const renderChatView = () => (
     <div className="flex flex-col h-full">
        <div className="flex items-center gap-4 p-4 border-b">
           <MessageSquare className="h-5 w-5 text-muted-foreground" />
           <Select onValueChange={setSelectedModel} defaultValue={selectedModel || undefined}>
            <SelectTrigger className="flex-1">
                <SelectValue placeholder="Select a model..." />
            </SelectTrigger>
            <SelectContent>
                {ollamaModels.map(model => (
                <SelectItem key={model.name} value={model.name}>
                    {model.name}
                </SelectItem>
                ))}
            </SelectContent>
            </Select>
        </div>
        
        {selectedModel ? (
            <>
                <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
                    <div className="space-y-6">
                    {messages.filter(m => m.role !== 'system').map(m => (
                        <div key={m.id} className={cn('flex items-start gap-3', m.role === 'user' ? 'justify-end' : 'justify-start')}>
                          {m.role === 'assistant' && <div className="bg-primary/10 p-2 rounded-full"><Bot className="h-5 w-5 text-primary" /></div>}
                          <div className={cn(
                              "max-w-[80%] rounded-lg p-3 text-sm", 
                              m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'
                          )}>
                              {m.content}
                          </div>
                          {m.role === 'user' && <div className="bg-muted p-2 rounded-full"><User className="h-5 w-5 text-muted-foreground" /></div>}
                        </div>
                    ))}
                    {isLoading && messages[messages.length-1]?.role === 'user' && (
                        <div className="flex items-start gap-3">
                           <div className="bg-primary/10 p-2 rounded-full"><Bot className="h-5 w-5 text-primary" /></div>
                            <div className="bg-muted rounded-lg p-3 flex items-center">
                                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                            </div>
                        </div>
                    )}
                    </div>
                </ScrollArea>
                <div className="p-4 border-t">
                <form onSubmit={customHandleSubmit} className="relative">
                    <Input 
                      value={input}
                      onChange={handleInputChange}
                      placeholder="Ask a follow-up question..." 
                      className="pr-12"
                      disabled={isLoading}
                    />
                    <Button type="submit" size="icon" className="absolute right-1.5 top-1/2 -translate-y-1/2 h-7 w-7" disabled={isLoading || !input}>
                        <CornerDownLeft className="h-4 w-4" />
                    </Button>
                </form>
                </div>
            </>
        ) : (
            <div className="flex flex-col items-center justify-center flex-1 p-8 text-center">
                <p className="text-muted-foreground">Please select a model to begin chatting.</p>
            </div>
        )}
     </div>
  );

  return (
    <Card className="border-border/60 mt-6 min-h-[60vh] flex flex-col">
       {isConnected ? renderChatView() : renderConnectionView()}
    </Card>
  );
}
