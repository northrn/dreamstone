const MAX_RESOURCE_ID_LENGTH = 256

function containsPathMetacharacters(value: string): boolean {
  return (
    value.includes('/') ||
    value.includes('\\') ||
    value.includes('?') ||
    value.includes('#') ||
    value.includes('..') ||
    value.includes('\0')
  )
}

// v0-sdk interpolates these ids into URL paths. A slash, question mark,
// hash, or ".." segment selects a different Platform API endpoint.
export function isSafeResourceId(id: unknown): id is string {
  if (
    typeof id !== 'string' ||
    id.length === 0 ||
    id.length > MAX_RESOURCE_ID_LENGTH
  ) {
    return false
  }

  let current = id
  for (let attempt = 0; attempt < 3; attempt++) {
    if (containsPathMetacharacters(current)) return false

    let decoded: string
    try {
      decoded = decodeURIComponent(current)
    } catch {
      return false
    }

    if (decoded === current) return true
    current = decoded
  }

  return !containsPathMetacharacters(current)
}
