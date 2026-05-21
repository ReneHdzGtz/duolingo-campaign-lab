import type { Metadata } from 'next'
import CampaignGenerator from '@/components/CampaignGenerator'

export const metadata: Metadata = {
  title: 'Campaign Generator — Duolingo Campaign Lab',
  description:
    'Genera campañas de social media para Duolingo LATAM usando AI y el framework de decisión real de la marca.',
}

export default function CampaignGeneratorPage() {
  return <CampaignGenerator />
}
