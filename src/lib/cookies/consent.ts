export const COOKIE_CONSENT_KEY = "lujav_cookie_consent"
export const COOKIE_CONSENT_MAX_AGE = 60 * 60 * 24 * 365

export type CookieConsentValue = "accepted" | "rejected"

export function readCookieConsent(): CookieConsentValue | null {
  if (typeof window === "undefined") {
    return null
  }

  const value = window.localStorage.getItem(COOKIE_CONSENT_KEY)
  if (value === "accepted" || value === "rejected") {
    return value
  }

  return null
}

export function writeCookieConsent(value: CookieConsentValue): void {
  window.localStorage.setItem(COOKIE_CONSENT_KEY, value)
  document.cookie = `${COOKIE_CONSENT_KEY}=${value}; path=/; max-age=${COOKIE_CONSENT_MAX_AGE}; SameSite=Lax`
}
