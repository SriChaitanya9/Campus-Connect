'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating engaging and concise WhatsApp messages from a general notice description.
 *
 * - generateWhatsAppNotice - A function that generates WhatsApp messages from a notice description.
 * - GenerateWhatsAppNoticeInput - The input type for the generateWhatsAppNotice function.
 * - GenerateWhatsAppNoticeOutput - The return type for the generateWhatsAppNotice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateWhatsAppNoticeInputSchema = z.object({
  noticeDescription: z
    .string()
    .describe('The general description of the notice to be sent.'),
});
export type GenerateWhatsAppNoticeInput = z.infer<typeof GenerateWhatsAppNoticeInputSchema>;

const GenerateWhatsAppNoticeOutputSchema = z.object({
  whatsappMessage: z
    .string()
    .describe('The generated, concise WhatsApp message.'),
});
export type GenerateWhatsAppNoticeOutput = z.infer<typeof GenerateWhatsAppNoticeOutputSchema>;

export async function generateWhatsAppNotice(
  input: GenerateWhatsAppNoticeInput
): Promise<GenerateWhatsAppNoticeOutput> {
  return generateWhatsAppNoticeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateWhatsAppNoticePrompt',
  input: {schema: GenerateWhatsAppNoticeInputSchema},
  output: {schema: GenerateWhatsAppNoticeOutputSchema},
  prompt: `You are a helpful assistant that crafts engaging and concise WhatsApp messages for teachers to send to their students.\n\nGiven the following notice description, generate a WhatsApp message that is no more than 160 characters, including emojis.\n\nNotice Description: {{{noticeDescription}}}`,
});

const generateWhatsAppNoticeFlow = ai.defineFlow(
  {
    name: 'generateWhatsAppNoticeFlow',
    inputSchema: GenerateWhatsAppNoticeInputSchema,
    outputSchema: GenerateWhatsAppNoticeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
