'use server';

/**
 * @fileOverview A question answering AI agent that answers question about a document.
 *
 * - answerQuestionsAboutDocument - A function that handles the question answering process.
 * - AnswerQuestionsAboutDocumentInput - The input type for the answerQuestionsAboutDocument function.
 * - AnswerQuestionsAboutDocumentOutput - The return type for the answerQuestionsAboutDocument function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnswerQuestionsAboutDocumentInputSchema = z.object({
  question: z.string().describe('The question to ask about the document.'),
  documentContent: z.string().describe('The content of the document to answer questions about.'),
});
export type AnswerQuestionsAboutDocumentInput = z.infer<
  typeof AnswerQuestionsAboutDocumentInputSchema
>;

const AnswerQuestionsAboutDocumentOutputSchema = z.object({
  answer: z.string().describe('The answer to the question about the document.'),
  sources: z
    .array(z.string())
    .describe('The sources used to answer the question.'),
});
export type AnswerQuestionsAboutDocumentOutput = z.infer<
  typeof AnswerQuestionsAboutDocumentOutputSchema
>;

export async function answerQuestionsAboutDocument(
  input: AnswerQuestionsAboutDocumentInput
): Promise<AnswerQuestionsAboutDocumentOutput> {
  return answerQuestionsAboutDocumentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'answerQuestionsAboutDocumentPrompt',
  input: {schema: AnswerQuestionsAboutDocumentInputSchema},
  output: {schema: AnswerQuestionsAboutDocumentOutputSchema},
  prompt: `You are a helpful AI assistant that answers questions about documents.

  You are given a document and a question. You must answer the question based on the information in the document.

  If the document does not contain the answer to the question, you should respond that the answer is not available in the document. Do not use information outside of the document.

  Document: {{{documentContent}}}

  Question: {{{question}}}

  Answer: {
    "answer": "your answer here",
    "sources": ["list", "of", "sources", "here"]
  }`,
});

const answerQuestionsAboutDocumentFlow = ai.defineFlow(
  {
    name: 'answerQuestionsAboutDocumentFlow',
    inputSchema: AnswerQuestionsAboutDocumentInputSchema,
    outputSchema: AnswerQuestionsAboutDocumentOutputSchema,
  },
  async input => {
    // Simulate a RAG query and response.
    // Replace this with actual RAG implementation.
    const ragResult = {
      answer: `This is a MOCK answer to the question: ${input.question}.  The real answer would be extracted from the document.  Since this is a demo, this is mock.`, // Replace with actual answer
      sources: [
        'Contract1.pdf',
        'Contract2.pdf',
      ], // Replace with actual source document names
    };

    return ragResult;
  }
);
