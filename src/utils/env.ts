import { isNonEmptyString } from './guards'

export function getRequiredEnvValue(value: string | undefined, name: string): string {
  if (!isNonEmptyString(value)) {
    throw new Error(`Missing required environment variable: ${name}`)
  }

  return value
}
