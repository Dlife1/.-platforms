import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

let googleAIPlugin;

if (process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON) {
  try {
    const serviceAccount = JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON);
    googleAIPlugin = googleAI({
      credentials: {
        client_email: serviceAccount.client_email,
        private_key: serviceAccount.private_key,
      },
    });
  } catch (e) {
    console.error('Failed to parse GOOGLE_APPLICATION_CREDENTIALS_JSON, falling back to default auth', e);
    googleAIPlugin = googleAI();
  }
} else {
  googleAIPlugin = googleAI();
}


export const ai = genkit({
  plugins: [googleAIPlugin],
  model: 'googleAI/gemini-2.5-flash',
});
