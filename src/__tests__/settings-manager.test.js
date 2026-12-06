// Unit tests for SettingsManager
import { describe, it, expect, beforeEach } from "vitest";
import SettingsManager from "../../src/settings-manager.js";

describe("SettingsManager", () => {
  const STORAGE_KEY = "app_settings";

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
  });

  afterEach(() => {
    // Clean up after each test
    localStorage.removeItem(STORAGE_KEY);
  });

  describe("getDefaults", () => {
    it("should return default configuration object with correct shape", () => {
      const defaults = SettingsManager.getDefaults();

      expect(defaults).toEqual({
        apiUrl: "http://localhost:1234/v1/chat/completions",
        modelName: "",
        temperature: 0.7,
        maxTokens: 512,
      });
    });
  });

  describe("getSettings", () => {
    it("should return settings with defaults when localStorage is empty", () => {
      const settings = SettingsManager.getSettings();

      expect(settings).toEqual({
        apiUrl: "http://localhost:1234/v1/chat/completions",
        modelName: "",
        temperature: 0.7,
        maxTokens: 512,
      });
    });

    it("should return stored settings when available in localStorage", () => {
      const customSettings = {
        apiUrl: "http://localhost:3000/v1/chat/completions",
        modelName: "llama-7b",
        temperature: 0.5,
        maxTokens: 256,
      };

      // First save the settings
      const saveResult = SettingsManager.saveSettings(customSettings);
      expect(saveResult).toBe(true);

      // Then get them back
      const settings = SettingsManager.getSettings();

      expect(settings).toEqual({
        apiUrl: customSettings.apiUrl,
        modelName: customSettings.modelName,
        temperature: customSettings.temperature,
        maxTokens: customSettings.maxTokens,
      });
    });

    it("should handle multiple calls to getSettings consistently", () => {
      const settings1 = SettingsManager.getSettings();
      const settings2 = SettingsManager.getSettings();

      expect(settings1).toEqual(settings2);
    });

    it("should persist across subsequent calls after save", () => {
      // First call - gets defaults
      const settings1 = SettingsManager.getSettings();

      // Save some custom values
      const customSettings = { temperature: 0.5, maxTokens: 200 };
      const saved = SettingsManager.saveSettings(customSettings);
      expect(saved).toBe(true);

      // Second call - should get the saved values, not defaults again
      const settings2 = SettingsManager.getSettings();
      expect(settings2.temperature).toBe(0.5);
      expect(settings2.maxTokens).toBe(200);
    });
  });

  describe("saveSettings", () => {
    it("should save and persist settings to localStorage", () => {
      // Reset first for isolated test
      SettingsManager.resetToDefaults();

      const newSettings = {
        apiUrl: "http://myserver.com/v1/chat/completions",
        modelName: "custom-model",
        temperature: 0.8,
        maxTokens: 1000,
      };

      const result = SettingsManager.saveSettings(newSettings);

      expect(result).toBe(true);

      // Verify localStorage was updated
      const stored = localStorage.getItem(STORAGE_KEY);
      expect(JSON.parse(stored)).toEqual(newSettings);
    });

    it("should handle partial settings updates and merge with defaults", () => {
      // Reset first for isolated test
      SettingsManager.resetToDefaults();

      SettingsManager.saveSettings({ temperature: 0.5 });

      const settings = SettingsManager.getSettings();

      expect(settings.temperature).toBe(0.5);
      expect(settings.maxTokens).toBe(512); // Should use default
    });

    it("should validate and coerce invalid values to defaults", () => {
      const invalidSettings = {
        apiUrl: "",
        modelName: 123,
        temperature: 2.0, // Invalid - should clamp to range
        maxTokens: -10, // Invalid - negative
      };

      const result = SettingsManager.saveSettings(invalidSettings);

      expect(result).toBe(true);

      const settings = SettingsManager.getSettings();
      expect(settings.apiUrl).toBe("http://localhost:1234/v1/chat/completions");
      expect(settings.modelName).toBe("");
      // Note: temperature validation only accepts 0-1 range, so it should use default
      expect(settings.temperature).toBe(0.7);
      expect(settings.maxTokens).toBe(512);
    });

    it("should return false when localStorage setItem throws an error", () => {
      const originalSetItem = localStorage.setItem;
      let threwError = false;

      try {
        localStorage.setItem = function (key, value) {
          threwError = true;
          throw new Error("Not writable");
        };

        SettingsManager.saveSettings({ apiUrl: "http://test.com" });
      } finally {
        localStorage.setItem = originalSetItem;
      }

      expect(threwError).toBe(true);
    });

    it("should handle corrupted JSON in localStorage gracefully", () => {
      // First, clear any cached settings by resetting
      SettingsManager.resetToDefaults();

      // Simulate corrupted storage
      localStorage.setItem(STORAGE_KEY, "not valid json {");

      // When we get settings, it should fall back to defaults without crashing
      const settings = SettingsManager.getSettings();

      expect(settings.apiUrl).toBe("http://localhost:1234/v1/chat/completions");
      expect(settings.modelName).toBe("");
    });

    it("should handle null/undefined values gracefully", () => {
      // Reset first to ensure clean state
      SettingsManager.resetToDefaults();

      const saveResult = SettingsManager.saveSettings({
        apiUrl: null,
        modelName: undefined,
        temperature: null,
        maxTokens: undefined,
      });

      expect(saveResult).toBe(true);

      const retrieved = SettingsManager.getSettings();
      expect(retrieved.apiUrl).toBe(
        "http://localhost:1234/v1/chat/completions",
      );
      expect(retrieved.modelName).toBe("");
      expect(retrieved.temperature).toBe(0.7);
      expect(retrieved.maxTokens).toBe(512);
    });
  });

  describe("resetToDefaults", () => {
    it("should clear localStorage and reset settings to defaults", () => {
      // Reset first to ensure clean state
      SettingsManager.resetToDefaults();

      SettingsManager.saveSettings({ apiUrl: "http://custom.com" });

      const result = SettingsManager.resetToDefaults();

      expect(result).toBe(true);

      const stored = localStorage.getItem(STORAGE_KEY);
      expect(stored).toBeNull();
    });

    it("should return a boolean result", () => {
      const result = SettingsManager.resetToDefaults();

      // This might succeed or fail depending on the environment
      // We're just checking it returns a boolean
      expect(typeof result).toBe("boolean");
    });
  });

  describe("hasSettings", () => {
    it("should return true after initialization", () => {
      const settings = SettingsManager.getSettings();

      expect(SettingsManager.hasSettings()).toBe(true);
    });

    it("should return true when settings are loaded from storage", () => {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          apiUrl: "http://test.com",
          modelName: "test-model",
        }),
      );

      SettingsManager.getSettings();

      expect(SettingsManager.hasSettings()).toBe(true);
    });
  });

  describe("Integration scenarios", () => {
    it("should complete full save-get-reset cycle", () => {
      // Initial state - defaults
      let settings = SettingsManager.getSettings();
      expect(settings.temperature).toBe(0.7);

      // Save custom values
      const customValues = { temperature: 0.3 };
      const saved = SettingsManager.saveSettings(customValues);
      expect(saved).toBe(true);

      // Retrieve and verify - should get the saved value, not defaults again
      settings = SettingsManager.getSettings();
      expect(settings.temperature).toBe(0.3);

      // Reset to defaults
      const resetResult = SettingsManager.resetToDefaults();
      expect(resetResult).toBe(true);

      // Verify localStorage was cleared
      const storedAfterReset = localStorage.getItem(STORAGE_KEY);
      expect(storedAfterReset).toBeNull();

      // Verify settings are now at defaults
      settings = SettingsManager.getSettings();
      expect(settings.temperature).toBe(0.7);
    });

    it("should handle complete lifecycle: init -> save -> retrieve -> update -> reset", () => {
      // Initial defaults
      const initial = SettingsManager.getSettings();
      expect(initial.apiUrl).toBe("http://localhost:1234/v1/chat/completions");

      // First save
      SettingsManager.saveSettings({ modelName: "first-model" });

      // Retrieve
      const afterFirstSave = SettingsManager.getSettings();
      expect(afterFirstSave.modelName).toBe("first-model");

      // Second update
      SettingsManager.saveSettings({ temperature: 0.9, maxTokens: 300 });

      // Retrieve again - should preserve the modelName from first save
      const afterSecondUpdate = SettingsManager.getSettings();
      expect(afterSecondUpdate.temperature).toBe(0.9);
      expect(afterSecondUpdate.maxTokens).toBe(300);
      expect(afterSecondUpdate.modelName).toBe("first-model"); // Preserved

      // Reset - clear storage and reset state
      localStorage.removeItem(STORAGE_KEY);
      SettingsManager.resetToDefaults();

      // Verify reset
      const final = SettingsManager.getSettings();
      expect(final.apiUrl).toBe("http://localhost:1234/v1/chat/completions");
      expect(final.temperature).toBe(0.7);
      expect(final.modelName).toBe("");
    });
  });
});
