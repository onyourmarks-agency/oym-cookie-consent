import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getCookie } from '../src/js/services/CookieService';
import { overlayShow } from '../src/js/services/TemplateService';
import { reset, validate } from '../src/js/services/ValidationService';
import { clearCookies, setGlobalConfig, storeConsentCookie } from './helpers';

// TemplateService renders the Svelte overlay; only whether it is asked to show matters here.
vi.mock('../src/js/services/TemplateService', () => ({ overlayShow: vi.fn() }));

describe('ValidationService', () => {
  beforeEach(() => {
    clearCookies();
    setGlobalConfig({ version: '2.0' });
    vi.mocked(overlayShow).mockClear();
  });

  afterEach(() => {
    delete globalThis.oymcc;
  });

  it('does nothing without a cookie', () => {
    validate();
    expect(overlayShow).not.toHaveBeenCalled();
  });

  it('keeps a cookie that matches the config version and announces the change', () => {
    storeConsentCookie(['essential', 'social'], '2.0');
    const changed = vi.fn();
    document.addEventListener('oymcc-changed', changed);

    validate();

    document.removeEventListener('oymcc-changed', changed);
    expect(globalThis.oymcc.cookies.accepted).toEqual(['essential', 'social']);
    expect(getCookie('oymcc')).not.toBeNull();
    expect(changed).toHaveBeenCalledTimes(1);
    expect(overlayShow).not.toHaveBeenCalled();
  });

  it('removes a cookie from an older version and asks for consent again', () => {
    storeConsentCookie(['essential', 'social'], '1.0');

    validate();

    expect(getCookie('oymcc')).toBeNull();
    expect(overlayShow).toHaveBeenCalledTimes(1);
  });

  it('removes a cookie without accepted permissions', () => {
    document.cookie = `oymcc=${JSON.stringify({ info: { v: '2.0' } })}; Path=/`;

    validate();

    expect(getCookie('oymcc')).toBeNull();
    expect(overlayShow).toHaveBeenCalledTimes(1);
  });

  it('accepts an outdated cookie on an exception url', () => {
    setGlobalConfig({ version: '2.0', exceptionUrls: [window.location.pathname] });
    storeConsentCookie(['essential'], '1.0');

    validate();

    expect(getCookie('oymcc')).not.toBeNull();
    expect(overlayShow).not.toHaveBeenCalled();
  });

  it('reset removes the consent cookie', () => {
    storeConsentCookie(['essential'], '2.0');
    reset();
    expect(getCookie('oymcc')).toBeNull();
  });
});
