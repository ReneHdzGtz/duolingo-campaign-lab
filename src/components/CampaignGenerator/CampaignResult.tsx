'use client'

import type { Campaign, DecisionMatrix } from '@/lib/types'

const RISK_COLOR = {
  LOW: 'badge-green',
  MEDIUM: 'badge-yellow',
  HIGH: 'badge-red',
}

const RISK_LABEL = {
  LOW: 'Riesgo bajo',
  MEDIUM: 'Riesgo medio',
  HIGH: 'Riesgo alto',
}

const OWNERSHIP_COLOR = {
  AGENCY: 'badge-blue',
  'CO-CREATION': 'badge-green',
  'DUOLINGO TEAM': 'badge-yellow',
}

const OWNERSHIP_LABEL = {
  AGENCY: 'Agencia',
  'CO-CREATION': 'Co-creación',
  'DUOLINGO TEAM': 'Equipo Duolingo',
}

const MATRIX_LABELS: Record<string, string> = {
  authenticity: 'Autenticidad',
  velocity: 'Velocidad',
  cac_potential: 'Potencial CAC',
  cultural_relevance: 'Relevancia cultural',
}

const PLATFORM_EMOJI: Record<string, string> = {
  TikTok: '🎵',
  Instagram: '📸',
  'YouTube Shorts': '▶️',
  'Twitter/X': '🐦',
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  const color =
    value >= 8 ? '#58CC02' : value >= 6 ? '#FFC800' : '#FF4B4B'
  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <span className="text-sm font-bold text-gray-300">{label}</span>
        <span className="text-sm font-black" style={{ color }}>
          {value}/10
        </span>
      </div>
      <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${value * 10}%`, backgroundColor: color }}
        />
      </div>
    </div>
  )
}

interface Props {
  campaign: Campaign
  isDemo: boolean
}

export default function CampaignResult({ campaign, isDemo }: Props) {
  const matrixKeys = ['authenticity', 'velocity', 'cac_potential', 'cultural_relevance'] as const

  return (
    <div className="animate-slide-up space-y-6">
      {isDemo && (
        <div className="flex items-start gap-3 bg-duo-yellow/10 border border-duo-yellow/30 rounded-2xl p-4">
          <span className="text-xl flex-shrink-0">⚠️</span>
          <p className="text-sm text-duo-yellow font-bold">
            Modo demo — sin API key. Agrega{' '}
            <code className="bg-black/30 px-1 rounded">ANTHROPIC_API_KEY</code> en{' '}
            <code className="bg-black/30 px-1 rounded">.env.local</code> para generar campañas reales.
          </p>
        </div>
      )}

      {/* Header */}
      <div className="card">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div>
            <h2 className="text-2xl font-black text-white">{campaign.campaign_name}</h2>
            <p className="text-duo-green font-bold mt-1">"{campaign.tagline}"</p>
          </div>
          <span className="text-3xl flex-shrink-0">
            {PLATFORM_EMOJI[campaign.primary_platform] ?? '📱'}
          </span>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {campaign.target_market.map((m) => (
            <span key={m} className="badge-green badge">
              {m}
            </span>
          ))}
          <span className="badge badge-blue">{campaign.primary_platform}</span>
        </div>

        <p className="text-gray-300 leading-relaxed">{campaign.concept}</p>
      </div>

      {/* Duo quote */}
      <div className="flex items-start gap-4 bg-gray-900 border border-gray-800 rounded-3xl p-5">
        <div className="w-12 h-12 rounded-2xl bg-duo-green flex items-center justify-center text-2xl flex-shrink-0">
          🦉
        </div>
        <div>
          <p className="text-xs font-bold text-duo-green uppercase tracking-widest mb-2">
            Duo dice
          </p>
          <p className="text-white italic font-bold leading-relaxed">"{campaign.duo_quote}"</p>
        </div>
      </div>

      {/* Execution steps + Hooks */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card">
          <h3 className="font-black text-white mb-4 flex items-center gap-2">
            <span className="text-duo-green">▶</span> Ejecución
          </h3>
          <ol className="space-y-3">
            {campaign.execution_steps.map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="w-6 h-6 rounded-full bg-duo-green/20 text-duo-green font-black text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <p className="text-sm text-gray-300 leading-relaxed">{step}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="card">
          <h3 className="font-black text-white mb-4 flex items-center gap-2">
            <span className="text-duo-yellow">🎣</span> Hooks a testear
          </h3>
          <ul className="space-y-3">
            {campaign.hooks.map((hook, i) => (
              <li key={i} className="flex gap-3">
                <span className="text-duo-yellow text-sm mt-0.5">→</span>
                <p className="text-sm text-gray-300 leading-relaxed">{hook}</p>
              </li>
            ))}
          </ul>

          <div className="mt-4 pt-4 border-t border-gray-800">
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wide mb-1">Formato</p>
            <p className="text-sm text-gray-300">{campaign.content_format}</p>
          </div>
        </div>
      </div>

      {/* Decision Matrix */}
      <div className="card">
        <h3 className="font-black text-white mb-5 flex items-center gap-2">
          <span className="text-duo-blue">📊</span> Decision Matrix
        </h3>

        <div className="grid md:grid-cols-2 gap-x-8 gap-y-4 mb-6">
          {matrixKeys.map((key) => (
            <ScoreBar
              key={key}
              label={MATRIX_LABELS[key]}
              value={campaign.decision_matrix[key] as number}
            />
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-500 uppercase">Riesgo reputacional</span>
            <span
              className={RISK_COLOR[campaign.decision_matrix.reputational_risk]}
            >
              {RISK_LABEL[campaign.decision_matrix.reputational_risk]}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-500 uppercase">Ownership</span>
            <span
              className={OWNERSHIP_COLOR[campaign.decision_matrix.ownership]}
            >
              {OWNERSHIP_LABEL[campaign.decision_matrix.ownership]}
            </span>
          </div>
        </div>
      </div>

      {/* Red flags */}
      {campaign.red_flags.length > 0 && (
        <div className="card border-duo-red/20">
          <h3 className="font-black text-duo-red mb-3 flex items-center gap-2">
            <span>🚩</span> Red flags en ejecución
          </h3>
          <ul className="space-y-2">
            {campaign.red_flags.map((flag, i) => (
              <li key={i} className="flex gap-2 text-sm text-gray-400">
                <span className="text-duo-red mt-0.5">•</span>
                {flag}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
