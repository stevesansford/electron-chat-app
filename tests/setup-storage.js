// Setup for Vitest localStorage emulation using file-based storage
import { beforeAll, afterAll } from "vitest";
import fs from "fs";
import path from "path";

const STORAGE_FILE = ".node-localstorage/storage.json";
let currentStorageFile = null;

beforeAll(() => {
  // Create storage directory if it doesn't exist
  const storageDir = path.dirname(STORAGE_FILE);
  if (!fs.existsSync(storageDir)) {
    fs.mkdirSync(storageDir, { recursive: true });
  }

  // Write an empty object to start fresh
  fs.writeFileSync(STORAGE_FILE, JSON.stringify({}), "utf8");
});

afterAll(() => {
  // Clean up storage file after tests
  if (currentStorageFile && fs.existsSync(currentStorageFile)) {
    fs.unlinkSync(currentStorageFile);
  }

  // Clean up parent directory
  const storageDir = path.dirname(STORAGE_FILE);
  try {
    fs.rmdirSync(storageDir, { recursive: true });
  } catch (e) {
    // Ignore if can't remove dir
  }
});

// Helper to create a new storage file for each test that needs clearing
export function createStorageFile() {
  currentStorageFile = STORAGE_FILE;
}

// Helper to clear storage (equivalent to localStorage.clear())
export function clearStorage() {
  if (!currentStorageFile) return;
  fs.writeFileSync(currentStorageFile, JSON.stringify({}), "utf8");
}

// Helper to get storage value
export function getStorage(key) {
  if (!currentStorageFile || !fs.existsSync(currentStorageFile)) return null;
  try {
    const data = JSON.parse(fs.readFileSync(currentStorageFile, "utf8"));
    return data[key] || null;
  } catch (e) {
    return null;
  }
}

// Helper to set storage value
export function setStorage(key, value) {
  if (!currentStorageFile) return false;
  try {
    const data = JSON.parse(fs.readFileSync(currentStorageFile, "utf8")) || {};
    data[key] = value;
    fs.writeFileSync(currentStorageFile, JSON.stringify(data), "utf8");
    return true;
  } catch (e) {
    return false;
  }
}

// Helper to remove storage item
export function removeStorage(key) {
  if (!currentStorageFile) return false;
  try {
    const data = JSON.parse(fs.readFileSync(currentStorageFile, "utf8")) || {};
    delete data[key];
    fs.writeFileSync(currentStorageFile, JSON.stringify(data), "utf8");
    return true;
  } catch (e) {
    return false;
  }
}
