import './globals.css'
import { Inter } from 'next/font/google'
import { Metadata } from 'next'
import { AuthProvider } from '@/contexts/AuthContext'
import Navbar from '@/components/Navbar'
import PageTransition from '@/components/PageTransition'
import ErrorBoundary from '@/components/ErrorBoundary'
import { GlobalErrorHandler } from '@/components/GlobalErrorHandler'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'StudyMate - AI-Powered Learning Platform',
  description: 'Transform your study experience with AI-powered flashcards, mock tests, and voice assistant',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <GlobalErrorHandler />
        <ErrorBoundary>
          <AuthProvider>
            <Navbar />
            <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
              <PageTransition>
                {children}
              </PageTransition>
            </main>
          </AuthProvider>
        </ErrorBoundary>
      </body>
    </html>
  )
}
