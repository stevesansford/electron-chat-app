/**
 * Conversation Manager - Manages persistence of conversations to disk
 *
 * Provides:
 * - Save current conversation history to JSON file with metadata
 * - Load conversations from saved files
 * - List saved conversations for sidebar UI
 */

const fs = require("fs/promises");
const path = require("path");

// Configuration
const CONFIG = {
  CONVERSATIONS_DIR: "conversations",
  FILE_EXTENSION: "json",
  FILE_FORMAT: "chat_YYYYMMDD_HHMMSS", // e.g., chat_20241205_183000.json
};

/**
 * Conversation Manager class for persisting conversations to disk
 */
class ConversationManager {
  constructor(directoryPath = null) {
    /**
     * Base directory for storing conversation files.
     * If null, uses the current working directory.
     * @type {string|null}
     */
    this.basePath = directoryPath || process.cwd();

    /**
     * Full path to the conversations directory
     * @type {string}
     */
    this.conversationsPath = path.join(this.basePath, CONFIG.CONVERSATIONS_DIR);
  }

  /**
   * Get or create the conversations directory
   * @returns {Promise<string>} Path to conversations directory
   */
  async getConversationsPath() {
    try {
      // Try to stat the directory first
      await fs.access(this.conversationsPath, fs.constants.R_OK | fs.constants.W_OK);
      return this.conversationsPath;
    } catch (err) {
      // Directory doesn't exist or is not accessible, create it
      try {
        await fs.mkdir(this.conversationsPath, { recursive: true });
        return this.conversationsPath;
      } catch (createErr) {
        console.error("Failed to create conversations directory:", createErr.message);
        throw new Error(`Unable to access conversations directory: ${createErr.message}`);
      }
    }
  }

  /**
   * Generate a filename for a new conversation save
   * @returns {string} Filename in format chat_YYYYMMDD_HHMMSS.json
   */
  _generateFilename() {
    const now = new Date();
    // Format: chat_YYYYMMDD_HHMMSS.json (e.g., chat_20261209_143000.json)
    const timestamp = now
      .toISOString()
      .replace(/\.[^T]$/, "")
      .split(".")[0]; // Get YYYY-MM-DDTHH:mm:ss.sss -> YYYY-MM-DDTHH:mm:ss
    const dateParts = timestamp.replace("T", "-").split("-"); // ['2026', '12', '09']
    const timeParts = timestamp.split("T")[1].slice(0, 8).replace(":", ""); // '143000'
    const filename = `chat_${dateParts.join("")}_${timeParts}.${CONFIG.FILE_EXTENSION}`;

    return filename;
  }

  /**
   * Build the full filepath for a conversation
   * @param {string} filename - Filename without extension or with timestamp format
   * @returns {string} Full filepath
   */
  _buildPath(filename) {
    return path.join(this.conversationsPath, filename);
  }

  /**
   * Extract metadata from a saved conversation file
   * @param {string} content - Raw file content
   * @param {string} filepath - Full path to the file
   * @returns {object|null} Metadata object or null if parsing fails
   */
  _parseMetadata(content, filepath) {
    try {
      const data = JSON.parse(content);

      if (!data.meta && !Array.isArray(data.messages)) {
        console.warn(`Invalid conversation format at ${filepath}: missing meta or messages`);
        return null;
      }

      return {
        savedAt: data.meta?.savedAt || new Date().toISOString(),
        messageCount: Array.isArray(data.messages) ? data.messages.length : 0,
        tokenUsageAtSave: data.meta?.tokenUsageAtSave || undefined,
      };
    } catch (e) {
      console.warn(`Failed to parse conversation file ${filepath}:`, e.message);
      return null;
    }
  }

  /**
   * Save current conversation history to a file
   *
   * @param {Array<Object>} messages - Array of message objects with role and content
   * @param {string} systemPrompt - Optional system prompt that was used
   * @returns {object} Object containing filename, path, and savedAt timestamp
   *
   * @example
   * const result = await conversationManager.saveConversations([
   *   { role: 'user', content: 'Hello!' },
   *   { role: 'assistant', content: 'Hi there!' }
   * ], 'You are a helpful assistant.');
   * // { filename: 'chat_20241205_183000.json', path: '/path/to/conversations/chat_20241205_183000.json', savedAt: '2024-12-05T18:30:00Z' }
   */
  async saveConversations(messages, systemPrompt = "") {
    try {
      // Ensure we can write to the directory
      await this.getConversationsPath();

      const filename = this._generateFilename();
      const filepath = this._buildPath(filename);

      // Build conversation data with metadata
      const conversationData = {
        meta: {
          savedAt: new Date().toISOString(),
          messageCount: messages.length,
          systemPromptLength: systemPrompt.length > 0 ? systemPrompt.length : undefined,
        },
        systemPrompt: systemPrompt || undefined,
        messages: Array.isArray(messages) ? messages : [],
      };

      // Write to file with pretty formatting for readability
      const content = JSON.stringify(conversationData, null, 2);

      await fs.writeFile(filepath, content, "utf8");

      return {
        filename,
        path: filepath,
        savedAt: conversationData.meta.savedAt,
        messageCount: conversationData.messages.length,
        meta: {
          savedAt: conversationData.meta.savedAt,
          messageCount: conversationData.messages.length,
          tokenUsageAtSave: conversationData.meta.tokenUsageAtSave || 0,
        },
      };
    } catch (error) {
      console.error("Failed to save conversations:", error.message);
      throw new Error(`Unable to save conversation: ${error.message}`);
    }
  }

