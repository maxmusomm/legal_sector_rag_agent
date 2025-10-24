import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-uploaded-document.ts';
import '@/ai/flows/suggest-follow-up-questions.ts';
import '@/ai/flows/answer-questions-about-document.ts';