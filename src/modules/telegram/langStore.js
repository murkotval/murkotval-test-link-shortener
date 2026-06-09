const fs = require('fs');
const path = require('path');

const STORE_PATH = path.join(__dirname, '..', '..', '..', 'data', 'user-languages.json');

function ensureStoreDir() {
  const dir = path.dirname(STORE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function loadStore() {
  ensureStoreDir();
  if (!fs.existsSync(STORE_PATH)) {
    return {};
  }
  try {
    const data = fs.readFileSync(STORE_PATH, 'utf8');
    return JSON.parse(data);
  } catch {
    return {};
  }
}

function saveStore(store) {
  ensureStoreDir();
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2));
}

function getLanguage(chatId) {
  const store = loadStore();
  return store[String(chatId)] || null;
}

function setLanguage(chatId, lang) {
  const store = loadStore();
  store[String(chatId)] = lang;
  saveStore(store);
}

function hasLanguage(chatId) {
  const store = loadStore();
  return String(chatId) in store;
}

module.exports = {
  getLanguage,
  setLanguage,
  hasLanguage,
};
