'use server';

/**
 * @fileOverview Explains the emotion analysis results in a user-friendly way.
 *
 * - explainEmotionAnalysis - A function that explains the emotion analysis results.
 * - ExplainEmotionAnalysisInput - The input type for the explainEmotionAnalysis function.
 * - ExplainEmotionAnalysisOutput - The return type for the explainEmotionAnalysis function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainEmotionAnalysisInputSchema = z.object({
  analysisResults: z
    .record(z.number())
    .describe('The emotion analysis results as a record of emotion to percentage.'),
});
export type ExplainEmotionAnalysisInput = z.infer<typeof ExplainEmotionAnalysisInputSchema>;

const ExplainEmotionAnalysisOutputSchema = z.object({
  explanation: z.string().describe('A user-friendly explanation of the emotion analysis results.'),
});
export type ExplainEmotionAnalysisOutput = z.infer<typeof ExplainEmotionAnalysisOutputSchema>;

export async function explainEmotionAnalysis(input: ExplainEmotionAnalysisInput): Promise<ExplainEmotionAnalysisOutput> {
  return explainEmotionAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'explainEmotionAnalysisPrompt',
  input: {schema: ExplainEmotionAnalysisInputSchema},
  output: {schema: ExplainEmotionAnalysisOutputSchema},
  prompt: `You are an AI assistant that explains emotion analysis results in a way that is easy to understand.

  Here are the emotion analysis results:
  {{#each analysisResults}}
  - {{@key}}: {{@value}}%
  {{/each}}

  Provide a concise explanation of these results, highlighting the dominant emotions and their potential implications.
  Make sure to be user-friendly and easy to understand.
  `,
});

const explainEmotionAnalysisFlow = ai.defineFlow(
  {
    name: 'explainEmotionAnalysisFlow',
    inputSchema: ExplainEmotionAnalysisInputSchema,
    outputSchema: ExplainEmotionAnalysisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
