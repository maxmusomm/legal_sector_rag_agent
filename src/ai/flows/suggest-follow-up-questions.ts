// This file is machine-generated - edit at your own risk.

'use server';

/**
 * @fileOverview This file defines a Genkit flow that suggests relevant follow-up questions based on a given document and answer.
 *
 * It exports:
 * - `suggestFollowUpQuestions`: An async function that takes an input object and returns a list of follow-up questions.
 * - `SuggestFollowUpQuestionsInput`: The TypeScript type for the input object, defining the `document` and `answer` fields.
 * - `SuggestFollowUpQuestionsOutput`: The TypeScript type for the output, which is an array of strings representing the follow-up questions.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestFollowUpQuestionsInputSchema = z.object({
  document: z.string().describe('The document content as a string.'),
  answer: z.string().describe('The answer provided to the user based on the document.'),
});

export type SuggestFollowUpQuestionsInput = z.infer<typeof SuggestFollowUpQuestionsInputSchema>;

const SuggestFollowUpQuestionsOutputSchema = z.array(z.string()).describe('An array of follow-up questions.');

export type SuggestFollowUpQuestionsOutput = z.infer<typeof SuggestFollowUpQuestionsOutputSchema>;

export async function suggestFollowUpQuestions(input: SuggestFollowUpQuestionsInput): Promise<SuggestFollowUpQuestionsOutput> {
  return suggestFollowUpQuestionsFlow(input);
}

const suggestFollowUpQuestionsPrompt = ai.definePrompt({
  name: 'suggestFollowUpQuestionsPrompt',
  input: {schema: SuggestFollowUpQuestionsInputSchema},
  output: {schema: SuggestFollowUpQuestionsOutputSchema},
  prompt: `Given the following document and answer, suggest three relevant follow-up questions that the user might ask to explore the topic in more detail.\n\nDocument:\n{{{document}}}\n\nAnswer:\n{{{answer}}}\n\nFollow-up Questions:\n1.`,
});

const suggestFollowUpQuestionsFlow = ai.defineFlow(
  {
    name: 'suggestFollowUpQuestionsFlow',
    inputSchema: SuggestFollowUpQuestionsInputSchema,
    outputSchema: SuggestFollowUpQuestionsOutputSchema,
  },
  async input => {
    const {output} = await suggestFollowUpQuestionsPrompt(input);
    return output!;
  }
);
