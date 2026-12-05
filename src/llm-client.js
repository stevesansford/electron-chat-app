/**
 * LLM Client - Simple batch-mode client for LM Studio
 * 
 * Designed for V1: simple, reliable, easy to understand.
 * Streaming and advanced error recovery can be added later.
 */

const http = require('http');

// Configuration
const CONFIG = {
  DEFAULT_URL: 'http://localhost:1234/v1/chat/completions',
  MODEL_NAME: '9B parameter model', // Adjust based on actual model name
  TEMPERATURE: 0.7,
  MAX_TOKENS: 512,
};

/**
 * Create a simple LLM client
 */
function createLLMClient({ url = CONFIG.DEFAULT_URL } = {}) {
  return {
    /**
     * Generate a response given a list of messages
     * Messages should include role (user/assistant) and content
     * 
     * @param {Array} messages - Array of {role, content} objects
     * @returns {Promise<Object>} Model's response message
     */
    async generate(messages) {
      try {
        const body = JSON.stringify({
          model: CONFIG.MODEL_NAME,
          messages: messages,
          temperature: CONFIG.TEMPERATURE,
          max_tokens: CONFIG.MAX_TOKENS,
        });

        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: body,
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`LLM API error (${response.status}): ${errorText}`);
        }

        const result = await response.json();
        
        // Return the model's message
        if (result.choices && result.choices.length > 0) {
          return result.choices[0].message;
        } else {
          throw new Error('No response from model');
        }
      } catch (error) {
        console.error('LLM call failed:', error.message);
        
        // Basic error handling - just show the error to user
        throw error;
      }
    },

    /**
     * Get available models from the server
     * Useful for UI dropdowns
     */
    async getModels() {
      try {
        const url = url.replace('/chat/completions', '/models');
        const response = await fetch(url, {
          method: 'GET',
          headers: { 'Accept': 'application/json' },
        });

        if (!response.ok) throw new Error('Failed to list models');

        return response.json();
      } catch (error) {
        console.error('Failed to get model list:', error.message);
        return [];
      }
    },
  };
}

/**
 * Create a client with ContextManager integration
 */
function createLLMClientWithContext({ 
  url = CONFIG.DEFAULT_URL,
  contextManager, 
  systemPrompt = '' 
} = {}) {
  const client = createLLMClient({ url });

  return {
    ...client,

    /**
     * Generate with automatic message management via ContextManager
     * @param {Array} newMessages - New messages to add (user queries etc.)
     * @returns {Promise<Object>} Model's response
     */
    async generateWithContext(newMessages) {
      const ctx = contextManager || null;

      // Add new messages to context
      if (ctx) {
        for (const msg of newMessages) {
          await ctx.addMessage(msg);
        }
      }

      // Get current context state
      const context = ctx ? ctx.getContextForCall() : {};

      return client.generate(context.history || newMessages);
    },
  };
}

module.exports = {
  CONFIG,
  createLLMClient,
  createLLMClientWithContext,
};
