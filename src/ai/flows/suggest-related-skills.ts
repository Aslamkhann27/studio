'use server';

/**
 * @fileOverview Suggests related skills or job types using generative AI when the initial search returns no results.
 *
 * - suggestRelatedSkills - A function that suggests related skills or job types.
 * - SuggestRelatedSkillsInput - The input type for the suggestRelatedSkills function.
 * - SuggestRelatedSkillsOutput - The return type for the suggestRelatedSkills function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestRelatedSkillsInputSchema = z.object({
  originalSearchTerm: z
    .string()
    .describe('The original search term that yielded no results.'),
});
export type SuggestRelatedSkillsInput = z.infer<typeof SuggestRelatedSkillsInputSchema>;

const SuggestRelatedSkillsOutputSchema = z.object({
  suggestedSkills: z
    .array(z.string())
    .describe('An array of suggested related skills or job types.'),
});
export type SuggestRelatedSkillsOutput = z.infer<typeof SuggestRelatedSkillsOutputSchema>;

export async function suggestRelatedSkills(input: SuggestRelatedSkillsInput): Promise<SuggestRelatedSkillsOutput> {
  return suggestRelatedSkillsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestRelatedSkillsPrompt',
  input: {schema: SuggestRelatedSkillsInputSchema},
  output: {schema: SuggestRelatedSkillsOutputSchema},
  prompt: `The user's search for "{{originalSearchTerm}}" returned no results. Suggest 3-5 related skills or job types that the user might find useful. Return a JSON array of strings.

Example:
["carpentry", "woodworking", "cabinet making"]`,
});

const suggestRelatedSkillsFlow = ai.defineFlow(
  {
    name: 'suggestRelatedSkillsFlow',
    inputSchema: SuggestRelatedSkillsInputSchema,
    outputSchema: SuggestRelatedSkillsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
