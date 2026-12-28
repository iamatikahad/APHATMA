// Centralized, sanitized logging — never logs secrets or stack traces to clients.
export function logError(context, err) {
  const ora = err && err.errorNum ? ` ORA-${err.errorNum}` : '';
  console.error(`[${new Date().toISOString()}] ${context}${ora}: ${err && err.message ? err.message.split('\n')[0] : err}`);
}

// Map Oracle errors to safe, user-friendly messages.
export function friendlyError(e) {
  const msg = (e && e.message) || '';
  const code = e && e.errorNum;
  if (code === 1 || msg.includes('ORA-00001')) return 'Duplicate record — a record with these unique values already exists.';
  if (code === 2292 || msg.includes('ORA-02292')) return 'This record is referenced by other data and cannot be deleted. Deactivate it instead.';
  if (msg.includes('ORA-01400')) return 'A required field is missing.';
  if (msg.includes('ORA-02291') || msg.includes('ORA-02292')) return 'Referenced record does not exist.';
  if (msg.includes('cannot insert NULL')) return 'A required field is missing.';
  if (msg.includes('not found') || msg.includes('no_data_found') || msg.includes('NO_DATA_FOUND')) return 'Record not found.';
  if (code >= 20000 && code <= 21000) return msg.replace(/^.*?:\s*/, '').split('\n')[0]; // app errors already friendly
  if (msg.includes('Invalid username or password')) return 'Invalid username or password';
  if (msg.includes('negative') || msg.includes('exceeds')) return msg.split('\n')[0];
  return 'Operation failed. Please check your input and try again.';
}
