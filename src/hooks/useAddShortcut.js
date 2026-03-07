import { useEffect } from 'react'

/**
 * Fires `handler` when the user presses N/n, provided no text input is
 * currently focused (guards against hijacking form fields).
 */
export function useAddShortcut(handler) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'n' && e.key !== 'N') return
      const tag = document.activeElement?.tagName?.toLowerCase()
      if (
        ['input', 'textarea', 'select'].includes(tag) ||
        document.activeElement?.isContentEditable
      ) return
      e.preventDefault()
      handler()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handler])
}
