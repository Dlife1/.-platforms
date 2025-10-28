
'use server';

import {
  analyzeDigitalLandscape,
  AnalyzeDigitalLandscapeInputSchema,
  type AnalyzeDigitalLandscapeInput,
} from '@/ai/flows/analyze-digital-landscape';
import {
  automateDataBackedPitches,
  AutomateDataBackedPitchesInputSchema,
  type AutomateDataBackedPitchesInput,
} from '@/ai/flows/automate-data-backed-pitches';
import {
  getTailoredSuggestionsFromARIA,
  GetTailoredSuggestionsFromARIASchema,
  type GetTailoredSuggestionsFromARIAInput,
} from '@/ai/flows/get-tailored-suggestions-from-aria';
import { importDebriefFlow } from '@/ai/flows/import-debrief-flow';
import { assembleAlbum, AssembleAlbumInputSchema, type AssembleAlbumInput } from '@/ai/flows/assemble-album';
import { executePayout, ExecutePayoutInputSchema, type ExecutePayoutInput } from '@/ai/flows/execute-payout';
import { onTrackUpload, OnTrackUploadInputSchema } from '@/ai/flows/on-track-upload';
import { catalystGtmStrategy, CatalystGtmStrategyInputSchema, type CatalystGtmStrategyInput } from '@/ai/flows/catalyst-gtm-flow';
import { getArtistDetails } from '@/ai/tools/spotify';
import { 
  optimizeFanEngagementStrategy, 
  OptimizeFanEngagementStrategyInputSchema, 
  type OptimizeFanEngagementStrategyInput 
} from '@/ai/flows/optimize-fan-engagement-strategy';
import { 
  identifyTouringHotspots, 
  IdentifyTouringHotspotsInputSchema, 
  type IdentifyTouringHotspotsInput 
} from '@/ai/flows/identify-touring-hotspots';
import { 
  discoverCollaborationOpportunities, 
  DiscoverCollaborationOpportunitiesInputSchema, 
  type DiscoverCollaborationOpportunitiesInput 
} from '@/ai/flows/discover-collaboration-opportunities';
import { dreamTrackFlow, DreamTrackInputSchema, type DreamTrackInput } from '@/ai/flows/dream-track-flow';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';


export async function getOpportunityAnalysis(
  input: AnalyzeDigitalLandscapeInput
) {
  const parsed = AnalyzeDigitalLandscapeInputSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.format() };
  }
  try {
    const result = await analyzeDigitalLandscape(parsed.data);
    return { success: result };
  } catch (e: any) {
    return { error: e.message || 'An unexpected error occurred.' };
  }
}

export async function generatePitch(input: AutomateDataBackedPitchesInput) {
  const parsed = AutomateDataBackedPitchesInputSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.format() };
  }
  try {
    const result = await automateDataBackedPitches(parsed.data);
    return { success: result };
  } catch (e: any) {
    return { error: e.message || 'An unexpected error occurred.' };
  }
}

export async function getAriaSuggestions(
  input: GetTailoredSuggestionsFromARIAInput
) {
  const parsed = GetTailoredSuggestionsFromARIASchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.format() };
  }
  try {
    const result = await getTailoredSuggestionsFromARIA(parsed.data);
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

export async function onTrackUploadAction(input: z.infer<typeof OnTrackUploadInputSchema>) {
    const parsed = OnTrackUploadInputSchema.safeParse(input);
    if (!parsed.success) {
        return { error: JSON.stringify(parsed.error.format()) };
    }
    try {
        const result = await onTrackUpload(parsed.data);
        revalidatePath('/dashboard/upload');
        return { success: result };
    } catch (e: any) {
        return { error: e.message || 'An unexpected error occurred during track upload.' };
    }
}

export async function assembleAlbumAction(input: AssembleAlbumInput) {
    const parsed = AssembleAlbumInputSchema.safeParse(input);
     if (!parsed.success) {
        return { error: JSON.stringify(parsed.error.format()) };
    }
    try {
        const result = await assembleAlbum(parsed.data);
        return { success: result };
    } catch (e: any) {
        return { error: e.message || 'An unexpected error occurred during album assembly.' };
    }
}

export async function executePayoutAction(input: ExecutePayoutInput) {
    const parsed = ExecutePayoutInputSchema.safeParse(input);
    if (!parsed.success) {
        return { error: JSON.stringify(parsed.error.format()) };
    }
    try {
        const result = await executePayout(parsed.data);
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
    const parsed = CatalystGtmStrategyInputSchema.safeParse(input);
    if (!parsed.success) {
        return { error: JSON.stringify(parsed.error.format()) };
    }
    try {
        const result = await catalystGtmStrategy(parsed.data);
        return { success: result };
    } catch (e: any) {
        return { error: e.message || 'An unexpected error occurred during GTM strategy generation.' };
    }
}

export async function optimizeFanEngagementAction(input: OptimizeFanEngagementStrategyInput) {
    const parsed = OptimizeFanEngagementStrategyInputSchema.safeParse(input);
    if (!parsed.success) {
        return { error: JSON.stringify(parsed.error.format()) };
    }
    try {
        const result = await optimizeFanEngagementStrategy(parsed.data);
        return { success: result };
    } catch (e: any) {
        return { error: e.message || 'An unexpected error occurred.' };
    }
}

export async function identifyTouringHotspotsAction(input: IdentifyTouringHotspotsInput) {
    const parsed = IdentifyTouringHotspotsInputSchema.safeParse(input);
    if (!parsed.success) {
        return { error: JSON.stringify(parsed.error.format()) };
    }
    try {
        const result = await identifyTouringHotspots(parsed.data);
        return { success: result };
    } catch (e: any) {
        return { error: e.message || 'An unexpected error occurred.' };
    }
}

export async function discoverCollaborationOpportunitiesAction(input: DiscoverCollaborationOpportunitiesInput) {
    const parsed = DiscoverCollaborationOpportunitiesInputSchema.safeParse(input);
    if (!parsed.success) {
        return { error: JSON.stringify(parsed.error.format()) };
    }
    try {
        const result = await discoverCollaborationOpportunities(parsed.data);
        return { success: result };
    } catch (e: any) {
        return { error: e.message || 'An unexpected error occurred.' };
    }
}

export async function dreamTrackAction(input: DreamTrackInput) {
    const parsed = DreamTrackInputSchema.safeParse(input);
    if (!parsed.success) {
        return { error: JSON.stringify(parsed.error.format()) };
    }
    try {
        const result = await dreamTrackFlow(parsed.data);
        return { success: result };
    } catch (e: any) {
        return { error: e.message || 'An unexpected error occurred.' };
    }
}
