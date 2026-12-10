import type { ConfigType } from '../src/js/_types/config';
import { OYMCC_CONFIG } from '../src/js/config/defaults';

export const clearCookies = (): void => {
  document.cookie.split(';').forEach((cookie: string): void => {
    const name: string = cookie.split('=')[0].trim();
    if (name) {
      document.cookie = `${name}=; Path=/; expires=${new Date(0).toUTCString()}`;
    }
  });
};

export const setGlobalConfig = (overrides: Partial<ConfigType> = {}): ConfigType => {
  const config: ConfigType = { ...OYMCC_CONFIG, ...overrides };
  globalThis.oymcc = { config };
  return config;
};

export const storeConsentCookie = (accepted: string[], version: string = '1.0'): void => {
  const value: string = JSON.stringify({
    accepted,
    info: { v: version, accepted: '2026-01-01T00:00:00.000Z', updated: '2026-01-01T00:00:00.000Z' },
  });
  document.cookie = `oymcc=${value}; Path=/`;
};
