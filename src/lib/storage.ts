const memoryLocal = new Map<string, string>();
const memorySession = new Map<string, string>();

export function safeLocalGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryLocal.get(key) ?? null;
  }
}

export function safeLocalSet(key: string, value: string): void {
  memoryLocal.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Fallback to in-memory storage in restricted iframes
  }
}

export function safeLocalRemove(key: string): void {
  memoryLocal.delete(key);
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Fallback to in-memory storage in restricted iframes
  }
}

export function safeSessionGet(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return memorySession.get(key) ?? null;
  }
}

export function safeSessionSet(key: string, value: string): void {
  memorySession.set(key, value);
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Fallback to in-memory storage in restricted iframes
  }
}

export function safeSessionRemove(key: string): void {
  memorySession.delete(key);
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // Fallback to in-memory storage in restricted iframes
  }
}
