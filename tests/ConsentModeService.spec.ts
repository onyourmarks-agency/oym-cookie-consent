import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setConsentModeValues } from '../src/js/services/ConsentModeService';
import { clearCookies, setGlobalConfig, storeConsentCookie } from './helpers';

describe('ConsentModeService', () => {
  beforeEach(() => {
    clearCookies();
    setGlobalConfig();
    storeConsentCookie(['essential', 'social']);
    globalThis.gtag = vi.fn();
  });

  afterEach(() => {
    delete globalThis.oymcc;
    delete globalThis.gtag;
    delete globalThis.dataLayer;
  });

  it('does nothing without a consent mode config', () => {
    setConsentModeValues(undefined);
    setConsentModeValues({});
    expect(globalThis.gtag).not.toHaveBeenCalled();
  });

  it('maps each consent mode key to granted or denied based on the accepted permissions', () => {
    setConsentModeValues({ ad_storage: 'social', analytics_storage: 'personalisation' });

    expect(globalThis.gtag).toHaveBeenCalledWith('consent', 'update', {
      ad_storage: 'granted',
      analytics_storage: 'denied',
    });
  });

  it('skips consent mode keys without a permission', () => {
    setConsentModeValues({ ad_storage: 'social', ad_user_data: undefined });
    expect(globalThis.gtag).toHaveBeenCalledWith('consent', 'update', { ad_storage: 'granted' });
  });

  it('adds wait_for_update to the default call', () => {
    setConsentModeValues({ ad_storage: 'social' }, 'default', 750);
    expect(globalThis.gtag).toHaveBeenCalledWith('consent', 'default', {
      ad_storage: 'granted',
      wait_for_update: 750,
    });
  });

  it('uses 500ms for wait_for_update when no refresh is given', () => {
    setConsentModeValues({ ad_storage: 'social' }, 'default');
    expect(globalThis.gtag).toHaveBeenCalledWith('consent', 'default', {
      ad_storage: 'granted',
      wait_for_update: 500,
    });
  });

  it('pushes to the dataLayer when gtag is not available', () => {
    delete globalThis.gtag;
    globalThis.dataLayer = [];

    setConsentModeValues({ ad_storage: 'social' });

    expect(globalThis.dataLayer).toEqual([['consent', 'update', { ad_storage: 'granted' }]]);
  });
});
