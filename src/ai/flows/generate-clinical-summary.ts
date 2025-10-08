'use server';
/**
 * @fileOverview Generates a clinical summary of emotion trends for professionals.
 *
 * - generateClinicalSummary - A function that handles the clinical summary generation.
 * - GenerateClinicalSummaryInput - The input type for the generateClinicalSummary function.
 * - GenerateClinicalSummaryOutput - The return type for the generateClinicalSummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateClinicalSummaryInputSchema = z.object({
  analysisHistory: z.string().describe('The user emotion analysis history in JSON format.'),
  userName: z.string().describe("The user's name."),
});
export type GenerateClinicalSummaryInput = z.infer<typeof GenerateClinicalSummaryInputSchema>;

const GenerateClinicalSummaryOutputSchema = z.object({
  summary: z.string().describe('A clinical summary of trends and patterns in the emotion analysis history suitable for a doctor or psychologist.'),
});
export type GenerateClinicalSummaryOutput = z.infer<typeof GenerateClinicalSummaryOutputSchema>;

export async function generateClinicalSummary(input: GenerateClinicalSummaryInput): Promise<GenerateClinicalSummaryOutput> {
  return generateClinicalSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateClinicalSummaryPrompt',
  input: {schema: GenerateClinicalSummaryInputSchema},
  output: {schema: GenerateClinicalSummaryOutputSchema},
  prompt: `You are an AI assistant trained to provide clinical summaries of emotion data for healthcare professionals.
  
  Patient Name: {{userName}}
  
  Emotion Analysis History:
  {{analysisHistory}}

  Based on the provided emotion analysis history, generate a formal, clinical summary. The summary should:
  1.  Be objective and data-driven.
  2.  Identify dominant emotions and their frequency.
  3.  Highlight any significant shifts or patterns in emotional states over time.
  4.  Note any periods of high emotional volatility.
  5.  Use neutral, professional language appropriate for a psychologist or doctor.
  6.  Conclude with a brief, synthesized overview of the emotional trends.
  
  Do not provide diagnoses or treatment recommendations. The summary is for informational purposes to aid a qualified professional.
  `,
});

const generateClinicalSummaryFlow = ai.defineFlow(
  {
    name: 'generateClinicalSummaryFlow',
    inputSchema: GenerateClinicalSummaryInputSchema,
    outputSchema: GenerateClinicalSummaryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
