import Link from 'next/link'

const STATS = [
  { value: '116.7M', label: 'MAUs globales' },
  { value: '40.5M', label: 'DAUs activos' },
  { value: '17M', label: 'Seguidores TikTok' },
  { value: '25,000%', label: 'Aumento en menciones — "Duo is Dead"' },
]

const PILLARS = [
  {
    emoji: '🦉',
    title: 'Personificación de Duo',
    desc: 'No es cute, es provocador. Se inserta en conversaciones de forma irreverente con opiniones y personalidad reales.',
  },
  {
    emoji: '😈',
    title: 'Unhinged Comments',
    desc: 'Nació de una limitación: sin presupuesto para TikTok propio, empezaron a comentar en videos de otros. Funciona mejor.',
  },
  {
    emoji: '⚡',
    title: 'Speed Beats Perfection',
    desc: 'Un post unhinged = $10k en ad spend. Velocity wins. Fail fast, iterate, move on. Data over intuition.',
  },
  {
    emoji: '🌎',
    title: 'Cultural Fluency LATAM',
    desc: 'LATAM rechaza lo "gringo sin adaptar". Cada mercado — MX, AR, CL, CO, PE — requiere entender contexto local real.',
  },
]

export default function HomePage() {
  return (
    <div className="max-w-6xl mx-auto px-4">
      {/* Hero */}
      <section className="py-20 text-center">
        <div className="inline-flex items-center gap-2 bg-duo-green/10 border border-duo-green/20 rounded-full px-4 py-2 mb-8">
          <span className="text-duo-green text-sm font-bold">Social Media Manager LATAM — Application Tool</span>
        </div>

        <div className="text-7xl mb-6 animate-float inline-block">🦉</div>

        <h1 className="text-5xl md:text-6xl font-black text-white mb-4 leading-tight">
          Duolingo{' '}
          <span className="text-duo-green">Campaign Lab</span>
        </h1>

        <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          Generador de campañas AI para Duolingo LATAM + el juego de Duo.
          Basado en el playbook real de la marca: irreverente, veloz, auténtico.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/campaign-generator" className="btn-primary text-base px-8 py-4">
            Generar campaña
          </Link>
          <Link href="/flight-game" className="btn-secondary text-base px-8 py-4">
            Jugar con Duo
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section className="border border-gray-800 rounded-3xl p-8 mb-16 grid grid-cols-2 md:grid-cols-4 gap-8">
        {STATS.map(({ value, label }) => (
          <div key={label} className="text-center">
            <p className="text-3xl font-black text-duo-green mb-1">{value}</p>
            <p className="text-sm text-gray-500 font-bold">{label}</p>
          </div>
        ))}
      </section>

      {/* Features */}
      <section className="grid md:grid-cols-2 gap-6 mb-16">
        {/* Campaign Generator card */}
        <Link
          href="/campaign-generator"
          className="card group hover:border-duo-green/50 transition-all duration-300 flex flex-col"
        >
          <div className="flex items-start justify-between mb-4">
            <div className="w-14 h-14 rounded-2xl bg-duo-green/20 flex items-center justify-center text-2xl">
              🧠
            </div>
            <span className="text-gray-600 group-hover:text-duo-green transition-colors text-lg font-bold">
              →
            </span>
          </div>
          <h2 className="text-xl font-black text-white mb-2">Campaign Ideation Generator</h2>
          <p className="text-gray-400 text-sm leading-relaxed flex-1">
            Genera campañas de social media usando el framework de decisión real de Duolingo:
            Authenticity, Velocity, CAC Potential, Cultural Relevance, Risk y Ownership.
            Powered by Claude AI.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {['TikTok', 'Instagram', 'YouTube Shorts', 'Twitter/X'].map((p) => (
              <span key={p} className="badge-blue text-xs">{p}</span>
            ))}
          </div>
        </Link>

        {/* Flight Game card */}
        <Link
          href="/flight-game"
          className="card group hover:border-duo-yellow/50 transition-all duration-300 flex flex-col"
        >
          <div className="flex items-start justify-between mb-4">
            <div className="w-14 h-14 rounded-2xl bg-duo-yellow/20 flex items-center justify-center text-2xl">
              🦉
            </div>
            <span className="text-gray-600 group-hover:text-duo-yellow transition-colors text-lg font-bold">
              →
            </span>
          </div>
          <h2 className="text-xl font-black text-white mb-2">Duo's Flight Game</h2>
          <p className="text-gray-400 text-sm leading-relaxed flex-1">
            Duo vuela entre obstáculos mientras te recuerda pasivo-agresivamente que no has
            practicado. Mensajes de muerte únicos garantizados. High score guardado en local.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {["Don't break your streak", 'Tap / Space', 'High score'].map((t) => (
              <span key={t} className="badge-yellow text-xs">{t}</span>
            ))}
          </div>
        </Link>
      </section>

      {/* Brand pillars */}
      <section className="mb-20">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-black text-white mb-2">Los 5 pilares de Duolingo Social</h2>
          <p className="text-gray-500">
            Framework extraído del playbook real de la marca — base del generador.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
          {PILLARS.map(({ emoji, title, desc }) => (
            <div key={title} className="card text-center">
              <div className="text-3xl mb-3">{emoji}</div>
              <h3 className="font-black text-white text-sm mb-2">{title}</h3>
              <p className="text-gray-500 text-xs leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-8 text-center">
        <p className="text-gray-600 text-sm">
          Basado en investigación real de Duolingo LATAM — May 2026 · Powered by Claude AI
        </p>
      </footer>
    </div>
  )
}
