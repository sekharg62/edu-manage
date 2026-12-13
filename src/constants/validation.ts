/** 10-digit Indian mobile starting with 6–9 (stored without +91) */
export const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/

/** School login code: 3–20 of A–Z, 0–9 and inner hyphens, e.g. DPS-KOL (same rule as the backend) */
export const SCHOOL_CODE_REGEX = /^[A-Z0-9][A-Z0-9-]{1,18}[A-Z0-9]$/

export const PASSWORD_MIN_LENGTH = 8
export const PASSWORD_MAX_LENGTH = 128
