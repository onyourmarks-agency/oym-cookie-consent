import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getCookie, removeCookie, setCookie } from '../src/js/services/CookieService';
import { clearCookies } from './helpers';

describe('CookieService', () => {
  beforeEach(clearCookies);

  it('returns null for a cookie that does not exist', () => {
    expect(getCookie('missing')).toBeNull();
  });

  it('reads back a cookie it has set', () => {
    setCookie('oymcc', 'value');
    expect(getCookie('oymcc')).toBe('value');
  });

  it('does not match a cookie whose name only ends with the requested name', () => {
    setCookie('prefix-oymcc', 'other');
    expect(getCookie('oymcc')).toBeNull();
  });

  it('escapes regex characters in the cookie name', () => {
    setCookie('oym.cc', 'dotted');
    setCookie('oymXcc', 'wrong');
    expect(getCookie('oym.cc')).toBe('dotted');
  });

  it('writes Secure, a default path and SameSite=Lax, and omits empty attributes', () => {
    const cookieSetter = vi.spyOn(document, 'cookie', 'set');
    setCookie('oymcc', 'value');
    expect(cookieSetter).toHaveBeenCalledWith('oymcc=value; Path=/; Secure; SameSite=Lax');
  });

  it('writes max-age, domain, path and SameSite when given', () => {
    const cookieSetter = vi.spyOn(document, 'cookie', 'set');
    setCookie('oymcc', 'value', 3600, 'example.test', '/shop', 'Strict');
    expect(cookieSetter).toHaveBeenCalledWith(
      'oymcc=value; Max-Age=3600; Path=/shop; Domain=example.test; Secure; SameSite=Strict',
    );
  });

  it('removes a cookie', () => {
    setCookie('oymcc', 'value');
    removeCookie('oymcc');
    expect(getCookie('oymcc')).toBeNull();
  });
});
