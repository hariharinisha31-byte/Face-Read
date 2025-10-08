'use server';
/**
 * @fileOverview A real-time emotion analysis AI agent using the device's webcam.
 *
 * - analyzeEmotionsFromWebcam - A function that handles the emotion analysis process from webcam feed.
 * - AnalyzeEmotionsFromWebcamInput - The input type for the analyzeEmotionsFromWebcam function.
 * - AnalyzeEmotionsFromWebcamOutput - The return type for the analyzeEmotionsFromWebcam function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeEmotionsFromWebcamInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo captured from the webcam, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeEmotionsFromWebcamInput = z.infer<typeof AnalyzeEmotionsFromWebcamInputSchema>;

const AnalyzeEmotionsFromWebcamOutputSchema = z.object({
  emotions: z
    .array(
      z.object({
        emotion: z.string().describe('The identified emotion.'),
        confidence: z.number().describe('The confidence level of the emotion identification.'),
      })
    )
    .describe('An array of identified emotions and their confidence levels.'),
});
export type AnalyzeEmotionsFromWebcamOutput = z.infer<typeof AnalyzeEmotionsFromWebcamOutputSchema>;

export async function analyzeEmotionsFromWebcam(
  input: AnalyzeEmotionsFromWebcamInput
): Promise<AnalyzeEmotionsFromWebcamOutput> {
  return analyzeEmotionsFromWebcamFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeEmotionsFromWebcamPrompt',
  input: {schema: AnalyzeEmotionsFromWebcamInputSchema},
  output: {schema: AnalyzeEmotionsFromWebcamOutputSchema},
  prompt: `You are an AI emotion analysis expert. Analyze the emotions of the person in the image.

Analyze the emotions of the person in the following image. Return a list of emotions with their confidence levels.

Image: {{media url=photoDataUri}}

Output the emotions as a JSON array. Each object in the array should contain the emotion and the confidence level.
`,
});

const analyzeEmotionsFromWebcamFlow = ai.defineFlow(
  {
    name: 'analyzeEmotionsFromWebcamFlow',
    inputSchema: AnalyzeEmotionsFromWebcamInputSchema,
    outputSchema: AnalyzeEmotionsFromWebcamOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
