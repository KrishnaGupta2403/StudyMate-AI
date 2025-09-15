import './globals.css'
import { Inter } from 'next/font/google'
import { AuthProvider } from '@/contexts/AuthContext'
import Navbar from '@/components/Navbar'
import PageTransition from '@/components/PageTransition'
import ErrorBoundary from '@/components/ErrorBoundary'
import { GlobalErrorHandler } from '@/components/GlobalErrorHandler'
import AnimatedBackground from '@/components/AnimatedBackground'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'StudyMate - AI-Powered Learning Platform',
  description: 'Transform your study experience with AI-powered flashcards, mock tests, and voice assistant',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <GlobalErrorHandler />
        <ErrorBoundary>
          <AuthProvider>
            <AnimatedBackground />
            <Navbar />
            <main className="min-h-screen">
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


