
'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { Wand, Terminal } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export default function StudioPage() {
  const [text, setText] = useState('');
  const [prompt, setPrompt] = useState('');
  const [interfaceMode, setInterfaceMode] = useState<'mli' | 'cli'>('mli');

  const handlePromptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPrompt(e.target.value);
  };

  const handleExecute = () => {
    // Placeholder for AI execution logic
    console.log(`Executing in ${interfaceMode} mode:`, prompt);
    // Example of a simple text manipulation
    if (prompt.toLowerCase().includes('uppercase')) {
        setText(text.toUpperCase());
    } else if (prompt.toLowerCase().includes('lowercase')) {
        setText(text.toLowerCase());
    }
    setPrompt('');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-10rem)]">
      <div className="flex-1 overflow-y-auto">
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste your text here... or take a picture of a document."
          className="h-full w-full resize-none border-0 focus:ring-0 focus-visible:ring-0 text-base p-4"
        />
      </div>
      <div className="p-4 border-t">
        <Card className="p-2">
            <div className="flex items-center gap-2">
                <Tabs defaultValue="mli" onValueChange={(value) => setInterfaceMode(value as 'mli' | 'cli')} className="w-auto">
                    <TabsList>
                        <TabsTrigger value="mli"><Wand className="mr-2 h-4 w-4" /> MLI</TabsTrigger>
                        <TabsTrigger value="cli"><Terminal className="mr-2 h-4 w-4" /> CLI</TabsTrigger>
                    </TabsList>
                </Tabs>
                 <input
                    type="text"
                    value={prompt}
                    onChange={handlePromptChange}
                    onKeyDown={(e) => e.key === 'Enter' && handleExecute()}
                    placeholder={
                        interfaceMode === 'mli'
                        ? 'Tell the AI what you want to do... e.g., "Summarize this in 3 bullet points."'
                        : 'Enter a command... e.g., `select lines with "Error" | count`'
                    }
                    className="flex-1 bg-transparent focus:outline-none px-2 font-mono text-sm"
                />
                <Button onClick={handleExecute} size="sm">
                    Execute
                </Button>
            </div>
        </Card>
      </div>
    </div>
  );
}
