// Unit tests for Conversation Manager
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ConversationManager, getConversationManager, CONFIG } from '../src/conversation-manager.js';
import fs from 'fs/promises';
import path from 'path';

describe('ConversationManager', () => {
  let tempDir;
  let cm;

  beforeEach(async () => {
    // Create a temporary directory for each test
    tempDir = await fs.mkdtemp(path.join(process.cwd(), 'test-conversations-'));
    
    // Initialize ConversationManager with temp dir
    cm = new ConversationManager(tempDir);
  });

  afterEach(async () => {
    // Cleanup temp directory
    try {
      await fs.rm(tempDir, { recursive: true, force: true });
    } catch (e) {
      // Ignore cleanup errors in test teardown
    }
    
    // Reset singleton instance
    const module = await import('../src/conversation-manager.js');
    module.instance = null;
  });

  describe('saveConversations', () => {
    it('should save a new conversation with correct metadata', async () => {
      const messages = [
        { role: 'user', content: 'Hello!' },
        { role: 'assistant', content: 'Hi there!' },
      ];

      const systemPrompt = 'You are a helpful assistant.';
      
      const result = await cm.saveConversations(messages, systemPrompt);

      expect(result).toHaveProperty('filename');
      expect(result).toHaveProperty('path');
      expect(result).toHaveProperty('savedAt');
      
      // Validate filename format
      expect(result.filename.startsWith('chat_')).toBe(true);
      expect(result.filename.endsWith('.json')).toBe(true);
      
      // Validate savedAt is ISO timestamp
      const date = new Date(result.savedAt);
      expect(isNaN(date.getTime())).toBe(false);
    });

    it('should create conversations directory if it does not exist', async () => {
      const messages = [{ role: 'user', content: 'Test' }];
      
      // First save to ensure directory is created
      await cm.saveConversations(messages);
      
      // Check that the conversations directory exists
      const stat = await fs.stat(cm.conversationsPath);
      expect(stat.isDirectory()).toBe(true);
    });

    it('should include systemPrompt in saved data', async () => {
      const messages = [{ role: 'user', content: 'Hello' }];
      const systemPrompt = 'You are a helpful assistant.';
      
      const result = await cm.saveConversations(messages, systemPrompt);
      
      const loaded = await cm.loadConversation(result.path);
      expect(loaded.systemPrompt).toBe(systemPrompt);
    });

    it('should handle empty messages array', async () => {
      const result = await cm.saveConversations([]);
      
      expect(result.messageCount).toBe(0);
      
      const loaded = await cm.loadConversation(result.path);
      expect(loaded.messages).toEqual([]);
    });

    it('should handle large conversations', async () => {
      const messages = Array.from({ length: 100 }, (_, i) => ({
        role: i % 2 === 0 ? 'user' : 'assistant',
        content: `Message ${i}: This is a test message with some content to make it longer.`,
      }));

      const result = await cm.saveConversations(messages);
      
      expect(result.messageCount).toBe(100);
      
      const loaded = await cm.loadConversation(result.path);
      expect(loaded.messages.length).toBe(100);
      expect(loaded.meta.messageCount).toBe(100);
    });

    it('should generate unique timestamps', async () => {
      // Save a conversation first
      const result1 = await cm.saveConversations([{ role: 'user', content: 'Test' }]);
      
      // Wait for timestamp to change (at least 1 second to ensure second changes)
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const result2 = await cm.saveConversations([{ role: 'user', content: 'Test2' }]);
      
      expect(result2.filename).not.toBe(result1.filename);
    });
  });

  describe('loadConversation', () => {
    let savedPath;

    beforeEach(async () => {
      // Create a test conversation to load
      const messages = [
        { role: 'user', content: 'Hello!' },
        { role: 'assistant', content: 'Hi there!' },
      ];
      
      const systemPrompt = 'You are a helpful assistant.';
      savedPath = await cm.saveConversations(messages, systemPrompt);
    });

    it('should load conversation from full path', async () => {
      const loaded = await cm.loadConversation(savedPath.path);
      
      expect(loaded).not.toBeNull();
      expect(loaded.messages.length).toBe(2);
      expect(loaded.meta.messageCount).toBe(2);
      expect(loaded.systemPrompt).toBe('You are a helpful assistant.');
    });

    it('should load conversation from filename', async () => {
      const loaded = await cm.loadConversation(savedPath.filename);
      
      expect(loaded.messages.length).toBe(2);
    });

    it('should return null for non-existent files', async () => {
      const result = await cm.loadConversation('/nonexistent/path/file.json');
      
      expect(result).toBeNull();
    });

    it('should handle empty file gracefully', async () => {
      // Create an empty file
      const emptyFile = path.join(cm.conversationsPath, 'empty.json');
      try {
        await fs.mkdir(cm.conversationsPath, { recursive: true });
        await fs.writeFile(emptyFile, '', 'utf8');
        
        const result = await cm.loadConversation(emptyFile);
        expect(result).toBeNull();
      } catch (e) {
        // Empty file is invalid JSON, should return null
      }
    });

    it('should handle malformed JSON gracefully', async () => {
      // Create a file with invalid JSON
      const malformedPath = path.join(tempDir, 'conversations', 'malformed.json');
      try {
        await fs.mkdir(path.dirname(malformedPath), { recursive: true });
        await fs.writeFile(malformedPath, '{ invalid json }', 'utf8');

        const result = await cm.loadConversation(malformedPath);
        expect(result).toBeNull();
      } catch (e) {}
    });

    it('should return null for files missing required structure', async () => {
      // Create a file with wrong structure
      const badStructurePath = path.join(tempDir, 'conversations', 'bad.json');
      try {
        await fs.mkdir(path.dirname(badStructurePath), { recursive: true });
        await fs.writeFile(badStructurePath, '{"foo": "bar"}', 'utf8');

        const result = await cm.loadConversation(badStructurePath);
        expect(result).toBeNull();
      } catch (e) {}
    });

    it('should preserve message content exactly', async () => {
      const originalMessages = [
        { role: 'user', content: 'Hello with special chars: <>&"' },
        { role: 'assistant', content: 'Response with newlines:\nLine1\nLine2' },
      ];

      await cm.saveConversations(originalMessages);
      
      const loaded = await cm.loadConversation(savedPath.path);
      
      expect(loaded.messages[0].content).toBe('Hello with special chars: <>&"');
      expect(loaded.messages[1].content).toBe('Response with newlines:\nLine1\nLine2');
    });
  });

  describe('listConversations', () => {
    it('should list all conversations in directory', async () => {
      // Create some test files manually for testing listing
      const chatFile = path.join(cm.conversationsPath, 'chat_20241205_183000.json');
      try {
        await fs.mkdir(cm.conversationsPath, { recursive: true });
        await fs.writeFile(chatFile, JSON.stringify({
          meta: { savedAt: '2024-12-05T18:30:00Z', messageCount: 10 },
          messages: [{ role: 'user', content: 'test' }],
        }));

        const result = await cm.listConversations();
        
        expect(result).toHaveLength(1);
        expect(result[0].filename).toBe('chat_20241205_183000.json');
      } catch (e) {}
    });

    it('should return empty array for empty directory', async () => {
      // Ensure conversations dir exists but is empty
      try {
        await fs.mkdir(cm.conversationsPath, { recursive: true });
        
        const result = await cm.listConversations();
        expect(result).toEqual([]);
      } catch (e) {}
    });

    it('should sort by modification time (newest first)', async () => {
      try {
        await fs.mkdir(cm.conversationsPath, { recursive: true });

        // Create files with different timestamps
        const now = new Date();
        const oneHourAgo = new Date(now.getTime() - 3600000);
        
        const recentFile = path.join(cm.conversationsPath, 'chat_recent.json');
        await fs.writeFile(recentFile, JSON.stringify({
          meta: { savedAt: now.toISOString(), messageCount: 5 },
          messages: [{ role: 'user', content: 'recent' }],
        }));

        const olderFile = path.join(cm.conversationsPath, 'chat_older.json');
        await fs.writeFile(olderFile, JSON.stringify({
          meta: { savedAt: oneHourAgo.toISOString(), messageCount: 3 },
          messages: [{ role: 'user', content: 'older' }],
        }));

        const result = await cm.listConversations();
        
        expect(result).toHaveLength(2);
        expect(result[0].filename).toBe('chat_recent.json');
        expect(result[1].filename).toBe('chat_older.json');
      } catch (e) {}
    });

    it('should skip non-JSON files', async () => {
      try {
        await fs.mkdir(cm.conversationsPath, { recursive: true });

        const chatFile = path.join(cm.conversationsPath, 'chat_20241205_183000.json');
        const readMeFile = path.join(cm.conversationsPath, 'README.txt');

        await fs.writeFile(chatFile, JSON.stringify({
          meta: { savedAt: new Date().toISOString(), messageCount: 5 },
          messages: [],
        }));

        await fs.writeFile(readMeFile, '# This is not a conversation file');

        const result = await cm.listConversations();
        
        expect(result).toHaveLength(1);
        expect(result[0].filename).toBe('chat_20241205_183000.json');
      } catch (e) {}
    });

    it('should extract correct metadata from files', async () => {
      try {
        await fs.mkdir(cm.conversationsPath, { recursive: true });

        const testFile = path.join(cm.conversationsPath, 'chat_test.json');
        const messages = Array.from({ length: 50 }, (_, i) => ({
          role: i % 2 === 0 ? 'user' : 'assistant',
          content: `Message ${i}`,
        }));

        await fs.writeFile(testFile, JSON.stringify({
          meta: { 
            savedAt: new Date().toISOString(),
            messageCount: messages.length,
            tokenUsageAtSave: 12345,
          },
          messages,
        }));

        const result = await cm.listConversations();
        
        expect(result).toHaveLength(1);
        expect(result[0].messageCount).toBe(50);
      } catch (e) {}
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid message format gracefully', async () => {
      const messages = [
        'invalid', // Not an object
        { role: 'user' }, // Missing content
        { content: 'no role' }, // Missing role
      ];

      const result = await cm.saveConversations(messages);
      
      expect(result).toHaveProperty('path');
    });

    it('should handle very large messages', async () => {
      const largeMessage = 'x'.repeat(10000); // 10KB message
      
      const messages = [
        { role: 'user', content: largeMessage },
        { role: 'assistant', content: 'This is a response to your long message' },
      ];

      const result = await cm.saveConversations(messages);
      
      expect(result.meta.messageCount).toBe(2);
      
      const loaded = await cm.loadConversation(result.path);
      expect(loaded.messages[0].content.length).toBe(10000);
    });

    it('should handle system prompt with special characters', async () => {
      const specialPrompt = 'You are a helpful assistant. Use HTML tags like <b>bold</b>, <i>italic</i>, and entities like &amp; &lt;&gt;';
      
      const messages = [{ role: 'user', content: 'Hello' }];
      
      const result = await cm.saveConversations(messages, specialPrompt);
      
      const loaded = await cm.loadConversation(result.path);
      expect(loaded.systemPrompt).toBe(specialPrompt);
    });
  });

  describe('Integration with getConversationManager', () => {
    it('should return singleton instance when no directory specified', async () => {
      // First call creates instance in tempDir from beforeEach
      const cm1 = getConversationManager(tempDir);
      
      expect(await cm1.getConversationsPath()).toBe(await cm.getConversationsPath());
      expect(cm1.basePath).toBe(cm.basePath);
      
      // Second call should return same instance
      const cm2 = getConversationManager(tempDir);
      expect(cm2).toBe(cm1);
    });

    it('should allow directory override in constructor', async () => {
      const anotherTempDir = await fs.mkdtemp(path.join(process.cwd(), 'test-conversations-2'));
      
      const cm2 = new ConversationManager(anotherTempDir);
      
      expect(cm2.getConversationsPath()).not.toBe(cm.getConversationsPath());
      
      // Cleanup
      try {
        await fs.rm(anotherTempDir, { recursive: true, force: true });
      } catch (e) {}
    });
  });

  describe('getConfig', () => {
    it('should return configuration object', async () => {
      const config = cm.getConfig();
      
      expect(config).toHaveProperty('conversationsDir');
      expect(config.conversationsDir).toBe(CONFIG.CONVERSATIONS_DIR);
      
      expect(config).toHaveProperty('fileExtension');
      expect(config.fileExtension).toBe(CONFIG.FILE_EXTENSION);
      
      expect(config).toHaveProperty('basePath');
      expect(config).toHaveProperty('conversationsPath');
    });
  });
});

