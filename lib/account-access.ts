import { lessons } from './curriculum'

export function safeReturnPath(value: string | null): string {
  if (value && ['/dashboard', '/learn', '/progress', ...lessons.map((lesson) => `/learn/${lesson.id}`)].includes(value)) return value
  return '/dashboard'
}

export function accountError(failure: unknown, offline = false): string {
  if (offline) return 'You’re offline. Reconnect, then try again.'
  const code = typeof failure === 'object' && failure !== null && 'code' in failure ? String(failure.code) : ''
  if (code === 'invalid_credentials') return 'Email or password does not match. Try again or choose Forgot password.'
  if (code === 'email_not_confirmed') return 'Confirm your email using the link in your inbox, then sign in.'
  if (['user_already_exists', 'email_exists'].includes(code)) return 'An account already uses this email. Sign in or choose Forgot password.'
  if (['otp_expired', 'session_expired', 'flow_state_expired', 'refresh_token_not_found'].includes(code)) return 'This link has expired. Request a new password reset link.'
  if (code === 'weak_password') return 'Choose a stronger password with at least 8 characters, including letters and numbers.'
  if (['over_request_rate_limit', 'over_email_send_rate_limit', 'over_sms_send_rate_limit'].includes(code)) return 'Too many attempts. Wait a few minutes, then try again.'
  return 'Account access could not finish. Check your connection and try again.'
}
