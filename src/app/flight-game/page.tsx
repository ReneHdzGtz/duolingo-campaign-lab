import type { Metadata } from 'next'
import GameCanvas from '@/components/FlightGame/GameCanvas'

export const metadata: Metadata = {
  title: "Duo's Flight — Duolingo Campaign Lab",
  description:
    "Duo vuela entre obstáculos mientras te recuerda pasivo-agresivamente que no has practicado. Don't break your streak.",
}

export default function FlightGamePage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 bg-duo-yellow/10 border border-duo-yellow/20 rounded-full px-4 py-2 mb-6">
          <span className="text-duo-yellow text-sm font-bold">Don't break your streak</span>
        </div>
        <h1 className="text-4xl font-black text-white mb-3">Duo's Flight Game</h1>
        <p className="text-gray-400 max-w-md mx-auto">
          Duo vuela. Tú fallas. Él te lo recuerda pasivo-agresivamente.
          Tap en el canvas o presiona <kbd className="bg-gray-800 border border-gray-700 rounded px-2 py-0.5 text-xs font-mono">Space</kbd> para volar.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-10 items-start justify-center">
        {/* Game */}
        <div className="w-full max-w-md mx-auto lg:mx-0">
          <GameCanvas />
        </div>

        {/* Side info */}
        <div className="w-full lg:w-72 space-y-4">
          <div className="card">
            <h3 className="font-black text-white mb-3">Cómo jugar</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex gap-2">
                <span className="text-duo-green">→</span>
                Tap en la pantalla o <kbd className="bg-gray-800 border border-gray-700 rounded px-1 text-xs">Space</kbd> para hacer volar a Duo
              </li>
              <li className="flex gap-2">
                <span className="text-duo-green">→</span>
                Pasa entre los obstáculos sin chocar
              </li>
              <li className="flex gap-2">
                <span className="text-duo-green">→</span>
                Cada par de obstáculos pasado = +1 punto
              </li>
              <li className="flex gap-2">
                <span className="text-duo-green">→</span>
                Tap para reiniciar después de morir
              </li>
            </ul>
          </div>

          <div className="card">
            <h3 className="font-black text-white mb-3">Mensajes de Duo</h3>
            <div className="space-y-2">
              {[
                '¿Seis días sin practicar? CLARO que chocaste.',
                'Duo no puede ser el único que trabaja aquí.',
                'Estás en el 5% inferior de los jugadores.',
              ].map((msg) => (
                <div
                  key={msg}
                  className="bg-gray-800 rounded-2xl px-3 py-2 text-xs text-gray-400 italic"
                >
                  "{msg}"
                </div>
              ))}
              <p className="text-xs text-gray-600 text-center">+9 más</p>
            </div>
          </div>

          <div className="card border-duo-green/20">
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-2">
              Sobre el juego
            </p>
            <p className="text-xs text-gray-500 leading-relaxed">
              Inspirado en la mecánica del streak de Duolingo — el motor de retención más
              efectivo en la historia de las apps de educación. 40.5M DAUs lo usan diariamente.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
