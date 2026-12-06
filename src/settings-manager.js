// Settings Manager - Centralized settings management singleton
// Provides default values and localStorage persistence for API configuration

const STORAGE_KEY = "app_settings";

// Default configuration values
const DEFAULTS = {
  apiUrl: "http://localhost:1234/v1/chat/completions",
  modelName: "", // Leave empty to use first available model
  temperature: 0.7,
  maxTokens: 512,
};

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
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          // Merge with defaults to handle missing/invalid values gracefully
          _settings = { ...DEFAULTS, ...parsed };

          // Validate and coerce types
          _settings.apiUrl =
            typeof parsed.apiUrl === "string" ? parsed.apiUrl : DEFAULTS.apiUrl;
          _settings.modelName =
            typeof parsed.modelName === "string"
              ? parsed.modelName
              : DEFAULTS.modelName;
          _settings.temperature =
            typeof parsed.temperature === "number" &&
            !isNaN(parsed.temperature) &&
            parsed.temperature >= 0 &&
            parsed.temperature <= 1
              ? parsed.temperature
              : DEFAULTS.temperature;
          _settings.maxTokens =
            typeof parsed.maxTokens === "number" &&
            !isNaN(parsed.maxTokens) &&
            parsed.maxTokens > 0
              ? parsed.maxTokens
              : DEFAULTS.maxTokens;
        } catch (e) {
          // Invalid JSON - use defaults and warn
          console.warn(
            `Failed to parse stored settings: ${e.message}. Using defaults.`,
          );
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

      // Persist to localStorage
      localStorage.setItem(STORAGE_KEY, JSON.stringify(validSettings));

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
      localStorage.removeItem(STORAGE_KEY);
      _settings = null; // Force re-init on next getSettings call
      return true;
    } catch (error) {
      console.error("Failed to reset settings:", error.message);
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
