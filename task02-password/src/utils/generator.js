export function generatePassword({ length = 16, upper = true, numbers = true, symbols = true }) {
  let chars = 'abcdefghijklmnopqrstuvwxyz';
  if (upper) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (numbers) chars += '0123456789';
  if (symbols) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';

  const arr = new Uint32Array(length);
  crypto.getRandomValues(arr);
  return Array.from(arr, n => chars[n % chars.length]).join('');
}

export function checkStrength(password) {
  if (!password) return { score: 0, label: 'Kiritilmagan', color: '#64748b' };
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (password.length >= 16) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (password.length >= 20) score++;

  if (score <= 2) return { score, label: 'Zaif', color: '#ef4444', pct: 25 };
  if (score <= 4) return { score, label: "O'rtacha", color: '#f59e0b', pct: 55 };
  if (score <= 5) return { score, label: 'Yaxshi', color: '#22c55e', pct: 75 };
  return { score, label: 'Kuchli', color: '#10b981', pct: 100 };
}
