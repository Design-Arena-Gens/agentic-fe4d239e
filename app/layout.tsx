import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Advanced AI Chatbot - Beyond AI Fiesta',
  description: 'Next-generation AI chatbot with cutting-edge capabilities',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
