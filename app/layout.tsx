import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/contexts/AuthContext'
import Navbar from '@/components/Navbar'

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
        <AuthProvider>
          <Navbar />
          <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
            {children}
          </main>
        </AuthProvider>
      </body>
    </html>
  )
}
