import { blockedTheme, isBlockedEmail } from '@/lib/blocked-users';

describe('isBlockedEmail', () => {
  it('blocks nobody when the list is unset or empty', () => {
    expect(isBlockedEmail('someone@example.com', undefined)).toBe(false);
    expect(isBlockedEmail('someone@example.com', '')).toBe(false);
    expect(isBlockedEmail('someone@example.com', ' , ')).toBe(false);
  });

  it('never blocks a missing email', () => {
    expect(isBlockedEmail(undefined, 'a@example.com')).toBe(false);
    expect(isBlockedEmail(null, 'a@example.com')).toBe(false);
    expect(isBlockedEmail('', 'a@example.com')).toBe(false);
  });

  it('matches any entry in a comma-separated list, ignoring case and spaces', () => {
    const list = ' a@example.com , B@Example.com';
    expect(isBlockedEmail('a@example.com', list)).toBe(true);
    expect(isBlockedEmail('b@example.COM', list)).toBe(true);
    expect(isBlockedEmail('c@example.com', list)).toBe(false);
  });

  it('only matches whole addresses', () => {
    expect(isBlockedEmail('a@example.com', 'xa@example.com')).toBe(false);
    expect(isBlockedEmail('xa@example.com', 'a@example.com')).toBe(false);
  });
});

describe('blockedTheme', () => {
  it('returns null for accounts that are not blocked', () => {
    expect(blockedTheme('c@example.com', 'a@example.com')).toBeNull();
    expect(blockedTheme(undefined, 'a@example.com')).toBeNull();
    expect(blockedTheme('a@example.com', undefined)).toBeNull();
  });

  it('defaults to the courtroom screen when an entry names no theme', () => {
    expect(blockedTheme('a@example.com', 'a@example.com')).toBe('courtroom');
  });

  it('reads a theme after a colon, ignoring case and spaces', () => {
    const list = 'a@example.com, B@example.com : Heerenveen';
    expect(blockedTheme('b@example.com', list)).toBe('heerenveen');
    expect(blockedTheme('a@example.com', list)).toBe('courtroom');
  });

  it('falls back to the courtroom screen for an unknown theme', () => {
    expect(blockedTheme('a@example.com', 'a@example.com:feyenoord')).toBe('courtroom');
  });

  it('still counts a themed entry as blocked', () => {
    expect(isBlockedEmail('a@example.com', 'a@example.com:heerenveen')).toBe(true);
  });
});
