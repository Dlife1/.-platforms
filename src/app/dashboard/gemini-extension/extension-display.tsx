'use client';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Download } from 'lucide-react';

export function ExtensionDisplay({ content }: { content: string }) {
  const { toast } = useToast();

  const handleDownload = () => {
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'genie-openapi.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({
      title: 'Download Started',
      description: 'Your genie-openapi.json file is downloading.',
    });
  };

  return (
    <div className="space-y-4">
      <Textarea
        readOnly
        value={content}
        className="h-96 font-mono text-xs bg-muted/50"
        aria-label="OpenAPI Specification"
      />
      <Button onClick={handleDownload} className="w-full md:w-auto">
        <Download className="mr-2 h-4 w-4" />
        Download openapi.json
      </Button>
    </div>
  );
}

    