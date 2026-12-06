// Ports, password and file locations shared by playwright.config.ts and the specs.
export const CONSOLE_PORT = 3100;
export const RELAY_PORT = 3200;
export const CONSOLE_URL = `http://localhost:${CONSOLE_PORT}`;
export const RELAY_URL = `http://127.0.0.1:${RELAY_PORT}`;
export const PASSWORD = 'e2e-password';
export const SESSION_FILE = 'e2e/.auth/session.json';
