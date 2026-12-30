export function formErrors(errors: Record<string, string | null | undefined>) {
  return Object.entries(errors).flatMap(([name, message]) => message ? [{ name, message }] : [])
}
