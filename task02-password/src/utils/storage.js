import { encrypt, decrypt, hashPassword, verifyPassword } from './crypto';

const VAULT_KEY = 'vaultteam_vault';
const HASH_KEY = 'vaultteam_hash';
const META_KEY = 'vaultteam_meta';

export async function setupMasterPassword(password) {
  const hash = await hashPassword(password);
  localStorage.setItem(HASH_KEY, hash);
  const meta = { createdAt: new Date().toISOString(), version: 1 };
  localStorage.setItem(META_KEY, JSON.stringify(meta));
  // Initialize empty vault
  const encrypted = await encrypt(JSON.stringify([]), password);
  localStorage.setItem(VAULT_KEY, encrypted);
}

export async function checkMasterPassword(password) {
  const stored = localStorage.getItem(HASH_KEY);
  if (!stored) return false;
  return verifyPassword(password, stored);
}

export function isVaultSetup() {
  return !!localStorage.getItem(HASH_KEY);
}

export async function loadVault(password) {
  const raw = localStorage.getItem(VAULT_KEY);
  if (!raw) return [];
  const plain = await decrypt(raw, password);
  return JSON.parse(plain);
}

export async function saveVault(entries, password) {
  const plain = JSON.stringify(entries);
  const encrypted = await encrypt(plain, password);
  localStorage.setItem(VAULT_KEY, encrypted);
}

export async function addEntry(entry, password) {
  const entries = await loadVault(password);
  const newEntry = { ...entry, id: crypto.randomUUID(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  entries.push(newEntry);
  await saveVault(entries, password);
  return newEntry;
}

export async function updateEntry(id, data, password) {
  const entries = await loadVault(password);
  const idx = entries.findIndex(e => e.id === id);
  if (idx === -1) throw new Error('Entry not found');
  entries[idx] = { ...entries[idx], ...data, id, updatedAt: new Date().toISOString() };
  await saveVault(entries, password);
  return entries[idx];
}

export async function deleteEntry(id, password) {
  const entries = await loadVault(password);
  const filtered = entries.filter(e => e.id !== id);
  await saveVault(filtered, password);
}

export async function exportVault(password) {
  const entries = await loadVault(password);
  const data = { exportedAt: new Date().toISOString(), version: 1, entries };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `vaultteam-backup-${Date.now()}.json`;
  a.click(); URL.revokeObjectURL(url);
}

export async function changeMasterPassword(oldPassword, newPassword) {
  const entries = await loadVault(oldPassword);
  const hash = await hashPassword(newPassword);
  localStorage.setItem(HASH_KEY, hash);
  await saveVault(entries, newPassword);
}

export function findReusedPasswords(entries) {
  const map = {};
  entries.forEach(e => {
    if (!e.password) return;
    if (!map[e.password]) map[e.password] = [];
    map[e.password].push(e.id);
  });
  return Object.entries(map).filter(([, ids]) => ids.length > 1).flatMap(([, ids]) => ids);
}
