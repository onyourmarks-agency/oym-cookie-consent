import { get } from 'svelte/store';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  checkPermission,
  getCurrentCookie,
  getCurrentPermissions,
  saveAllPermissions,
  saveNoPermissions,
  savePermissions,
  setPermissions,
} from '../src/js/services/PermissionService';
import { acceptedPermissions } from '../src/js/store/accepted-permissions';
import { chosenPermissions } from '../src/js/store/chosen-permissions';
import { config as configStore } from '../src/js/store/config';
import { clearCookies, setGlobalConfig, storeConsentCookie } from './helpers';

const consentOptions = [
  { key: 'essential', title: 'Essential', description: '' },
  { key: 'social', title: 'Social', description: '' },
  { key: 'personalisation', title: 'Personalisation', description: '' },
];

describe('PermissionService', () => {
  beforeEach(() => {
    clearCookies();
    setGlobalConfig({ consentOptions });
  });

  afterEach(() => {
    delete globalThis.oymcc;
    configStore.set(null);
  });

  describe('reading the cookie', () => {
    it('returns null and no permissions without a cookie', () => {
      expect(getCurrentCookie()).toBeNull();
      expect(getCurrentPermissions()).toEqual([]);
    });

    it('returns the accepted permissions from the cookie', () => {
      storeConsentCookie(['essential', 'social']);
      expect(getCurrentPermissions()).toEqual(['essential', 'social']);
    });
  });

  describe('checkPermission', () => {
    beforeEach(() => storeConsentCookie(['essential', 'social']));

    it('accepts a single granted permission', () => {
      expect(checkPermission('social')).toBe(true);
    });

    it('rejects a permission that was not granted', () => {
      expect(checkPermission('personalisation')).toBe(false);
    });

    it('requires every permission in a list to be granted', () => {
      expect(checkPermission(['essential', 'social'])).toBe(true);
      expect(checkPermission(['social', 'personalisation'])).toBe(false);
    });

    it('rejects an empty request', () => {
      expect(checkPermission('')).toBe(false);
      expect(checkPermission([])).toBe(false);
    });

    it('rejects everything when there is no cookie', () => {
      clearCookies();
      expect(checkPermission('essential')).toBe(false);
    });
  });

  describe('setPermissions', () => {
    it('falls back to essential only without a cookie', () => {
      setPermissions();
      expect(get(acceptedPermissions)).toEqual(['essential']);
      expect(get(chosenPermissions)).toEqual(['essential']);
    });

    it('loads accepted permissions from the cookie and offers all options as chosen', () => {
      storeConsentCookie(['essential', 'social']);
      setPermissions();
      expect(get(acceptedPermissions)).toEqual(['essential', 'social']);
      expect(get(chosenPermissions)).toEqual(['essential', 'social', 'personalisation']);
    });
  });

  describe('saving', () => {
    it('stores the permissions with the config version and fires both events', () => {
      setGlobalConfig({ consentOptions, version: '2.0' });
      const changed = vi.fn();
      const closed = vi.fn();
      document.addEventListener('oymcc-changed', changed);
      document.addEventListener('oymcc-close-overlay', closed);

      savePermissions(['essential', 'social']);

      document.removeEventListener('oymcc-changed', changed);
      document.removeEventListener('oymcc-close-overlay', closed);

      const cookie = getCurrentCookie();
      expect(cookie?.accepted).toEqual(['essential', 'social']);
      expect(cookie?.info?.v).toBe('2.0');
      expect(globalThis.oymcc.cookies.accepted).toEqual(['essential', 'social']);
      expect(changed).toHaveBeenCalledTimes(1);
      expect(closed).toHaveBeenCalledTimes(1);
      expect(window.dataLayer).toContainEqual({ event: 'oymcc-changed' });
    });

    it('keeps the original accepted date when permissions are updated', () => {
      storeConsentCookie(['essential']);
      savePermissions(['essential', 'social']);

      const info = getCurrentCookie()?.info;
      expect(info?.accepted).toBe('2026-01-01T00:00:00.000Z');
      expect(info?.updated).not.toBe('2026-01-01T00:00:00.000Z');
    });

    it('saves every consent option from the config store', () => {
      configStore.set(setGlobalConfig({ consentOptions }));
      saveAllPermissions();
      expect(getCurrentPermissions()).toEqual(['essential', 'social', 'personalisation']);
    });

    it('saves only essential when everything is denied', () => {
      saveNoPermissions();
      expect(getCurrentPermissions()).toEqual(['essential']);
    });
  });
});
