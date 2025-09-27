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
import { onTrackUpload, OnTrackUploadInputSchema } from '@/ai/flows/on-track-upload';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';

const opportunitySchema = z.object({
  artistName: z.string().min(1, 'Artist name is required'),
  musicGenre: z.string().min(1, 'Music genre is required'),
  currentReach: z.string().min(1, 'Current reach is required'),
  recentReleases: z.string().min(1, 'Recent releases are required'),
});

export async function getOpportunityAnalysis(
  input: AnalyzeDigitalLandscapeInput
) {
  const parsed = opportunitySchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.format() };
  }
  try {
    const result = await analyzeDigitalLandscape(parsed.data);
    return { success: result };
  } catch (e) {
    return { error: 'An unexpected error occurred.' };
  }
}

const pitchSchema = z.object({
  artistName: z.string().min(1, 'Artist name is required'),
  songTitle: z.string().min(1, 'Song title is required'),
  genre: z.string().min(1, 'Genre is required'),
  targetCurator: z.string().min(1, 'Target curator is required'),
  songLink: z.string().url('Please enter a valid URL'),
  artistBio: z.string().min(1, 'Artist bio is required'),
});

export async function generatePitch(input: AutomateDataBackedPitchesInput) {
  const parsed = pitchSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.format() };
  }
  try {
    const result = await automateDataBackedPitches(parsed.data);
    return { success: result };
  } catch (e) {
    return { error: 'An unexpected error occurred.' };
  }
}

const ariaSchema = z.object({
  artistMusicalStyle: z.string().min(1, 'Musical style is required'),
  artistPreferences: z.string().min(1, 'Preferences are required'),
  desiredMood: z.string().min(1, 'Desired mood is required'),
});

export async function getAriaSuggestions(
  input: GetTailoredSuggestionsFromARIAInput
) {
  const parsed = ariaSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.format() };
  }
  try {
    const result = await getTailoredSuggestionsFromARIA(parsed.data);
    return { success: result };
  } catch (e) {
    return { error: 'An unexpected error occurred.' };
  }
}

export async function importDebriefData(input: any) {
    try {
        const result = await importDebriefFlow(input);
        revalidatePath('/dashboard');
        return { success: result };
    } catch (e: any) {
        return { error: e.message || 'An unexpected error occurred during debrief import.' };
    }
}

export async function onTrackUploadAction(input: z.infer<typeof OnTrackUploadInputSchema>) {
    try {
        const result = await onTrackUpload(input);
        return { success: result };
    } catch (e: any) {
        return { error: e.message || 'An unexpected error occurred during track upload.' };
    }
}

export async function assembleAlbumAction(input: AssembleAlbumInput) {
    try {
        const result = await assembleAlbum(input);
        return { success: result };
    } catch (e: any) {
        return { error: e.message || 'An unexpected error occurred during album assembly.' };
    }
}

export async function executePayoutAction(input: ExecutePayoutInput) {
    try {
        const result = await executePayout(input);
        revalidatePath('/dashboard/cash-out');
        revalidatePath('/dashboard');
        return { success: result };
    } catch (e: any) {
        return { error: e.message || 'An unexpected error occurred during payout.' };
    }
}