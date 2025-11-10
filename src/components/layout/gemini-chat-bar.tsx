
'use client';

import { useState } from 'react';
import { Bot, Mic, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

export function GeminiChatBar() {
    const [input, setInput] = useState('');
    const { toast } = useToast();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;
        toast({
            title: "Message Sent to Gemini",
            description: `Your prompt: "${input}"`,
        });
        setInput('');
    }

    return (
        <div className="absolute bottom-0 left-0 right-0 p-4">
            <div className="relative max-w-4xl mx-auto">
                <form 
                    onSubmit={handleSubmit}
                    className="relative flex w-full items-center"
                >
                    <div className="absolute left-3 top-1/2 -translate-y-1/2">
                        <Bot className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <Textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask Gemini anything about your project..."
                        className="w-full resize-none rounded-full border-2 border-border bg-card/80 py-3 pl-10 pr-24 shadow-lg backdrop-blur-md focus-visible:ring-primary"
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSubmit(e);
                            }
                        }}
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                         <Button type="button" variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                            <Mic className="h-4 w-4" />
                            <span className="sr-only">Use microphone</span>
                        </Button>
                        <Button type="submit" size="icon" className="h-8 w-8 rounded-full" disabled={!input.trim()}>
                            <Send className="h-4 w-4" />
                            <span className="sr-only">Send</span>
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
