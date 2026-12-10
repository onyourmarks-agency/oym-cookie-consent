import { afterEach, describe, expect, it } from 'vitest';
import { OYMCC_CONFIG } from '../src/js/config/defaults';
import { getCurrentConfig, mergeConfig, mergeContent } from '../src/js/services/ConfigService';
import translations from '../src/js/translations/index';

describe('ConfigService', () => {
  afterEach(() => {
    delete globalThis.oymcc;
    delete globalThis.oymCookieConsentContent;
  });

  describe('mergeConfig', () => {
    it('returns the defaults when no config is given', () => {
      expect(mergeConfig()).toEqual(OYMCC_CONFIG);
      expect(mergeConfig({} as never)).toEqual(OYMCC_CONFIG);
    });

    it('overrides scalar defaults and keeps the rest', () => {
      const merged = mergeConfig({ cookieName: 'custom', style: 'popup' } as never);

      expect(merged.cookieName).toBe('custom');
      expect(merged.style).toBe('popup');
      expect(merged.language).toBe(OYMCC_CONFIG.language);
      expect(merged.version).toBe(OYMCC_CONFIG.version);
    });

    it('adds keys that have no default, such as consentMode', () => {
      const merged = mergeConfig({ consentMode: { ad_storage: 'social' } } as never);
      expect(merged.consentMode).toEqual({ ad_storage: 'social' });
    });

    it('does not change the scalar defaults', () => {
      mergeConfig({ cookieName: 'custom' } as never);
      expect(OYMCC_CONFIG.cookieName).toBe('oymcc');
    });
  });

  describe('mergeContent', () => {
    it('returns the default translations when no content override is set', () => {
      expect(mergeContent()).toBe(translations);
    });

    it('deep-merges a content override over the default translations', () => {
      globalThis.oymCookieConsentContent = { nl: { start: { title: 'Eigen titel' } } };
      const merged = mergeContent();

      expect(merged.nl.start.title).toBe('Eigen titel');
      expect(merged.nl.start.buttons.accept).toBe(translations.nl.start.buttons.accept);
      expect(merged.en.start.title).toBe(translations.en.start.title);
    });
  });

  describe('getCurrentConfig', () => {
    it('returns the global config when it is set', () => {
      const config = { ...OYMCC_CONFIG, cookieName: 'custom' };
      globalThis.oymcc = { config };
      expect(getCurrentConfig()).toBe(config);
    });

    it('falls back to the defaults when there is no global config', () => {
      expect(getCurrentConfig()).toBe(OYMCC_CONFIG);
    });
  });
});
