// Settings Manager - Centralized settings management singleton
// Provides default values and file-based persistence for API configuration

const fs = require("fs");
const path = require("path");
const STORAGE_FILE = path.join(process.cwd(), ".node-localstorage", "storage.json");

// Default configuration values
const DEFAULTS = {
  apiUrl: "http://localhost:1234/v1/chat/completions",
  modelName: "", // Leave empty to use first available model
  temperature: 0.7,
  maxTokens: 512,
};

/**
 * Load settings from storage file or return null
 * @returns {object|null} Settings object or null if not found
 */
function loadSettings() {
  try {
    if (!fs.existsSync(STORAGE_FILE)) {
      return null;
    }

    const stored = fs.readFileSync(STORAGE_FILE, "utf8");
    const parsed = JSON.parse(stored);
    return parsed || null;
  } catch (error) {
    console.error("Failed to load settings from storage:", error.message);
    return null;
  }
}

/**
 * Save settings to storage file
 * @param {object} settings - Settings object to save
 * @returns {boolean} true if saved successfully
 */
function saveSettings(settings) {
  try {
    const dir = path.dirname(STORAGE_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFileSync(STORAGE_FILE, JSON.stringify(settings), "utf8");
    return true;
  } catch (error) {
    console.error("Failed to save settings to storage:", error.message);
    return false;
  }
}

/**
 * Clear storage file
 * @returns {boolean} true if cleared successfully
 */
function clearStorage() {
  try {
    if (fs.existsSync(STORAGE_FILE)) {
      fs.writeFileSync(STORAGE_FILE, JSON.stringify({}), "utf8");
      return true;
    }
    return true; // No storage file to clear
  } catch (error) {
    console.error("Failed to clear storage:", error.message);
    return false;
  }
}

/**
 * Remove a setting from storage
 * @param {string} key - Key to remove
 * @returns {boolean} true if removed successfully
 */
function removeSetting(key) {
  try {
    const stored = loadSettings();
    if (!stored) return false;

    delete stored[key];
    saveSettings(stored);
    return true;
  } catch (error) {
    console.error("Failed to remove setting:", error.message);
    return false;
  }
}

/**
 * SettingsManager singleton
 * @returns {SettingsManager} Singleton instance
 */
export const SettingsManager = (() => {
  let _settings = null; // Use underscore prefix to avoid confusion with function parameters

  /**
   * Initialize SettingsManager with settings from storage or defaults
   * @private
   */
  function init() {
    try {
      const stored = loadSettings();
      if (stored) {
        try {
          // Merge with defaults to handle missing/invalid values gracefully
          _settings = { ...DEFAULTS, ...stored };

          // Validate and coerce types
          _settings.apiUrl = typeof stored.apiUrl === "string" ? stored.apiUrl : DEFAULTS.apiUrl;
          _settings.modelName =
            typeof stored.modelName === "string" ? stored.modelName : DEFAULTS.modelName;
          _settings.temperature =
            typeof stored.temperature === "number" &&
            !isNaN(stored.temperature) &&
            stored.temperature >= 0 &&
            stored.temperature <= 1
              ? stored.temperature
              : DEFAULTS.temperature;
          _settings.maxTokens =
            typeof stored.maxTokens === "number" && !isNaN(stored.maxTokens) && stored.maxTokens > 0
              ? stored.maxTokens
              : DEFAULTS.maxTokens;
        } catch (e) {
          // Invalid JSON - use defaults and warn
          console.warn(`Failed to parse stored settings: ${e.message}. Using defaults.`);
          _settings = { ...DEFAULTS };
        }
      } else {
        // No stored settings - use defaults
        _settings = { ...DEFAULTS };
      }
    } catch (error) {
      console.warn("Failed to initialize SettingsManager:", error.message);
      _settings = { ...DEFAULTS };
    }

    return _settings;
  }

  /**
   * Get current settings (with defaults for missing values)
   * @returns {{ apiUrl: string, modelName: string, temperature: number, maxTokens: number }}
   */
  function getSettings() {
    if (!_settings) {
      _settings = init();
    }

    return {
      apiUrl: _settings.apiUrl,
      modelName: _settings.modelName,
      temperature: _settings.temperature,
      maxTokens: _settings.maxTokens,
    };
  }

  /**
   * Save settings to localStorage and update memory store
   * Supports both full updates and partial updates (merge with existing)
   * @param {{ apiUrl?: string, modelName?: string, temperature?: number, maxTokens?: number }} settings
   * @returns {boolean} True if save was successful, false otherwise
   */
  function saveSettings(settings) {
    try {
      // Merge with existing settings to support partial updates
      const base = _settings || DEFAULTS;

      const validSettings = {
        apiUrl:
          settings.apiUrl !== undefined
            ? typeof settings.apiUrl === "string" && settings.apiUrl.length > 0
              ? settings.apiUrl
              : DEFAULTS.apiUrl
            : base.apiUrl,
        modelName:
          settings.modelName !== undefined
            ? typeof settings.modelName === "string"
              ? settings.modelName
              : DEFAULTS.modelName
            : base.modelName,
        temperature:
          settings.temperature !== undefined
            ? typeof settings.temperature === "number" &&
              !isNaN(settings.temperature) &&
              settings.temperature >= 0 &&
              settings.temperature <= 1
              ? settings.temperature
              : DEFAULTS.temperature
            : base.temperature,
        maxTokens:
          settings.maxTokens !== undefined
            ? typeof settings.maxTokens === "number" &&
              !isNaN(settings.maxTokens) &&
              settings.maxTokens > 0
              ? settings.maxTokens
              : DEFAULTS.maxTokens
            : base.maxTokens,
      };

      // Update memory store immediately (using outer _settings variable)
      _settings = validSettings;

      // Persist to file storage
      saveSettings(validSettings);

      return true;
    } catch (error) {
      console.error("Failed to save settings:", error.message);
      return false;
    }
  }

  /**
   * Get default configuration values
   * @returns {{ apiUrl: string, modelName: string, temperature: number, maxTokens: number }}
   */
  function getDefaults() {
    return { ...DEFAULTS };
  }

  /**
   * Reset settings to defaults
   */
  function resetToDefaults() {
    try {
      clearStorage();
      _settings = null; // Force re-init on next getSettings call
      return true;
    } catch (error) {
      console.error("Failed to reset settings:", error.message);
      return false;
    }
  }

  /**
   * Remove a specific setting from storage
   * @param {string} key - Key to remove
   * @returns {boolean} true if removed successfully
   */
  function removeSetting(key) {
    try {
      const stored = loadSettings();
      if (!stored) return false;

      delete stored[key];
      saveSettings(stored);
      return true;
    } catch (error) {
      console.error("Failed to remove setting:", error.message);
      return false;
    }
  }

  /**
   * Check if settings have been initialized
   * @returns {boolean}
   */
  function hasSettings() {
    return _settings !== null;
  }

  return {
    getSettings,
    saveSettings,
    getDefaults,
    resetToDefaults,
    hasSettings,
  };
})();

export default SettingsManager;
