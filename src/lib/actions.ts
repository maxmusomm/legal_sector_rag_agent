'use server';

import { z } from 'zod';
import { answerQuestionsAboutDocument } from '@/ai/flows/answer-questions-about-document';
import { suggestFollowUpQuestions } from '@/ai/flows/suggest-follow-up-questions';
import { summarizeUploadedDocument } from '@/ai/flows/summarize-uploaded-document';

const MOCK_DOCUMENT_CONTENT = `
This is a sample legal document. It contains various clauses and provisions relevant to professional services in Zambia.
Clause 1: The parties, hereafter "the Consultant" and "the Client", agree to the terms and conditions set forth herein. This agreement is effective as of the date of the last signature.
Clause 2: This agreement shall be governed by and construed in accordance with the laws of the Republic of Zambia. Any disputes arising from this agreement will be subject to the exclusive jurisdiction of the courts of Zambia.
Clause 3: Confidential information, defined as any non-public information disclosed by one party to the other, must not be disclosed to any third party without prior written consent. This obligation shall survive the termination of this agreement.
Clause 4: Payment terms require the Client to remit payment within 30 days of receipt of a valid invoice from the Consultant. Late payments will accrue interest at a rate of 2% per month.
This mock content is used to simulate a document for the purpose of generating AI responses in the ChitChat Docs demo application.
`;

const askQuestionSchema = z.object({
  question: z.string().min(1, { message: 'Question cannot be empty.' }),
});

type AskQuestionState = {
  status: 'error' | 'success' | 'idle';
  message?: string | null;
  answer?: string | null;
  sources?: string[] | null;
  followUpQuestions?: string[] | null;
}

export async function askQuestionAction(prevState: AskQuestionState | null, formData: FormData): Promise<AskQuestionState> {
  const validatedFields = askQuestionSchema.safeParse({
    question: formData.get('question'),
  });

  if (!validatedFields.success) {
    return {
      status: 'error',
      message: validatedFields.error.flatten().fieldErrors.question?.[0] || 'Invalid question.',
    };
  }

  const { question } = validatedFields.data;

  try {
    const answerResult = await answerQuestionsAboutDocument({
      question: question,
      documentContent: MOCK_DOCUMENT_CONTENT,
    });

    const followUpResult = await suggestFollowUpQuestions({
      document: MOCK_DOCUMENT_CONTENT,
      answer: answerResult.answer,
    });

    return {
      status: 'success',
      answer: answerResult.answer,
      sources: answerResult.sources,
      followUpQuestions: followUpResult,
    };
  } catch (error) {
    console.error(error);
    return { status: 'error', message: 'Failed to get an answer. Please try again.' };
  }
}

export async function summarizeDocumentAction(documentText: string) {
    if (!documentText) {
        return { status: 'error', message: 'Document is empty.' };
    }

    try {
        const result = await summarizeUploadedDocument({ documentText });
        return {
            status: 'success',
            summary: result.summary,
        };
    } catch (error) {
        console.error(error);
        return { status: 'error', message: 'Failed to summarize document.' };
    }
}
