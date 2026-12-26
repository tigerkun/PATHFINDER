import { afterEach, describe, expect, it, vi } from 'vitest';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { formatDate } from '@/lib/format-date';

describe('formatDate', () => {
  it('formats in the UI locale', () => {
    expect(formatDate('2026-03-05T12:00:00Z', 'en')).toBe('Mar 5, 2026');
    expect(formatDate('2026-03-05T12:00:00Z', 'de')).toBe('5. März 2026');
  });

  it('returns an empty string for missing or invalid dates', () => {
    expect(formatDate(null, 'en')).toBe('');
    expect(formatDate('not a date', 'en')).toBe('');
  });

  it('falls back to English for an unusable locale tag', () => {
    expect(formatDate('2026-03-05T12:00:00Z', 'xx-INVALID-TAG-123')).toBe('Mar 5, 2026');
  });
});

describe('formatDate: formatter cache', () => {
  afterEach(() => vi.restoreAllMocks());

  it('builds one Intl.DateTimeFormat per locale and options, however often it is called', () => {
    const construct = vi.spyOn(Intl, 'DateTimeFormat');
    const options: Intl.DateTimeFormatOptions = { year: '2-digit', month: 'narrow' };
    for (let i = 0; i < 50; i++) {
      // A fresh options object each call, as the list rows pass inline literals.
      formatDate('2026-03-05T12:00:00Z', 'en', { ...options });
      formatDate('2026-03-05T12:00:00Z', 'fr', { ...options });
    }
    expect(construct).toHaveBeenCalledTimes(2);
  });

  it('keeps locales and options apart', () => {
    expect(formatDate('2026-03-05T12:00:00Z', 'en', { month: 'long' })).toBe('March');
    expect(formatDate('2026-03-05T12:00:00Z', 'en', { month: 'short' })).toBe('Mar');
    expect(formatDate('2026-03-05T12:00:00Z', 'de', { month: 'long' })).toBe('März');
  });

  it('builds the English fallback once for an unusable locale, not on every call', () => {
    const construct = vi.spyOn(Intl, 'DateTimeFormat');
    for (let i = 0; i < 10; i++)
      formatDate('2026-03-05T12:00:00Z', 'xx-BAD-TAG-9', { day: '2-digit' });
    // The failed attempt and the fallback, once.
    expect(construct).toHaveBeenCalledTimes(2);
  });
});

describe('formatDate: date-only values', () => {
  // TZ changes inside Vitest worker threads do not affect Node's timezone.
  // Start a separate process with the timezone set before loading the module.
  function formatIn(tz: string, value: string, locale = 'en') {
    const moduleUrl = pathToFileURL(resolve(process.cwd(), 'lib/format-date.ts')).href;
    const script = `
      import { formatDate } from ${JSON.stringify(moduleUrl)};
      const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      console.log(JSON.stringify([zone, formatDate(${JSON.stringify(value)}, ${JSON.stringify(locale)})]));
    `;
    const output = execFileSync(
      process.execPath,
      ['--disable-warning=MODULE_TYPELESS_PACKAGE_JSON', '--input-type=module', '--eval', script],
      { env: { ...process.env, TZ: tz }, encoding: 'utf8' }
    );
    const [zone, formatted] = JSON.parse(output) as [string, string];
    expect(zone).toBe(tz);
    return formatted;
  }

  // `new Date('2025-01-02')` is UTC midnight, which is still Jan 1 in the zones west of UTC.
  it.each(['America/Los_Angeles', 'Pacific/Honolulu', 'UTC', 'Asia/Tokyo', 'Pacific/Kiritimati'])(
    'keeps the calendar day of a YYYY-MM-DD value in %s',
    (tz) => {
      expect(formatIn(tz, '2025-01-02')).toBe('Jan 2, 2025');
      expect(formatIn(tz, '2025-12-31', 'de')).toBe('31. Dez. 2025');
    }
  );

  it('still reads a full ISO timestamp as the instant it names', () => {
    expect(formatIn('America/Los_Angeles', '2025-01-02T03:00:00Z')).toBe('Jan 1, 2025');
  });
});
