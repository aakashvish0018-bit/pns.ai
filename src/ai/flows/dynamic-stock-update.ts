
'use server';

/**
 * @fileOverview Dynamic stock update AI agent.
 *
 * - dynamicStockUpdate - A function that parses a text message to extract event details and update stock.
 * - DynamicStockUpdateInput - The input type for the dynamicStockUpdate function.
 * - DynamicStockUpdateOutput - The return type for the dynamicStockUpdate function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const DynamicStockUpdateInputSchema = z.string().describe('The formatted text message from the agent containing event and stock details.');
export type DynamicStockUpdateInput = z.infer<typeof DynamicStockUpdateInputSchema>;

const EventStockSchema = z.object({
    eventName: z.string().describe('The name of the event.'),
    priceRange: z.string().optional().describe('The price range for the passes (e.g., "₹200 - ₹2000").'),
    notes: z.string().optional().describe('Any additional notes about the event or pass.'),
});

const DynamicStockUpdateOutputSchema = z.object({
  events: z.array(EventStockSchema).describe('A list of events extracted from the message.'),
  summary: z.string().describe('A brief summary of the stock that has been identified for updating.'),
});
export type DynamicStockUpdateOutput = z.infer<typeof DynamicStockUpdateOutputSchema>;

export async function dynamicStockUpdate(input: DynamicStockUpdateInput): Promise<DynamicStockUpdateOutput> {
  return dynamicStockUpdateFlow(input);
}

const prompt = ai.definePrompt({
  name: 'dynamicStockUpdatePrompt',
  input: { schema: DynamicStockUpdateInputSchema },
  output: { schema: DynamicStockUpdateOutputSchema },
  prompt: `You are an AI assistant for PNS.AI agents. Your task is to parse a formatted text message containing a list of events and their details, and extract this information into a structured format.

The agent will provide a message that lists multiple events, possibly with price ranges and other notes. You need to identify each distinct event and its associated details.

**Input Message:**
{{{input}}}

Analyze the message and extract the list of events. For each event, identify the event name. If a price range is mentioned for all events, apply it to each.

Your output MUST be a JSON object as described by the output schema. The 'summary' should be a short confirmation message for the agent, like "I've found X events in your message to update your stock."
`,
});

const dynamicStockUpdateFlow = ai.defineFlow(
  {
    name: 'dynamicStockUpdateFlow',
    inputSchema: DynamicStockUpdateInputSchema,
    outputSchema: DynamicStockUpdateOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