  /**
   * Load a conversation from a saved file
   *
   * @param {string} filepath - Full path or filename of the conversation to load
   * @returns {object|null} Conversation data including messages and metadata, or null if not found
   *
   * @example
   * const conv = await conversationManager.loadConversation('conversations/chat_20241205_183000.json');
   * // {
   * //   messages: [...],
   * //   meta: { savedAt: '...', messageCount: 47, tokenUsageAtSave: 28934 },
   * //   systemPrompt: 'You are a helpful assistant'
   * // } || null
   */
  async loadConversation(filepath) {
    try {
      // Resolve to absolute path if relative
      // If it looks like just a filename (no path separator and ends with .json), join with conversationsPath
      const isFilenameOnly =
        !path.sep.includes(filepath[path.length - 2]) && filepath.endsWith(CONFIG.FILE_EXTENSION);
      const resolvedPath = path.isAbsolute(filepath)
        ? filepath
        : isFilenameOnly
          ? path.join(this.conversationsPath, filepath)
          : path.join(this.basePath, filepath);

      // Check if file exists first for better error messages
      try {
        await fs.access(resolvedPath, fs.constants.R_OK);
      } catch (err) {
        return null;
      }

      // Read and parse the file
      const content = await fs.readFile(resolvedPath, "utf8");
      const metadata = this._parseMetadata(content, resolvedPath);

      if (!metadata) {
        return null;
      }

      const data = JSON.parse(content);

      return {
        messages: Array.isArray(data.messages) ? data.messages : [],
        meta: {
          savedAt: metadata.savedAt,
          messageCount: metadata.messageCount,
          tokenUsageAtSave: metadata.tokenUsageAtSave,
        },
        systemPrompt: data.systemPrompt || undefined,
      };
    } catch (error) {
      // If file doesn't exist or can't be read/parsed, return null gracefully
      console.warn(`Failed to load conversation from ${filepath}:`, error.message);
      return null;
    }
  }

  /**
   * List all saved conversations in the directory
   *
   * @param {string} directoryPath - Path to search (defaults to conversations directory)
   * @returns {Array<Object>} Array of conversation metadata objects
   *
   * @example
   * const list = await conversationManager.listConversations();
   * // [
   * //   { filename: 'chat_20241205_183000.json', fullPath: '/path/to/conversations/...', modifiedAt: '2024-12-05T18:30:00Z', messageCount: 47 },
   * //   ...
   * // ]
   */
  async listConversations(directoryPath = null) {
    try {
      const searchPath = directoryPath || this.conversationsPath;

      // Check if the directory exists and is accessible
      try {
        await fs.access(searchPath, fs.constants.R_OK | fs.constants.X_OK);
      } catch (err) {
        console.warn(
          `Cannot list conversations in ${searchPath}: directory does not exist or is not accessible`
        );
        return [];
      }

      // Read directory entries
      const entries = await fs.readdir(searchPath, { withFileTypes: true });

      // Filter for JSON files and sort by modification time (newest first)
      const conversationFiles = entries
        .filter((entry) => entry.isFile() && entry.name.endsWith(`.${CONFIG.FILE_EXTENSION}`))
        .sort((a, b) => {
          return b.mtimeMs - a.mtimeMs; // Newest first
        });

      // Build metadata for each file
      const conversations = [];

      for (const file of conversationFiles) {
        try {
          const filename = file.name;
          const fullPath = path.join(searchPath, filename);

          // Read file to extract metadata (message count from actual content)
          const content = await fs.readFile(fullPath, "utf8");
          const metadata = this._parseMetadata(content, fullPath);

          if (metadata) {
            conversations.push({
              filename: filename,
              fullPath: fullPath,
              modifiedAt: file.mtime.toISOString(),
              messageCount: metadata.messageCount,
            });
          }
        } catch (readError) {
          // Skip files that can't be read
          console.warn(`Skipping unreadable file ${file.name}:`, readError.message);
        }
      }

      return conversations;
    } catch (error) {
      console.error("Failed to list conversations:", error.message);
      throw new Error(`Unable to list conversations: ${error.message}`);
    }
  }

  /**
   * Delete a conversation file
   *
   * @param {string} filepath - Path or filename of conversation to delete
   * @returns {Promise<boolean>} true if deleted successfully
   */
  async deleteConversation(filepath) {
    try {
      const resolvedPath = path.isAbsolute(filepath) ? filepath : this._buildPath(filepath);

      await fs.unlink(resolvedPath);

      return true;
    } catch (error) {
      if (error.code === "ENOENT") {
        console.warn(`Conversation file not found: ${filepath}`);
        return false;
      }

      console.error("Failed to delete conversation:", error.message);
      throw new Error(`Unable to delete conversation: ${error.message}`);
    }
  }

  /**
   * Get the conversations directory path
   * @returns {string} Full path to conversations directory
   */
  getDirectoryPath() {
    return this.conversationsPath;
  }

  /**
   * Get configuration options
   * @returns {object} Configuration object
   */
  getConfig() {
    return {
      conversationsDir: CONFIG.CONVERSATIONS_DIR,
      fileExtension: CONFIG.FILE_EXTENSION,
      fileFormat: CONFIG.FILE_FORMAT,
      basePath: this.basePath,
      conversationsPath: this.conversationsPath,
    };
  }
}

// Export singleton map keyed by directory path for proper instance management
const instances = new Map();

function getConversationManager(directoryPath = null) {
  // If directory path is provided, use it as the key
  const key = directoryPath || String(process.cwd());

  // Return cached instance if it exists for this directory
  if (instances.has(key)) {
    return instances.get(key);
  }

  // Otherwise create and cache a new instance
  const manager = new ConversationManager(directoryPath);
  instances.set(key, manager);
  return manager;
}

module.exports = {
  ConversationManager,
  CONFIG,
  getConversationManager,
};
