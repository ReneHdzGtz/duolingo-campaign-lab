'use client'

import { useState } from 'react'
import CampaignForm from './CampaignForm'
import CampaignResult from './CampaignResult'
import type { CampaignInput, CampaignResponse } from '@/lib/types'

const DEFAULT_INPUT: CampaignInput = {
  markets: [],
  platform: '',
  contentType: '',
  culturalMoment: '',
  tone: '',
}

export default function CampaignGenerator() {
  const [input, setInput] = useState<CampaignInput>(DEFAULT_INPUT)
  const [result, setResult] = useState<CampaignResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleGenerate = async () => {
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/generate-campaign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })

      if (!res.ok) throw new Error('Error generando campaña')

      const data: CampaignResponse = await res.json()
      setResult(data)

      setTimeout(() => {
        document.getElementById('campaign-result')?.scrollIntoView({ behavior: 'smooth' })
      }, 100)
    } catch (err) {
      setError('Algo salió mal. Intenta de nuevo.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setResult(null)
    setInput(DEFAULT_INPUT)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-4xl animate-float inline-block">🦉</span>
          <div>
            <h1 className="text-3xl font-black text-white">Campaign Ideation Generator</h1>
            <p className="text-gray-400 font-bold">
              Powered by Duolingo's brand playbook + Claude AI
            </p>
          </div>
        </div>
        <p className="text-gray-500 max-w-2xl">
          Genera campañas de social media para Duolingo LATAM usando el framework de decisión real
          de la marca: Authenticity, Velocity, CAC Potential, Cultural Relevance, Reputational Risk
          y Ownership.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8 items-start">
        {/* Form panel */}
        <div className="card sticky top-24">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-black text-white text-lg">Parámetros</h2>
            {result && (
              <button
                onClick={handleReset}
                className="text-sm text-gray-500 hover:text-white transition-colors font-bold"
              >
                Limpiar
              </button>
            )}
          </div>

          <CampaignForm
            input={input}
            onChange={setInput}
            onSubmit={handleGenerate}
            loading={loading}
          />

          {error && (
            <div className="mt-4 p-3 bg-duo-red/10 border border-duo-red/30 rounded-2xl text-duo-red text-sm font-bold">
              {error}
            </div>
          )}
        </div>

        {/* Result panel */}
        <div id="campaign-result">
          {result ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-black text-white text-lg">Campaña generada</h2>
                <button
                  onClick={handleGenerate}
                  disabled={loading}
                  className="btn-secondary text-sm py-2 px-4"
                >
                  Regenerar
                </button>
              </div>
              <CampaignResult campaign={result.campaign} isDemo={result.isDemo} />
            </div>
          ) : (
            <div className="card flex flex-col items-center justify-center text-center py-20">
              <div className="text-6xl mb-4 animate-float inline-block">🦉</div>
              <p className="font-black text-xl text-white mb-2">Listo cuando tú lo estés</p>
              <p className="text-gray-500 text-sm max-w-xs">
                Configura los parámetros y genera tu primera campaña. Duo tiene
                opiniones muy específicas sobre lo que funciona.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
