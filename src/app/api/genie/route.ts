
import { serveFromGenkit } from '@genkit-ai/next';
import '@/ai/flows/analyze-digital-landscape';
import '@/ai/flows/get-tailored-suggestions-from-aria';
import '@/ai/flows/automate-data-backed-pitches';
import '@/ai/flows/assemble-album';

export const POST = serveFromGenkit();
