import { Anthropic } from '@anthropic-ai/sdk';
import { follow_up_dialog_system_prompt, initial_dialog_system_prompt, initial_dialog_system_prompt_assignment_writup } from './prompts';
import { FeedbackDialog } from '../types/slate';

const apiKey = process.env.REACT_APP_ANTHROPIC_API_KEY;
const model =  'claude-opus-4-20250514'


const anthropic = new Anthropic({
  apiKey: apiKey,
  dangerouslyAllowBrowser: true
});

export default async function getInitalResponsesFromClaude(text: string, feedbackDialogs: FeedbackDialog[]=[]) {
  const response = await anthropic.messages.create({
    model: model,
    max_tokens: 2000,
    temperature:0,
    system:initial_dialog_system_prompt,
    messages: [
      {
        role: 'user',
        content: text + "\n\n dialogHistory:" + JSON.stringify(feedbackDialogs),
      },
    ],
  });
  return response;
}

export async function getFollowUpResponsesFromClaude(text: string, userQuery:string, feedbackDialog: FeedbackDialog) {
  const response = await anthropic.messages.create({
    model: model,
    max_tokens: 2000,
    temperature:0,
    system:follow_up_dialog_system_prompt,
    messages: [
      {
        role: 'user',
        content: "fullText: " +text + "\n\n userQuery: " +userQuery +"\n\n dialogHistory:" + JSON.stringify(feedbackDialog),
      },
    ],
  });
  return response;
}