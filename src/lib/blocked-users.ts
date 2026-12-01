/**
 * Accounts listed in `BLOCKED_EMAILS` (comma-separated, case-insensitive) are
 * sent to `/no-access` by the proxy. Like `MAINTENANCE_MODE`, it is an env
 * switch: clear the entry and the account gets straight back in.
 *
 * An entry may name the screen it gets after a colon, e.g.
 * `jan@example.com:heerenveen`. Entries without one, or with an unknown one,
 * get the courtroom screen.
 */
export const BLOCKED_THEMES = ['courtroom', 'heerenveen'] as const;
export type BlockedTheme = (typeof BLOCKED_THEMES)[number];

function isTheme(value: string): value is BlockedTheme {
  return (BLOCKED_THEMES as readonly string[]).includes(value);
}

/** The `/no-access` screen this account gets, or null when it is not blocked. */
export function blockedTheme(
  email: string | null | undefined,
  list: string | undefined = process.env.BLOCKED_EMAILS,
): BlockedTheme | null {
  if (!email || !list) return null;
  const target = email.trim().toLowerCase();

  for (const entry of list.split(',')) {
    const [address = '', theme = ''] = entry.split(':').map((part) => part.trim().toLowerCase());
    if (address === '' || address !== target) continue;
    return isTheme(theme) ? theme : 'courtroom';
  }
  return null;
}

export function isBlockedEmail(
  email: string | null | undefined,
  list: string | undefined = process.env.BLOCKED_EMAILS,
): boolean {
  return blockedTheme(email, list) !== null;
}
