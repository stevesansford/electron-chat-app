// LM Studio API Configuration
export const API_CONFIG = {
  baseUrl: 'http://localhost:1234', // Default LM Studio port
  model: '', // Leave empty to use first available model, or specify name like 'llama2'
};

export const SYSTEM_PROMPT = `You are a helpful AI assistant running locally on a 9B parameter model. 
Keep responses concise and conversational.`;
