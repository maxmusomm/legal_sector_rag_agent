'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { CornerDownLeft, Loader2, FileText, Bot, User } from 'lucide-react';

import { askQuestionAction } from '@/lib/actions';
import { type Message } from '@/lib/definitions';

import { Banner } from '@/components/banner';
import { DocumentList } from '@/components/document-list';
import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

export default function ChatPage() {
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [followUps, setFollowUps] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTo({
            top: scrollAreaRef.current.scrollHeight,
            behavior: 'smooth',
        });
    }
  }, [messages]);

  const handleFormSubmit = async (formData: FormData) => {
    const question = formData.get('question') as string;
    if (!question.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: question,
    };
    setMessages((prev) => [...prev, userMessage]);
    setFollowUps([]);
    formRef.current?.reset();
    
    startTransition(async () => {
      const result = await askQuestionAction(null, formData);
      if (result.status === 'success') {
        const assistantMessage: Message = {
          id: `${Date.now()}-ai`,
          role: 'assistant',
          content: result.answer as string,
          sources: result.sources as string[],
        };
        setMessages((prev) => [...prev, assistantMessage]);
        setFollowUps(result.followUpQuestions as string[]);
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: result.message,
        });
        setMessages((prev) => prev.slice(0, -1)); // Remove optimistic user message
      }
    });
  }

  const handleFollowUpClick = (question: string) => {
    if (formRef.current && !isPending) {
        const input = formRef.current.querySelector('input[name="question"]');
        const submitButton = formRef.current.querySelector('button[type="submit"]');

        if (input && submitButton) {
            (input as HTMLInputElement).value = question;
            const formData = new FormData(formRef.current);
            handleFormSubmit(formData);
        }
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <Banner />
      <main className="flex-1 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4 md:p-6">
        <div className="hidden md:block lg:col-span-1 h-full">
          <DocumentList />
        </div>
        <div className="md:col-span-2 lg:col-span-3 flex flex-col h-[calc(100vh-12rem)]">
          <Card className="flex-1 flex flex-col">
            <CardContent className="flex-1 flex flex-col p-0">
              <ScrollArea className="flex-1" ref={scrollAreaRef}>
                <div className="space-y-6 p-6">
                  {messages.length === 0 && (
                    <div className="text-center text-muted-foreground pt-10">
                      <Bot className="mx-auto h-12 w-12" />
                      <h2 className="mt-4 text-xl font-semibold font-headline">Welcome to ChitChat Docs</h2>
                      <p className="mt-2 text-sm">Ask a question about the loaded documents to get started.</p>
                    </div>
                  )}
                  {messages.map((message) => (
                    <div key={message.id} className="flex gap-3">
                      <div className={`p-2 rounded-full h-fit self-start ${message.role === 'user' ? 'bg-muted' : 'bg-primary text-primary-foreground'}`}>
                        {message.role === 'user' ? <User className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold font-headline text-sm">{message.role === 'user' ? 'You' : 'Assistant'}</p>
                        <div className="prose prose-sm max-w-none text-foreground">{message.content}</div>
                        {message.sources && message.sources.length > 0 && (
                          <div className="mt-2">
                            <p className="text-xs font-semibold text-muted-foreground mb-1">SOURCES</p>
                            <div className="flex flex-wrap gap-2">
                              {message.sources.map((source, i) => (
                                <Badge key={i} variant="secondary" className="font-normal">
                                  <FileText className="h-3 w-3 mr-1.5" />
                                  {source}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  {isPending && (
                     <div className="flex gap-3">
                       <div className="p-2 rounded-full h-fit self-start bg-primary text-primary-foreground">
                         <Bot className="h-5 w-5" />
                       </div>
                       <div className="flex-1 pt-1">
                          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                       </div>
                     </div>
                  )}
                </div>
              </ScrollArea>
              {followUps.length > 0 && !isPending && (
                <div className="border-t p-4">
                    <p className="text-sm font-semibold mb-2">Suggested follow-ups:</p>
                    <div className="flex flex-wrap gap-2">
                        {followUps.map((q, i) => (
                            <Button key={i} variant="outline" size="sm" onClick={() => handleFollowUpClick(q)}>
                                {q}
                            </Button>
                        ))}
                    </div>
                </div>
              )}
              <div className="border-t p-4 bg-card">
                <form
                  ref={formRef}
                  action={handleFormSubmit}
                  className="relative"
                >
                  <Input
                    name="question"
                    placeholder="Ask a question about your documents..."
                    className="pr-12 bg-input"
                    autoComplete="off"
                    disabled={isPending}
                  />
                  <Button type="submit" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8" disabled={isPending}>
                    {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CornerDownLeft className="h-4 w-4" />}
                    <span className="sr-only">Send</span>
                  </Button>
                </form>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
