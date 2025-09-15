'use client'

import { useEffect } from 'react'

export function GlobalErrorHandler() {
  useEffect(() => {
    const handleUnhandledRejection = (event) => {
      console.error('Unhandled promise rejection:', event.reason)
      event.preventDefault()
      if (event.reason instanceof Error) {
        console.error('Error details:', {
          message: event.reason.message,
          stack: event.reason.stack,
          name: event.reason.name,
        })
      }
    }

    const handleError = (event) => {
      console.error('Unhandled error:', event.error)
      if (event.error instanceof Error) {
        console.error('Error details:', {
          message: event.error.message,
          stack: event.error.stack,
          name: event.error.name,
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
        })
      }
    }

    window.addEventListener('unhandledrejection', handleUnhandledRejection)
    window.addEventListener('error', handleError)

    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection)
      window.removeEventListener('error', handleError)
    }
  }, [])

  return null
}
