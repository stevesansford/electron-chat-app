/**
 * Context Manager - Manages 65K token window for local LLM calls
 * 
 * Provides:
 * - Automatic compacting when near limit (80% = 52K tokens)
 * - Manual clear operations
 * - Token usage awareness
 */

const { createTokenizer } = require('./tokenizer');

// Configuration
const CONFIG = {
  MAX_TOKENS: 65000,
  COMPACT_THRESHOLD_PCT: 80, // Compact at 80% (52K tokens)
  RESERVED_OUTPUT_TOKENS: 2000, // Reserve for model response
};

// Approximate token counts (adjust based on actual usage)
const TOKEN_ESTIMATES = {
  SYSTEM_PROMPT_DEFAULT: 500,
  USER_MESSAGE_AVG: 75,
  MODEL_RESPONSE_AVG: 150,
  SUMMARY_TOKENS_PER_10_MESSAGES: 200,
};

class ContextManager {
  constructor(systemPrompt = '') {
    this.systemPrompt = systemPrompt;
    this.messages = []; // Array of {role, content, tokens}
    this.totalTokens = TOKEN_ESTIMATES.SYSTEM_PROMPT_DEFAULT;
    this.tokenizer = createTokenizer();
    
    if (systemPrompt) {
      this.totalTokens += this.countTokens(systemPrompt);
    }
  }

  /**
   * Count tokens in a string
   */
  countTokens(text) {
    try {
      return this.tokenizer.encode(text).length;
    } catch (e) {
      // Fallback estimation: ~4 chars per token
      return Math.ceil(text.length / 4);
    }
  }

  /**
   * Get remaining tokens before hitting the limit
   */
  getRemainingBudget() {
    const usedTokens = this.systemPrompt ? 
      this.countTokens(this.systemPrompt) : 0;
    
    return CONFIG.MAX_TOKENS - (usedTokens + this.totalTokens);
  }

  /**
   * Get usage percentage
   */
  getUsagePct() {
    const totalWithSystem = (this.systemPrompt ? 
      this.countTokens(this.systemPrompt) : 0) + this.totalTokens;
    
    return Math.round((this.totalTokens / CONFIG.MAX_TOKENS) * 100);
  }

  /**
   * Add a message to the context
   * @param {object} message - { role: 'user'|'assistant', content: string }
   * @returns {boolean} true if compaction occurred, false otherwise
   */
  async addMessage(message) {
    const tokens = this.countTokens(message.content);
    
    // Check if we need to compact before adding
    let willCompact = false;
    
    const projectedTotal = this.totalTokens + tokens;
    const thresholdTokens = CONFIG.MAX_TOKENS * (CONFIG.COMPACT_THRESHOLD_PCT / 100);
    
    if (projectedTotal > thresholdTokens) {
      willCompact = await this.compact();
      
      // If still over after compaction, skip adding or warn
      if (this.totalTokens + tokens > CONFIG.MAX_TOKENS) {
        console.warn('Context still over limit after compacting');
        return false;
      }
    }
    
    // Add the message
    this.messages.push({
      role: message.role,
      content: message.content,
      tokens,
    });
    
    this.totalTokens += tokens;
    
    return willCompact;
  }

