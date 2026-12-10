export function isInteractKey(event: KeyboardEvent) {
  if (event.code === 'KeyE') return true
  return event.code === '' && ['e', 'у'].includes(event.key.toLowerCase())
}
