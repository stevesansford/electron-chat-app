// Setup localStorage for Node.js tests

let storage;

beforeEach(() => {
  // Create a simple localStorage mock
  storage = {
    _data: {},

    getItem(key) {
      return this._data[key] || null;
    },

    setItem(key, value) {
      this._data[key] = String(value);
    },

    removeItem(key) {
      delete this._data[key];
    },

    clear() {
      this._data = {};
    },
  };

  // Inject into global object
  global.localStorage = storage;
});

afterEach(() => {
  // Clean up after tests - just clear the mock storage
  if (storage && storage.clear) {
    storage.clear();
  }
});
