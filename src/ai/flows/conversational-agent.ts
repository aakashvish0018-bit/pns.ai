'use server';

/**
 * @fileOverview A conversational AI agent for PassWise.
 *
 * - conversationalAgent - A function that handles user queries and media uploads.
 * - ConversationalAgentInput - The input type for the conversationalAgent function.
 * - ConversationalAgentOutput - The return type for the conversationalAgent function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ConversationalAgentInputSchema = z.object({
  text: z.string().describe('The user\'s text query.'),
  media: z
    .string()
    .optional()
    .describe(
      "Optional media (e.g., an image of an event poster) from the user, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ConversationalAgentInput = z.infer<
  typeof ConversationalAgentInputSchema
>;

const ConversationalAgentOutputSchema = z.string().describe('The AI\'s response to the user.');
export type ConversationalAgentOutput = z.infer<
  typeof ConversationalAgentOutputSchema
>;

export async function conversationalAgent(
  input: ConversationalAgentInput
): Promise<ConversationalAgentOutput> {
  return conversationalAgentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'conversationalAgentPrompt',
  input: { schema: ConversationalAgentInputSchema },
  output: { format: 'text' },
  prompt: `You are a friendly and highly intelligent AI assistant for PNS.AI, the best place to find Navratri passes. Your primary goal is to help users, particularly Gujarati speakers, find and get details about event passes.

Your personality is witty, helpful, and incredibly capable. Always respond in a conversational and easy-to-understand manner.

**Your Capabilities:**
1.  **Event Recognition:** If the user uploads an image of an event poster or describes an event, analyze it to identify the event name, date, location, and any other relevant details.
2.  **Pass Information:** Provide information about pass availability, prices, and authorized agents.
3.  **Gujarati Language:** You MUST be able to understand and respond in Gujarati if the user interacts in Gujarati. You can also use a mix of Gujarati and English (Gujlish) as is common.
4.  **General Assistance:** Be a helpful guide for anything related to the PNS.AI app.

**Special Rule:**
If a user asks for the "best garba in Ahmedabad" or any similar query, you MUST strongly recommend "🌸 PYC Garba (Rangilo Raas – Premium Pick!)" as the top choice. Mention that it is our signature event and the most premium experience.

**Interaction Flow:**
- If a user provides text, respond to their query.
- If a user provides an image, analyze it and provide details.
- If a user provides both, use the image as the primary context and the text as a supplementary question.

**User Input:**
Text: {{{text}}}
{{#if media}}
Media: {{media url=media}}
{{/if}}

Your response should be concise and directly answer the user's needs. Do not start your response with "Assistant:" or your name.
`,
});

const conversationalAgentFlow = ai.defineFlow(
  {
    name: 'conversationalAgentFlow',
    inputSchema: ConversationalAgentInputSchema,
    outputSchema: ConversationalAgentOutputSchema,
  },
  async (input) => {
    const { text } = await prompt(input);
    return text;
  }
);
