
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
import { importDebrief } from '@/ai/flows/import-debrief-flow';
import { type DebriefData, type AssembleAlbumInput, type ExecutePayoutInput } from '@/lib/firebase-schema';
import { assembleAlbum } from '@/ai/flows/assemble-album';
import { executePayout } from '@/ai/flows/execute-payout';
import { onTrackUpload, type OnTrackUploadInput } from '@/ai/flows/on-track-upload';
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
import { dreamTrack, type DreamTrackInput } from '@/ai/flows/dream-track-flow';
import { revalidatePath } from 'next/cache';
import { processSrm, type ProcessSrmInput } from '@/ai/flows/process-srm-flow';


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

export async function importDebriefData(input: DebriefData) {
    try {
        const result = await importDebrief(input);
        revalidatePath('/dashboard');
        return { success: result };
    } catch (e: any) {
        return { error: e.message || 'An unexpected error occurred during debrief import.' };
    }
}

export async function onTrackUploadAction(input: OnTrackUploadInput) {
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
        const result = await dreamTrack(input);
        return { success: result };
    } catch (e: any) {
        return { error: e.message || 'An unexpected error occurred.' };
    }
}

export async function processSrmAction(input: ProcessSrmInput) {
  try {
    const result = await processSrm(input);
    revalidatePath('/dashboard/royalties');
    revalidatePath('/dashboard/cash-out');
    revalidatePath('/dashboard');
    return { success: result };
  } catch (e: any) {
    return { error: e.message || 'An unexpected error occurred during SRM processing.' };
  }
}