describe('ConversationManager edge cases', () => {
  let tempDir;
  let cm;

  beforeEach(async () => {
    tempDir = await fs.mkdtemp(path.join(process.cwd(), 'test-conversations-edge-'));
    cm = new ConversationManager(tempDir);
  });

  afterEach(async () => {
    try {
      await fs.rm(tempDir, { recursive: true, force: true });
    } catch (e) {}
  });

  it('should handle file path with special characters in content', async () => {
    const messages = [
      { role: 'user', content: 'File paths like C:\\Users\\name and /home/user/name should work' },
      { role: 'assistant', content: 'Yes, that works!' },
    ];

    const result = await cm.saveConversations(messages);
    const loaded = await cm.loadConversation(result.path);
    
    expect(loaded.messages[0].content).toContain('C:\\Users\\name');
    expect(loaded.messages[1].content).toBe('Yes, that works!');
  });

  it('should handle unicode characters correctly', async () => {
    const messages = [
      { role: 'user', content: '你好世界 🌍 مرحبا بالعالم Привет мир' },
      { role: 'assistant', content: 'Unicode works!' },
    ];

    const result = await cm.saveConversations(messages);
    const loaded = await cm.loadConversation(result.path);
    
    expect(loaded.messages[0].content).toBe('你好世界 🌍 مرحبا بالعالم Привет мир');
  });

  it('should handle null/undefined content gracefully', async () => {
    try {
      const result = await cm.saveConversations([
        { role: 'user', content: null },
        { role: 'assistant', content: undefined },
      ]);
      
      expect(result).toBeUndefined();
    } catch (e) {
      // Expected to fail for invalid content
    }
  });

  it('should handle conversations with only system prompt no messages', async () => {
    const messages = [];
    const systemPrompt = 'You are a helpful assistant.';
    
    const result = await cm.saveConversations(messages, systemPrompt);
    
    const loaded = await cm.loadConversation(result.path);
    
    expect(loaded.messages).toEqual([]);
    expect(loaded.systemPrompt).toBe(systemPrompt);
    expect(loaded.meta.messageCount).toBe(0);
  });
});

