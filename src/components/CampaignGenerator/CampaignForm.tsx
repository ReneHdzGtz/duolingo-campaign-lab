'use client'

import type { CampaignInput } from '@/lib/types'

const MARKETS = ['México', 'Argentina', 'Chile', 'Colombia', 'Perú']

const PLATFORMS = [
  { value: 'TikTok', label: 'TikTok', emoji: '🎵', desc: 'Priority #1 — trend velocity en días' },
  { value: 'Instagram', label: 'Instagram', emoji: '📸', desc: 'Reels + Stories + influencers' },
  { value: 'YouTube Shorts', label: 'YouTube Shorts', emoji: '▶️', desc: 'Ángulo educativo + 60s' },
  { value: 'Twitter/X', label: 'Twitter / X', emoji: '🐦', desc: 'Comentarios unhinged en tiempo real' },
]

const CONTENT_TYPES = [
  { value: 'Viral Stunt', label: 'Viral Stunt', desc: 'Tipo "Duo is Dead" — evento que genera cobertura masiva' },
  { value: 'Trendjacking', label: 'Trendjacking', desc: 'Inserción en conversación existente con un ángulo de Duo' },
  { value: 'Unhinged Comments', label: 'Unhinged Comments', desc: 'Comentarios irreverentes en videos de otros' },
  { value: 'Original Series', label: 'Serie Original', desc: 'Contenido recurrente con personaje de Duo' },
  { value: 'UGC Campaign', label: 'Campaña UGC', desc: 'Desafío o hashtag que genera contenido de usuarios' },
  { value: 'Cultural Moment', label: 'Momento Cultural', desc: 'Activación en evento específico del mercado' },
]

const TONES = [
  { value: 'Irreverente', label: 'Irreverente', emoji: '😈' },
  { value: 'Humor oscuro', label: 'Humor oscuro', emoji: '🖤' },
  { value: 'Satírico', label: 'Satírico', emoji: '🎭' },
  { value: 'High energy', label: 'High energy', emoji: '⚡' },
  { value: 'Passive-aggressive', label: 'Passive-aggressive', emoji: '🙃' },
]

interface Props {
  input: CampaignInput
  onChange: (input: CampaignInput) => void
  onSubmit: () => void
  loading: boolean
}

export default function CampaignForm({ input, onChange, onSubmit, loading }: Props) {
  const toggleMarket = (market: string) => {
    const markets = input.markets.includes(market)
      ? input.markets.filter((m) => m !== market)
      : [...input.markets, market]
    onChange({ ...input, markets })
  }

  const isValid = input.markets.length > 0 && input.platform && input.contentType && input.tone

  return (
    <div className="space-y-6">
      {/* Markets */}
      <div>
        <label className="label">Mercado(s) target</label>
        <div className="flex flex-wrap gap-2">
          {MARKETS.map((market) => {
            const active = input.markets.includes(market)
            return (
              <button
                key={market}
                onClick={() => toggleMarket(market)}
                className={`px-4 py-2 rounded-2xl font-bold text-sm transition-all duration-200 border-2 ${
                  active
                    ? 'border-duo-green bg-duo-green/20 text-duo-green'
                    : 'border-gray-700 text-gray-400 hover:border-gray-500 hover:text-gray-300'
                }`}
              >
                {market}
              </button>
            )
          })}
          <button
            onClick={() =>
              onChange({
                ...input,
                markets: input.markets.length === MARKETS.length ? [] : [...MARKETS],
              })
            }
            className="px-4 py-2 rounded-2xl font-bold text-sm border-2 border-dashed border-gray-700 text-gray-500 hover:border-duo-green hover:text-duo-green transition-all"
          >
            LATAM completo
          </button>
        </div>
      </div>

      {/* Platform */}
      <div>
        <label className="label">Plataforma principal</label>
        <div className="grid grid-cols-2 gap-3">
          {PLATFORMS.map(({ value, label, emoji, desc }) => {
            const active = input.platform === value
            return (
              <button
                key={value}
                onClick={() => onChange({ ...input, platform: value })}
                className={`p-4 rounded-2xl text-left transition-all duration-200 border-2 ${
                  active
                    ? 'border-duo-green bg-duo-green/10'
                    : 'border-gray-800 bg-gray-800/50 hover:border-gray-700'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">{emoji}</span>
                  <span className={`font-bold text-sm ${active ? 'text-duo-green' : 'text-white'}`}>
                    {label}
                  </span>
                </div>
                <p className="text-xs text-gray-500">{desc}</p>
              </button>
            )
          })}
        </div>
      </div>

      {/* Content Type */}
      <div>
        <label className="label">Tipo de contenido</label>
        <div className="grid grid-cols-1 gap-2">
          {CONTENT_TYPES.map(({ value, label, desc }) => {
            const active = input.contentType === value
            return (
              <button
                key={value}
                onClick={() => onChange({ ...input, contentType: value })}
                className={`p-3 rounded-2xl text-left transition-all duration-200 border-2 flex items-start gap-3 ${
                  active
                    ? 'border-duo-green bg-duo-green/10'
                    : 'border-gray-800 hover:border-gray-700'
                }`}
              >
                <div
                  className={`w-4 h-4 mt-0.5 rounded-full border-2 flex-shrink-0 ${
                    active ? 'border-duo-green bg-duo-green' : 'border-gray-600'
                  }`}
                />
                <div>
                  <p className={`font-bold text-sm ${active ? 'text-duo-green' : 'text-white'}`}>
                    {label}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Tone */}
      <div>
        <label className="label">Tono</label>
        <div className="flex flex-wrap gap-2">
          {TONES.map(({ value, label, emoji }) => {
            const active = input.tone === value
            return (
              <button
                key={value}
                onClick={() => onChange({ ...input, tone: value })}
                className={`px-4 py-2 rounded-2xl font-bold text-sm transition-all duration-200 border-2 flex items-center gap-2 ${
                  active
                    ? 'border-duo-yellow bg-duo-yellow/20 text-duo-yellow'
                    : 'border-gray-700 text-gray-400 hover:border-gray-500 hover:text-gray-300'
                }`}
              >
                <span>{emoji}</span>
                {label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Cultural moment */}
      <div>
        <label className="label">
          Momento cultural / contexto{' '}
          <span className="text-gray-600 normal-case tracking-normal font-normal">(opcional)</span>
        </label>
        <input
          type="text"
          value={input.culturalMoment}
          onChange={(e) => onChange({ ...input, culturalMoment: e.target.value })}
          placeholder="Ej: regreso a clases, estreno de serie, elecciones, trend viral esta semana..."
          className="input-field"
          maxLength={150}
        />
      </div>

      {/* Submit */}
      <button
        onClick={onSubmit}
        disabled={!isValid || loading}
        className="btn-primary w-full flex items-center justify-center gap-3 text-base py-4"
      >
        {loading ? (
          <>
            <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            Generando campaña...
          </>
        ) : (
          <>
            <span>🦉</span>
            Generar campaña
          </>
        )}
      </button>
    </div>
  )
}
