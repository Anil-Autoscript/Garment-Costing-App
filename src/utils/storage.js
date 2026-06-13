import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS, ADMIN_PASSWORD_KEY, DEFAULT_PASSWORD } from '../data/masterData';

export async function storageGet(key, defaultValue) {
  try {
    const val = await AsyncStorage.getItem(key);
    return val !== null ? JSON.parse(val) : defaultValue;
  } catch {
    return defaultValue;
  }
}

export async function storageSet(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export async function storageRemove(key) {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

// ── Matrix ────────────────────────────────────────────────────────────────────
export async function loadMatrix(defaultMatrix) {
  return storageGet(STORAGE_KEYS.matrix, defaultMatrix);
}
export async function saveMatrix(matrix) {
  return storageSet(STORAGE_KEYS.matrix, matrix);
}

// ── Formulas ──────────────────────────────────────────────────────────────────
export async function loadFormulas(defaultFormulas) {
  return storageGet(STORAGE_KEYS.formulas, defaultFormulas);
}
export async function saveFormulas(formulas) {
  return storageSet(STORAGE_KEYS.formulas, formulas);
}

// ── History ───────────────────────────────────────────────────────────────────
export async function loadHistory() {
  return storageGet(STORAGE_KEYS.history, []);
}
export async function saveHistoryEntry(entry) {
  const hist = await loadHistory();
  const updated = [entry, ...hist].slice(0, 100);
  await storageSet(STORAGE_KEYS.history, updated);
  return updated;
}
export async function deleteHistoryEntry(id) {
  const hist = await loadHistory();
  const updated = hist.filter(h => h.id !== id);
  await storageSet(STORAGE_KEYS.history, updated);
  return updated;
}

// ── Email Recipients ──────────────────────────────────────────────────────────
export async function loadEmailSettings() {
  return storageGet(STORAGE_KEYS.email, { recipients: [] });
}
export async function saveEmailSettings(settings) {
  return storageSet(STORAGE_KEYS.email, settings);
}

// ── Admin Password ────────────────────────────────────────────────────────────
export async function checkAdminPassword(input) {
  const stored = await storageGet(ADMIN_PASSWORD_KEY, DEFAULT_PASSWORD);
  return input === stored;
}
export async function changeAdminPassword(newPassword) {
  return storageSet(ADMIN_PASSWORD_KEY, newPassword);
}
