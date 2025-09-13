
'use client';

import { useState, useRef, useEffect } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  conversationalAgent,
  type ConversationalAgentInput,
} from '@/ai/flows/conversational-agent';
import { Bot, Loader2, Send, Sparkles, User, Image as ImageIcon, X, Ticket, Crown } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import Image from 'next/image';
import { PremiumModal } from '@/components/app/premium-modal';

const chatSchema = z.object({
  message: z.string(),
});

type Message = {
  role: 'user' | 'assistant';
  content: string;
  media?: string;
};

const predefinedPrompts = [
    'Show me Garba Night passes',
    'Best Dandiya events near me',
    'VIP passes for Navratri 2025',
    'Best garba in Ahmedabad',
];

const CHAT_LIMIT = 50;

export default function HomePage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [mediaDataUri, setMediaDataUri] = useState<string | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [isPremium, setIsPremium] = useState(false);
  const [userMessageCount, setUserMessageCount] = useState(0);
  const [isPremiumModalOpen, setIsPremiumModalOpen] = useState(false);


  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<z.infer<typeof chatSchema>>({
    resolver: zodResolver(chatSchema),
    defaultValues: { message: '' },
  });

  // Load state from localStorage on initial render
  useEffect(() => {
    try {
      const savedMessages = localStorage.getItem('pns_chat_messages');
      const savedCount = localStorage.getItem('pns_user_message_count');
      const savedPremium = localStorage.getItem('pns_is_premium');

      if (savedMessages) {
        setMessages(JSON.parse(savedMessages));
      }
      if (savedCount) {
        setUserMessageCount(JSON.parse(savedCount));
      }
      if (savedPremium) {
        setIsPremium(JSON.parse(savedPremium));
      }
    } catch (error) {
      console.error("Failed to load state from localStorage", error);
    }
  }, []);

  // Save state to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('pns_chat_messages', JSON.stringify(messages));
      localStorage.setItem('pns_user_message_count', JSON.stringify(userMessageCount));
      localStorage.setItem('pns_is_premium', JSON.stringify(isPremium));
    } catch (error) {
      console.error("Failed to save state to localStorage", error);
    }
  }, [messages, userMessageCount, isPremium]);


  useEffect(() => {
    if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTo({
            top: scrollAreaRef.current.scrollHeight,
            behavior: 'smooth'
        });
    }
  }, [messages]);

  const handleSuccessfulUpgrade = () => {
    setIsPremium(true);
    setIsPremiumModalOpen(false);
  };

  const isChatLocked = !isPremium && userMessageCount >= CHAT_LIMIT;


  const handleSubmit: SubmitHandler<z.infer<typeof chatSchema>> = async (
    data
  ) => {
    if ((!data.message && !mediaDataUri) || isChatLocked) return;

    const userMessage: Message = { 
        role: 'user', 
        content: data.message,
        media: mediaPreview || undefined
    };
    setMessages((prev) => [...prev, userMessage]);
    setUserMessageCount(prev => prev + 1);
    setIsLoading(true);
    form.reset();
    
    const currentMediaDataUri = mediaDataUri;
    setMediaDataUri(null);
    setMediaPreview(null);

    try {
      const agentInput: ConversationalAgentInput = { 
        text: data.message,
        media: currentMediaDataUri || undefined
      };
      const response = await conversationalAgent(agentInput);
      const assistantMessage: Message = { role: 'assistant', content: response };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('AI agent failed:', error);
      const errorMessage: Message = {
        role: 'assistant',
        content: "Sorry, I'm having trouble connecting. Please try again later.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePromptClick = (prompt: string) => {
    if (isChatLocked) {
      setIsPremiumModalOpen(true);
      return;
    }
    form.setValue('message', prompt);
    const fakeEvent = { preventDefault: () => {} } as React.FormEvent<HTMLFormElement>;
    form.handleSubmit(handleSubmit)(fakeEvent);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUri = e.target?.result as string;
        setMediaDataUri(dataUri);
        setMediaPreview(URL.createObjectURL(file));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <>
    <div className="flex h-[calc(100vh-5rem)] flex-col">
       <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full" ref={scrollAreaRef}>
             <div className="p-4 md:p-6 space-y-6">
                {messages.length === 0 && !isLoading ? (
                     <Card className="max-w-3xl mx-auto border-dashed shadow-none bg-transparent">
                        <CardHeader className="text-center">
                          <div className='flex justify-center mb-4'>
                            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
                              <Ticket className="h-8 w-8" />
                            </div>
                          </div>
                            <CardTitle className="flex items-center justify-center gap-2 text-2xl font-bold">
                                Welcome to PNS.AI
                            </CardTitle>
                            <CardDescription>
                                Find Navratri passes, or upload a poster to get details!
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {predefinedPrompts.map((prompt) => (
                                <Button
                                    key={prompt}
                                    variant="outline"
                                    className="h-auto justify-start text-left"
                                    onClick={() => handlePromptClick(prompt)}
                                >
                                    {prompt}
                                </Button>
                            ))}
                        </CardContent>
                    </Card>
                ) : (
                    messages.map((message, index) => (
                        <div
                            key={index}
                            className={cn(
                            'flex items-start gap-3',
                            message.role === 'user' ? 'justify-end' : 'justify-start'
                            )}
                        >
                            {message.role === 'assistant' && (
                            <Avatar className="h-8 w-8 border-2 border-primary">
                                <AvatarFallback className='bg-primary text-primary-foreground'><Bot size={18}/></AvatarFallback>
                            </Avatar>
                            )}
                            <div className={cn('max-w-md flex flex-col gap-2', message.role === 'user' ? 'items-end' : 'items-start' )}>
                                {message.media && (
                                    <div className="overflow-hidden rounded-lg w-48">
                                        <Image src={message.media} alt="Uploaded content" width={200} height={200} className="object-cover" />
                                    </div>
                                )}
                                {message.content && (
                                    <div
                                    className={cn(
                                        'rounded-lg px-4 py-2.5',
                                        message.role === 'user'
                                        ? 'bg-primary text-primary-foreground rounded-br-none'
                                        : 'bg-secondary rounded-bl-none'
                                    )}
                                    >
                                    <p className="text-sm leading-relaxed">{message.content}</p>
                                    </div>
                                )}
                            </div>
                             {message.role === 'user' && (
                                <Avatar className="h-8 w-8">
                                    <AvatarFallback><User size={18}/></AvatarFallback>
                                </Avatar>
                            )}
                        </div>
                    ))
                )}
                 {isLoading && (
                    <div className="flex items-start gap-3 justify-start">
                        <Avatar className="h-8 w-8 border-2 border-primary">
                             <AvatarFallback className='bg-primary text-primary-foreground'><Bot size={18}/></AvatarFallback>
                        </Avatar>
                         <div className="max-w-lg rounded-lg px-4 py-3 bg-secondary flex items-center rounded-bl-none">
                            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                        </div>
                    </div>
                )}
                 {isChatLocked && (
                  <Card className="max-w-3xl mx-auto bg-accent/10 border-accent/50 text-center">
                    <CardHeader>
                      <CardTitle className="flex items-center justify-center gap-2 text-accent">
                        <Crown className="h-6 w-6" />
                        Free Limit Reached
                      </CardTitle>
                      <CardDescription className="text-accent-foreground/80">
                        You've used all your free messages. Upgrade to Premium for unlimited chat.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button onClick={() => setIsPremiumModalOpen(true)} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                        <Sparkles className="mr-2 h-4 w-4" />
                        Upgrade to Premium for ₹18
                      </Button>
                    </CardContent>
                  </Card>
                )}
            </div>
        </ScrollArea>
      </div>

      <div className="border-t bg-background/80 backdrop-blur-sm p-4">
        <div className="max-w-3xl mx-auto">
            {mediaPreview && (
                <div className="relative w-24 h-24 mb-2 rounded-md overflow-hidden border">
                    <Image src={mediaPreview} alt="Image preview" layout="fill" objectFit="cover" />
                    <Button 
                        variant="destructive" 
                        size="icon" 
                        className="absolute top-1 right-1 h-6 w-6"
                        onClick={() => { setMediaDataUri(null); setMediaPreview(null); if(fileInputRef.current) fileInputRef.current.value = ''; }}
                    >
                        <X size={16}/>
                    </Button>
                </div>
            )}
            <Form {...form}>
            <form
                onSubmit={form.handleSubmit(handleSubmit)}
                className="flex items-center gap-2"
            >
                <input 
                    type="file" 
                    accept="image/*"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                />
                 <Button 
                    type="button" 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isLoading || isChatLocked}
                >
                    <ImageIcon />
                </Button>
                <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                    <FormItem className="flex-1">
                    <FormControl>
                        <Input
                        placeholder={isChatLocked ? "Upgrade to continue chatting" : "Ask about events, or upload a poster..."}
                        {...field}
                        disabled={isLoading || isChatLocked}
                        autoComplete="off"
                        />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <Button type="submit" size="icon" disabled={isLoading || (!form.getValues('message') && !mediaDataUri) || isChatLocked}>
                    <Send />
                </Button>
            </form>
            </Form>
        </div>
      </div>
    </div>
    <PremiumModal 
        isOpen={isPremiumModalOpen} 
        onOpenChange={setIsPremiumModalOpen}
        onSuccess={handleSuccessfulUpgrade}
    />
    </>
  );
}
