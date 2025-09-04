'use client'

import { useEffect } from 'react'

export function GlobalErrorHandler() {
  useEffect(() => {
    // Handle unhandled promise rejections
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.error('Unhandled promise rejection:', event.reason)
      
      // Prevent the default browser behavior
      event.preventDefault()
      
      // Log additional details for debugging
      if (event.reason instanceof Error) {
        console.error('Error details:', {
          message: event.reason.message,
          stack: event.reason.stack,
          name: event.reason.name
        })
      }
    }

    // Handle unhandled errors
    const handleError = (event: ErrorEvent) => {
      console.error('Unhandled error:', event.error)
      
      // Log additional details for debugging
      if (event.error instanceof Error) {
        console.error('Error details:', {
          message: event.error.message,
          stack: event.error.stack,
          name: event.error.name,
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno
        })
      }
    }

    // Add event listeners
    window.addEventListener('unhandledrejection', handleUnhandledRejection)
    window.addEventListener('error', handleError)

    // Cleanup function
    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection)
      window.removeEventListener('error', handleError)
    }
  }, [])

  return null
}
