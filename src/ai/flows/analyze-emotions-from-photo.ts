'use server';
/**
 * @fileOverview Analyzes emotions from uploaded photos.
 *
 * - analyzeEmotionsFromPhoto - A function that handles the emotion analysis process.
 * - AnalyzeEmotionsFromPhotoInput - The input type for the analyzeEmotionsFromPhoto function.
 * - AnalyzeEmotionsFromPhotoOutput - The return type for the analyzeEmotionsFromPhoto function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeEmotionsFromPhotoInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo to analyze emotions from, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeEmotionsFromPhotoInput = z.infer<
  typeof AnalyzeEmotionsFromPhotoInputSchema
>;

const AnalyzeEmotionsFromPhotoOutputSchema = z.object({
  emotions: z
    .array(
      z.object({
        emotion: z.string().describe('The name of the emotion.'),
        score: z.number().describe('The confidence score of the emotion.'),
      })
    )
    .describe('The list of emotions detected in the photo.'),
});
export type AnalyzeEmotionsFromPhotoOutput = z.infer<
  typeof AnalyzeEmotionsFromPhotoOutputSchema
>;

export async function analyzeEmotionsFromPhoto(
  input: AnalyzeEmotionsFromPhotoInput
): Promise<AnalyzeEmotionsFromPhotoOutput> {
  return analyzeEmotionsFromPhotoFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeEmotionsFromPhotoPrompt',
  input: {schema: AnalyzeEmotionsFromPhotoInputSchema},
  output: {schema: AnalyzeEmotionsFromPhotoOutputSchema},
  prompt: `You are an AI emotion detector. Analyze the emotions in the following photo. Return a list of emotions detected and their confidence scores.

Photo: {{media url=photoDataUri}}

Return the emotions as a JSON array of objects, each containing the emotion and score, as described in the output schema.`,
});

const analyzeEmotionsFromPhotoFlow = ai.defineFlow(
  {
    name: 'analyzeEmotionsFromPhotoFlow',
    inputSchema: AnalyzeEmotionsFromPhotoInputSchema,
    outputSchema: AnalyzeEmotionsFromPhotoOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
