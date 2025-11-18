
'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/analyze-digital-landscape.ts';
import '@/ai/flows/get-tailored-suggestions-from-aria.ts';
import '@/ai/flows/automate-data-backed-pitches.ts';
import '@/ai/flows/import-debrief-flow.ts';
import '@/ai/flows/on-user-create.ts';
import '@/ai/flows/on-track-upload.ts';
import '@/ai/flows/assemble-album.ts';
import '@/ai/flows/execute-payout.ts';
import { synergyRadar } from '@/ai/flows/synergy-radar.ts';
import '@/ai/flows/catalyst-gtm-flow.ts';
import '@/ai/tools/spotify.ts';
import '@/ai/flows/optimize-fan-engagement-strategy.ts';
import '@/ai/flows/identify-touring-hotspots.ts';
import '@/ai/flows/discover-collaboration-opportunities.ts';
import '@/ai/flows/dream-track-flow.ts';
import '@/ai/flows/process-srm-flow.ts';
import '@/ai/flows/on-track-upload-youtube-radar.ts';


// Note: If you have scheduled flows, you would export them here.
// For example:
export { synergyRadar };
