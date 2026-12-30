/** Public handle: preserve case for display; database enforces uniqueness. */
export const USERNAME_MIN_LENGTH = 3
export const USERNAME_MAX_LENGTH = 24

export function validateUsername(value: string): string | null {
  if (value.length < USERNAME_MIN_LENGTH || value.length > USERNAME_MAX_LENGTH) {
    return 'Choose a username between 3 and 24 characters.'
  }
  if (!/^[A-Za-z0-9_]+$/.test(value)) {
    return 'Use only letters, numbers and underscores.'
  }
  if (value.toLowerCase() === 'scoutr') {
    return 'This username is reserved.'
  }
  return null
}
