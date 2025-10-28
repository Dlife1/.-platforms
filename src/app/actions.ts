
'use server';

import {
  analyzeDigitalLandscape,
  type AnalyzeDigitalLandscapeInput,
} from '@/ai/flows/analyze-digital-landscape';
import {
  automateDataBackedPitches,
  type AutomateDataBackedPitchesInput,
} from '@/ai/flows/automate-data-backed-pitches';
import {
  getTailoredSuggestionsFromARIA,
  type GetTailoredSuggestionsFromARIAInput,
} from '@/ai/flows/get-tailored-suggestions-from-aria';
import { importDebriefFlow } from '@/ai/flows/import-debrief-flow';
import { assembleAlbum, type AssembleAlbumInput } from '@/ai/flows/assemble-album';
import { executePayout, type ExecutePayoutInput } from '@/ai/flows/execute-payout';
import { onTrackUpload } from '@/ai/flows/on-track-upload';
import { catalystGtmStrategy, type CatalystGtmStrategyInput } from '@/ai/flows/catalyst-gtm-flow';
import { getArtistDetails } from '@/ai/tools/spotify';
import { 
  optimizeFanEngagementStrategy, 
  type OptimizeFanEngagementStrategyInput 
} from '@/ai/flows/optimize-fan-engagement-strategy';
import { 
  identifyTouringHotspots, 
  type IdentifyTouringHotspotsInput 
} from '@/ai/flows/identify-touring-hotspots';
import { 
  discoverCollaborationOpportunities, 
  type DiscoverCollaborationOpportunitiesInput 
} from '@/ai/flows/discover-collaboration-opportunities';
import { dreamTrackFlow, type DreamTrackInput } from '@/ai/flows/dream-track-flow';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';


export async function getOpportunityAnalysis(
  input: AnalyzeDigitalLandscapeInput
) {
  // Assuming validation is handled by the component before calling
  try {
    const result = await analyzeDigitalLandscape(input);
    return { success: result };
  } catch (e: any) {
    return { error: e.message || 'An unexpected error occurred.' };
  }
}

export async function generatePitch(input: AutomateDataBackedPitchesInput) {
  // Assuming validation is handled by the component before calling
  try {
    const result = await automateDataBackedPitches(input);
    return { success: result };
  } catch (e: any) {
    return { error: e.message || 'An unexpected error occurred.' };
  }
}

export async function getAriaSuggestions(
  input: GetTailoredSuggestionsFromARIAInput
) {
  // Assuming validation is handled by the component before calling
  try {
    const result = await getTailoredSuggestionsFromARIA(input);
    return { success: result };
  } catch (e: any) {
    return { error: e.message || 'An unexpected error occurred.' };
  }
}

export async function importDebriefData(input: any) {
    try {
        // Zod schema for debrief data is within the flow, so we pass it directly.
        // A more robust implementation might share the schema.
        const result = await importDebriefFlow(input);
        revalidatePath('/dashboard');
        return { success: result };
    } catch (e: any) {
        return { error: e.message || 'An unexpected error occurred during debrief import.' };
    }
}

export async function onTrackUploadAction(input: z.infer<any>) {
    // Assuming validation is handled by the component before calling
    try {
        const result = await onTrackUpload(input);
        revalidatePath('/dashboard/upload');
        return { success: result };
    } catch (e: any) {
        return { error: e.message || 'An unexpected error occurred during track upload.' };
    }
}

export async function assembleAlbumAction(input: AssembleAlbumInput) {
    // Assuming validation is handled by the component before calling
    try {
        const result = await assembleAlbum(input);
        return { success: result };
    } catch (e: any) {
        return { error: e.message || 'An unexpected error occurred during album assembly.' };
    }
}

export async function executePayoutAction(input: ExecutePayoutInput) {
    // Assuming validation is handled by the component before calling
    try {
        const result = await executePayout(input);
        revalidatePath('/dashboard/cash-out');
        revalidatePath('/dashboard');
        return { success: result };
    } catch (e: any) {
        return { error: e.message || 'An unexpected error occurred during payout.' };
    }
}

export async function getSpotifyArtistDetailsAction(input: { accessToken: string, artistId: string }) {
    try {
        const result = await getArtistDetails(input);
        return { success: result };
    } catch (e: any) {
        return { error: e.message || 'An unexpected error occurred.' };
    }
}

export async function catalystGtmStrategyAction(input: CatalystGtmStrategyInput) {
    // Assuming validation is handled by the component before calling
    try {
        const result = await catalystGtmStrategy(input);
        return { success: result };
    } catch (e: any) {
        return { error: e.message || 'An unexpected error occurred during GTM strategy generation.' };
    }
}

export async function optimizeFanEngagementAction(input: OptimizeFanEngagementStrategyInput) {
    // Assuming validation is handled by the component before calling
    try {
        const result = await optimizeFanEngagementStrategy(input);
        return { success: result };
    } catch (e: any) {
        return { error: e.message || 'An unexpected error occurred.' };
    }
}

export async function identifyTouringHotspotsAction(input: IdentifyTouringHotspotsInput) {
    // Assuming validation is handled by the component before calling
    try {
        const result = await identifyTouringHotspots(input);
        return { success: result };
    } catch (e: any) {
        return { error: e.message || 'An unexpected error occurred.' };
    }
}

export async function discoverCollaborationOpportunitiesAction(input: DiscoverCollaborationOpportunitiesInput) {
    // Assuming validation is handled by the component before calling
    try {
        const result = await discoverCollaborationOpportunities(input);
        return { success: result };
    } catch (e: any) {
        return { error: e.message || 'An unexpected error occurred.' };
    }
}

export async function dreamTrackAction(input: DreamTrackInput) {
    // Assuming validation is handled by the component before calling
    try {
        const result = await dreamTrackFlow(input);
        return { success: result };
    } catch (e: any) {
        return { error: e.message || 'An unexpected error occurred.' };
    }
}
