import type { Metadata } from 'next'
import './globals.css'
import Navigation from '@/components/Navigation'

export const metadata: Metadata = {
  title: 'Duolingo Campaign Lab',
  description:
    'AI-powered campaign ideation for Duolingo LATAM — generate viral social media campaigns using Duo\'s irreverent brand playbook.',
  openGraph: {
    title: 'Duolingo Campaign Lab',
    description: 'Generate viral LATAM social media campaigns with Duo\'s brand DNA.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="scroll-smooth">
      <body>
        <Navigation />
        <main className="min-h-screen pt-16">{children}</main>
      </body>
    </html>
  )
}
