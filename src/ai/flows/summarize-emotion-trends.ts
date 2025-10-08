'use server';

/**
 * @fileOverview Summarizes trends and patterns in the user's emotion analysis history.
 *
 * - summarizeEmotionTrends - A function that handles the summarization process.
 * - SummarizeEmotionTrendsInput - The input type for the summarizeEmotionTrends function.
 * - SummarizeEmotionTrendsOutput - The return type for the summarizeEmotionTrends function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeEmotionTrendsInputSchema = z.object({
  analysisHistory: z.string().describe('The user emotion analysis history in JSON format.'),
});
export type SummarizeEmotionTrendsInput = z.infer<typeof SummarizeEmotionTrendsInputSchema>;

const SummarizeEmotionTrendsOutputSchema = z.object({
  summary: z.string().describe('A summary of trends and patterns in the emotion analysis history.'),
});
export type SummarizeEmotionTrendsOutput = z.infer<typeof SummarizeEmotionTrendsOutputSchema>;

export async function summarizeEmotionTrends(input: SummarizeEmotionTrendsInput): Promise<SummarizeEmotionTrendsOutput> {
  return summarizeEmotionTrendsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeEmotionTrendsPrompt',
  input: {schema: SummarizeEmotionTrendsInputSchema},
  output: {schema: SummarizeEmotionTrendsOutputSchema},
  prompt: `You are an AI assistant that analyzes a user's emotion analysis history and provides a summary of the trends and patterns found within the data.

  Analyze the following emotion analysis history and provide a concise summary of the user's emotional trends over time:

  Emotion Analysis History:
  {{analysisHistory}}
  `,
});

const summarizeEmotionTrendsFlow = ai.defineFlow(
  {
    name: 'summarizeEmotionTrendsFlow',
    inputSchema: SummarizeEmotionTrendsInputSchema,
    outputSchema: SummarizeEmotionTrendsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