  /**
   * Compact the context by removing oldest messages
   * @param {boolean} autoSummarize - whether to summarize evicted content into system prompt
   */
  async compact(autoSummarize = false) {
    if (this.messages.length === 0) return false;
    
    // Estimate tokens we can remove
    const thresholdTokens = CONFIG.MAX_TOKENS * (CONFIG.COMPACT_THRESHOLD_PCT / 100);
    const currentTotal = this.systemPrompt ? 
      this.countTokens(this.systemPrompt) : 0;
    
    let targetTotal = Math.min(thresholdTokens, CONFIG.MAX_TOKENS - CONFIG.RESERVED_OUTPUT_TOKENS);
    
    // Try removing oldest messages until we're under threshold
    let removedCount = 0;
    while (true) {
      const potentialTotal = currentTotal + this.totalTokens;
      
      if (potentialTotal <= targetTotal || removedCount >= this.messages.length - 2) {
        break; // Under threshold or almost empty
      }
      
      // Remove oldest message (skip system prompt)
      const oldMessage = this.messages.shift();
      this.totalTokens -= oldMessage.tokens;
      removedCount++;
      
      // Stop if we'd remove too much
      if (this.messages.length === 0 || 
          currentTotal + this.totalTokens <= targetTotal) {
        break;
      }
    }
    
    // Optionally summarize evicted content
    if (autoSummarize && removedCount > 0) {
      const evictedContent = this.messages.slice(0, removedCount).map(m => m.content).join('\n\n---\n\n');
      
      if (evictedContent.length > 50) { // Only summarize if there's enough content
        try {
          const summary = await this.summarizeContent(evictedContent);
          
          // Append to system prompt
          const summaryStr = `=== Conversation Summary ===\n\n${summary}\n\n[End of Summary]`;
          this.systemPrompt += '\n' + summaryStr;
          
          const summaryTokens = this.countTokens(summaryStr);
          this.totalTokens += summaryTokens;
          
          console.log(`Context compacted: removed ${removedCount} messages, added ~${Math.round(summaryTokens/10)} tokens of summary`);
        } catch (e) {
          console.error('Failed to summarize evicted content:', e.message);
          // Don't block compaction on summary failure
        }
      }
    }
    
    return removedCount > 0;
  }

  /**
   * Manual clear - remove specified number of most recent messages
   */
  manualClear(count) {
    if (!count) {
      // Clear everything except system prompt
      this.messages = [];
      this.totalTokens = (this.systemPrompt ? 
        this.countTokens(this.systemPrompt) : 0);
    } else {
      // Remove last N messages
      this.messages.splice(-Math.min(count, this.messages.length));
      const removedTokens = this.messages.slice(-count).reduce((sum, m) => sum + m.tokens, 0);
      this.totalTokens -= removedTokens;
    }
  }

  /**
   * Get a snapshot of the context for model calls
   */
  getContextForCall() {
    const result = { system_prompt: this.systemPrompt };
    
    // Don't include message history if it's large (let caller handle)
    const shouldIncludeHistory = this.totalTokens < CONFIG.MAX_TOKENS * 0.8;
    
    if (shouldIncludeHistory && this.messages.length > 0) {
      result.history = this.messages.map(({ role, content }) => ({
        role,
        content,
      }));
    } else {
      console.log(`Context large (${this.getUsagePct()}%), not including full history`);
    }
    
    return result;
  }

  /**
   * Get current state summary for logging/UI
   */
  getState() {
    const remaining = this.getRemainingBudget();
    return {
      usedTokens: this.totalTokens,
      remainingTokens: remaining,
      usagePct: this.getUsagePct(),
      messageCount: this.messages.length,
      needsCompacting: remaining < CONFIG.MAX_TOKENS * (20 / 100),
      systemPromptLength: this.systemPrompt ? this.countTokens(this.systemPrompt) : 0,
    };
  }

  /**
   * Clear the entire context (emergency reset)
   */
  clearAll() {
    this.messages = [];
    this.totalTokens = TOKEN_ESTIMATES.SYSTEM_PROMPT_DEFAULT;
    
    if (this.systemPrompt) {
      const tokens = this.countTokens(this.systemPrompt);
      this.totalTokens += tokens; // Reset to just system prompt
    }
  }

  /**
   * Simple summarization using basic pattern matching
   * In production, use your actual LLM for this
   */
  async summarizeContent(content) {
    // This is a placeholder - in real implementation, 
    // you'd call your model here with a summary prompt
    
    // For now, extract key patterns
    const lines = content.split('\n\n').filter(l => l.length > 20);
    
    if (lines.length === 0) return 'No significant content to summarize';
    
    const summaries = [];
    
    for (const line of lines.slice(0, 10)) { // Summarize first 10 messages
      const firstLine = line.split('\n')[0];
      
      if (firstLine.length > 30) {
        summaries.push(firstLine.substring(0, 150).trim() + '...');
      } else {
        summaries.push(firstLine);
      }
    }
    
    return summaries.join('\n\n');
  }
}

// Export singleton
let instance = null;

function createContextManager(systemPrompt = '') {
  if (!instance) {
    instance = new ContextManager(systemPrompt);
  }
  return instance;
}

module.exports = {
  ContextManager,
  CONFIG,
  TOKEN_ESTIMATES,
  createContextManager,
};