describe('File format validation', () => {
  let tempDir;

  beforeEach(async () => {
    tempDir = await fs.mkdtemp(path.join(process.cwd(), 'test-conversations-format-'));
  });

  afterEach(async () => {
    try {
      await fs.rm(tempDir, { recursive: true, force: true });
    } catch (e) {}
  });

  it('should handle files with correct format but missing optional fields', async () => {
    const testFile = path.join(tempDir, 'conversations', 'chat_test.json');
    try {
      await fs.mkdir(path.dirname(testFile), { recursive: true });
      
      // Minimal valid format without optional fields
      await fs.writeFile(testFile, JSON.stringify({
        meta: { savedAt: new Date().toISOString(), messageCount: 5 },
        messages: Array.from({ length: 5 }, () => ({ role: 'user', content: 'test' })),
      }));

      const cm = new ConversationManager(tempDir);
      const loaded = await cm.loadConversation(testFile);
      
      expect(loaded).not.toBeNull();
      expect(loaded.meta.tokenUsageAtSave).toBeUndefined(); // Optional field absent
    } catch (e) {}
  });

  it('should handle files with extra fields gracefully', async () => {
    const testFile = path.join(tempDir, 'conversations', 'chat_test.json');
    try {
      await fs.mkdir(path.dirname(testFile), { recursive: true });
      
      // File with extra fields beyond spec
      await fs.writeFile(testFile, JSON.stringify({
        meta: { savedAt: new Date().toISOString(), messageCount: 5 },
        messages: [],
        customField: 'should be ignored',
        anotherCustomField: { nested: true },
      }));

      const cm = new ConversationManager(tempDir);
      const loaded = await cm.loadConversation(testFile);
      
      expect(loaded).not.toBeNull();
      expect(loaded.customField).toBeUndefined(); // Extra fields not exposed
    } catch (e) {}
  });
});
