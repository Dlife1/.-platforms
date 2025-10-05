import { promises as fs } from 'fs';
import path from 'path';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ExtensionDisplay } from './extension-display';
import { Icons } from '@/components/icons';

export default async function GeminiExtensionPage() {
  const filePath = path.join(process.cwd(), 'genie-openapi.json');
  let fileContent = '';
  let error = '';

  try {
    fileContent = await fs.readFile(filePath, 'utf8');
  } catch (e) {
    console.error(e);
    error = 'Could not read the openapi.json file. Make sure it exists at the root of the project.';
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-headline font-bold tracking-tight">Gemini Extension Setup</h2>
        <p className="text-muted-foreground">
          Use the OpenAPI specification below to create a Gemini Extension in Google AI Studio.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <Icons.gemini className="h-5 w-5 text-primary" />
            genie-openapi.json
          </CardTitle>
          <CardDescription>
            This file describes your app's AI capabilities to the Gemini API.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error ? (
            <div className="text-destructive-foreground bg-destructive/50 border border-destructive rounded-md p-4">
              <p className="font-bold">Error reading file:</p>
              <p>{error}</p>
            </div>
          ) : (
            <ExtensionDisplay content={fileContent} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

    