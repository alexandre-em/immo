import { resolveTheme } from './resolveTheme';

describe('resolveTheme', () => {
  it('mode light always resolves light regardless of OS', () => {
    expect(resolveTheme('light', 'dark')).toBe('light');
    expect(resolveTheme('light', 'light')).toBe('light');
    expect(resolveTheme('light', null)).toBe('light');
  });

  it('mode dark always resolves dark regardless of OS', () => {
    expect(resolveTheme('dark', 'light')).toBe('dark');
    expect(resolveTheme('dark', null)).toBe('dark');
  });

  it('mode system follows the OS value', () => {
    expect(resolveTheme('system', 'dark')).toBe('dark');
    expect(resolveTheme('system', 'light')).toBe('light');
  });

  it('mode system falls back to light when the OS value is unavailable', () => {
    expect(resolveTheme('system', null)).toBe('light');
    expect(resolveTheme('system', undefined)).toBe('light');
  });
});
