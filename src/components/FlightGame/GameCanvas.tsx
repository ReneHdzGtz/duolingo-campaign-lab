'use client'

import { useRef, useEffect, useCallback, useState } from 'react'

const W = 400
const H = 600
const DUO_X = 80
const DUO_RADIUS = 22
const GRAVITY = 0.45
const FLAP_FORCE = -8.5
const PIPE_WIDTH = 58
const PIPE_GAP = 162
const PIPE_SPEED = 2.6
const PIPE_INTERVAL = 190 // frames between new pipes
const GROUND_H = 60

const DEATH_MESSAGES = [
  '¿Seis días sin practicar? CLARO que chocaste.',
  'Duo no puede ser el único que trabaja aquí.',
  'Tu español es mejor que tu vuelo. Y eso es decir mucho.',
  'El examen de vuelo no fue tan fácil, ¿verdad?',
  'La próxima vez practica un poco más. O no. A mí qué.',
  'STREAK PERDIDO. El juego también.',
  '¿Vas a intentarlo de nuevo o también abandonas?',
  "I'd say 'nice try' but it really wasn't.",
  'Por favor recuerda practicar mañana. Y volar.',
  'Estás en el 5% inferior de los jugadores. Impresionante.',
  '¿Eso fue intencional? No puede haber sido intencional.',
  'Duo ha visto cosas. Esto definitivamente fue una de ellas.',
]

interface Pipe {
  x: number
  topH: number
  scored: boolean
}

type GameStatus = 'idle' | 'playing' | 'dead'

function drawDuo(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.25)'
  ctx.beginPath()
  ctx.ellipse(3, DUO_RADIUS + 4, DUO_RADIUS - 4, 6, 0, 0, Math.PI * 2)
  ctx.fill()

  // Body
  ctx.fillStyle = '#58CC02'
  ctx.beginPath()
  ctx.arc(0, 0, DUO_RADIUS, 0, Math.PI * 2)
  ctx.fill()

  // Belly
  ctx.fillStyle = '#7AE028'
  ctx.beginPath()
  ctx.ellipse(0, 5, 12, 15, 0, 0, Math.PI * 2)
  ctx.fill()

  // Left eye white
  ctx.fillStyle = '#FFFFFF'
  ctx.beginPath()
  ctx.ellipse(-9, -5, 7, 9, 0, 0, Math.PI * 2)
  ctx.fill()

  // Right eye white
  ctx.beginPath()
  ctx.ellipse(9, -5, 7, 9, 0, 0, Math.PI * 2)
  ctx.fill()

  // Left pupil
  ctx.fillStyle = '#1a1a1a'
  ctx.beginPath()
  ctx.arc(-8, -4, 3.5, 0, Math.PI * 2)
  ctx.fill()

  // Right pupil
  ctx.beginPath()
  ctx.arc(10, -4, 3.5, 0, Math.PI * 2)
  ctx.fill()

  // Left eye shine
  ctx.fillStyle = '#FFFFFF'
  ctx.beginPath()
  ctx.arc(-6, -6, 1.5, 0, Math.PI * 2)
  ctx.fill()

  // Right eye shine
  ctx.beginPath()
  ctx.arc(12, -6, 1.5, 0, Math.PI * 2)
  ctx.fill()

  // Beak
  ctx.fillStyle = '#FF9600'
  ctx.beginPath()
  ctx.moveTo(14, 2)
  ctx.lineTo(26, 6)
  ctx.lineTo(14, 10)
  ctx.closePath()
  ctx.fill()

  // Eyebrows (perpetually concerned)
  ctx.strokeStyle = '#1a1a1a'
  ctx.lineWidth = 2.5
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-16, -16)
  ctx.lineTo(-3, -12)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(4, -12)
  ctx.lineTo(17, -16)
  ctx.stroke()

  // Ear tufts
  ctx.fillStyle = '#46A302'
  ctx.beginPath()
  ctx.moveTo(-18, -16)
  ctx.lineTo(-12, -28)
  ctx.lineTo(-6, -16)
  ctx.closePath()
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(6, -16)
  ctx.lineTo(12, -28)
  ctx.lineTo(18, -16)
  ctx.closePath()
  ctx.fill()

  ctx.restore()
}

function drawPipe(ctx: CanvasRenderingContext2D, x: number, topH: number) {
  const bottomY = topH + PIPE_GAP
  const bottomH = H - GROUND_H - bottomY

  // Top pipe body
  const grad1 = ctx.createLinearGradient(x, 0, x + PIPE_WIDTH, 0)
  grad1.addColorStop(0, '#1a2e1a')
  grad1.addColorStop(0.4, '#2d5a2d')
  grad1.addColorStop(1, '#1a2e1a')
  ctx.fillStyle = grad1
  ctx.fillRect(x, 0, PIPE_WIDTH, topH)

  // Top pipe cap
  const capH = 16
  ctx.fillStyle = '#46A302'
  ctx.beginPath()
  ctx.roundRect(x - 5, topH - capH, PIPE_WIDTH + 10, capH, [0, 0, 4, 4])
  ctx.fill()
  // Cap highlight
  ctx.fillStyle = '#58CC02'
  ctx.fillRect(x - 2, topH - capH + 2, 8, capH - 4)

  // Bottom pipe body
  const grad2 = ctx.createLinearGradient(x, 0, x + PIPE_WIDTH, 0)
  grad2.addColorStop(0, '#1a2e1a')
  grad2.addColorStop(0.4, '#2d5a2d')
  grad2.addColorStop(1, '#1a2e1a')
  ctx.fillStyle = grad2
  ctx.fillRect(x, bottomY, PIPE_WIDTH, bottomH)

  // Bottom pipe cap
  ctx.fillStyle = '#46A302'
  ctx.beginPath()
  ctx.roundRect(x - 5, bottomY, PIPE_WIDTH + 10, capH, [4, 4, 0, 0])
  ctx.fill()
  ctx.fillStyle = '#58CC02'
  ctx.fillRect(x - 2, bottomY + 2, 8, capH - 4)
}

function drawBackground(ctx: CanvasRenderingContext2D, frame: number) {
  // Sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, H - GROUND_H)
  skyGrad.addColorStop(0, '#0f172a')
  skyGrad.addColorStop(0.6, '#1e293b')
  skyGrad.addColorStop(1, '#0f2010')
  ctx.fillStyle = skyGrad
  ctx.fillRect(0, 0, W, H - GROUND_H)

  // Stars (static)
  ctx.fillStyle = 'rgba(255,255,255,0.5)'
  const stars = [
    [50, 40], [120, 20], [200, 60], [280, 30], [350, 50],
    [80, 80], [160, 15], [330, 70], [30, 110], [240, 25],
  ]
  stars.forEach(([sx, sy]) => {
    ctx.beginPath()
    ctx.arc(sx, sy, 1, 0, Math.PI * 2)
    ctx.fill()
  })

  // Ground
  const groundGrad = ctx.createLinearGradient(0, H - GROUND_H, 0, H)
  groundGrad.addColorStop(0, '#14532d')
  groundGrad.addColorStop(0.3, '#166534')
  groundGrad.addColorStop(1, '#052e16')
  ctx.fillStyle = groundGrad
  ctx.fillRect(0, H - GROUND_H, W, GROUND_H)

  // Ground grid lines (scrolling)
  const lineSpacing = 40
  const offset = (frame * PIPE_SPEED * 0.5) % lineSpacing
  ctx.strokeStyle = 'rgba(34, 197, 94, 0.15)'
  ctx.lineWidth = 1
  for (let lx = -offset; lx < W; lx += lineSpacing) {
    ctx.beginPath()
    ctx.moveTo(lx, H - GROUND_H)
    ctx.lineTo(lx, H)
    ctx.stroke()
  }
}

function drawHUD(ctx: CanvasRenderingContext2D, score: number, highScore: number) {
  // Score
  ctx.fillStyle = 'white'
  ctx.font = 'bold 36px Nunito, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.shadowColor = 'rgba(0,0,0,0.5)'
  ctx.shadowBlur = 6
  ctx.fillText(String(score), W / 2, 60)
  ctx.shadowBlur = 0

  // High score
  ctx.font = 'bold 13px Nunito, system-ui, sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.5)'
  ctx.fillText(`MEJOR: ${highScore}`, W / 2, 80)
  ctx.textAlign = 'left'
}

function drawIdleScreen(ctx: CanvasRenderingContext2D, frame: number) {
  // Pulsing glow
  const pulse = Math.sin(frame * 0.05) * 0.3 + 0.7
  ctx.fillStyle = `rgba(88, 204, 2, ${pulse * 0.12})`
  ctx.beginPath()
  ctx.arc(W / 2, H / 2 - 60, 60, 0, Math.PI * 2)
  ctx.fill()

  // Title
  ctx.fillStyle = 'white'
  ctx.font = 'black 28px Nunito, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.shadowColor = 'rgba(0,0,0,0.6)'
  ctx.shadowBlur = 8
  ctx.fillText("Duo's Flight", W / 2, H / 2 + 30)
  ctx.shadowBlur = 0

  ctx.font = 'bold 15px Nunito, system-ui, sans-serif'
  ctx.fillStyle = '#58CC02'
  ctx.fillText('Tap / Space para volar', W / 2, H / 2 + 60)

  ctx.font = 'bold 12px Nunito, system-ui, sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.4)'
  ctx.fillText("Don't break your streak", W / 2, H / 2 + 82)
  ctx.textAlign = 'left'
}

function drawDeadScreen(
  ctx: CanvasRenderingContext2D,
  score: number,
  highScore: number,
  message: string
) {
  // Overlay
  ctx.fillStyle = 'rgba(0,0,0,0.7)'
  ctx.fillRect(0, 0, W, H)

  // Card
  const cardX = 30
  const cardY = H / 2 - 130
  const cardW = W - 60
  const cardH = 260
  ctx.fillStyle = '#111827'
  ctx.beginPath()
  ctx.roundRect(cardX, cardY, cardW, cardH, 20)
  ctx.fill()
  ctx.strokeStyle = '#374151'
  ctx.lineWidth = 1.5
  ctx.stroke()

  // "STREAK ROTO"
  ctx.fillStyle = '#FF4B4B'
  ctx.font = 'black 18px Nunito, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('STREAK ROTO', W / 2, cardY + 36)

  // Score
  ctx.fillStyle = 'white'
  ctx.font = 'black 52px Nunito, system-ui, sans-serif'
  ctx.fillText(String(score), W / 2, cardY + 96)

  // Best
  const isNew = score > 0 && score >= highScore
  ctx.font = 'bold 13px Nunito, system-ui, sans-serif'
  ctx.fillStyle = isNew ? '#FFC800' : 'rgba(255,255,255,0.4)'
  ctx.fillText(isNew ? '🏆 NUEVO RECORD' : `Mejor: ${highScore}`, W / 2, cardY + 118)

  // Duo message
  ctx.font = 'bold 13px Nunito, system-ui, sans-serif'
  ctx.fillStyle = '#9ca3af'
  const maxW = cardW - 40
  const words = message.split(' ')
  let line = ''
  let lineY = cardY + 150
  for (const word of words) {
    const testLine = line + word + ' '
    const metrics = ctx.measureText(testLine)
    if (metrics.width > maxW && line !== '') {
      ctx.fillText(line.trim(), W / 2, lineY)
      line = word + ' '
      lineY += 18
    } else {
      line = testLine
    }
  }
  if (line) ctx.fillText(line.trim(), W / 2, lineY)

  // Restart hint
  ctx.font = 'bold 13px Nunito, system-ui, sans-serif'
  ctx.fillStyle = '#58CC02'
  ctx.fillText('Tap para intentarlo de nuevo', W / 2, cardY + cardH - 20)
  ctx.textAlign = 'left'
}

export default function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const statusRef = useRef<GameStatus>('idle')
  const duoRef = useRef({ y: H / 2, vel: 0, angle: 0 })
  const pipesRef = useRef<Pipe[]>([])
  const scoreRef = useRef(0)
  const frameRef = useRef(0)
  const rafRef = useRef<number>(0)
  const messageRef = useRef(DEATH_MESSAGES[0])

  const [displayScore, setDisplayScore] = useState(0)
  const [highScore, setHighScore] = useState(0)
  const [status, setStatus] = useState<GameStatus>('idle')

  // Load high score from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('duo-flight-highscore')
    if (saved) setHighScore(parseInt(saved, 10))
  }, [])

  const flap = useCallback(() => {
    if (statusRef.current === 'dead') {
      // Restart
      duoRef.current = { y: H / 2, vel: 0, angle: 0 }
      pipesRef.current = []
      scoreRef.current = 0
      frameRef.current = 0
      setDisplayScore(0)
      statusRef.current = 'playing'
      setStatus('playing')
      return
    }
    if (statusRef.current === 'idle') {
      statusRef.current = 'playing'
      setStatus('playing')
    }
    duoRef.current.vel = FLAP_FORCE
  }, [])

  const die = useCallback(() => {
    statusRef.current = 'dead'
    setStatus('dead')
    messageRef.current = DEATH_MESSAGES[Math.floor(Math.random() * DEATH_MESSAGES.length)]

    const newHigh = Math.max(scoreRef.current, highScore)
    if (scoreRef.current > 0) {
      setHighScore(newHigh)
      localStorage.setItem('duo-flight-highscore', String(newHigh))
    }
  }, [highScore])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const loop = () => {
      const frame = frameRef.current
      const duoState = duoRef.current
      const pipes = pipesRef.current
      const gameStatus = statusRef.current

      // Update
      if (gameStatus === 'playing') {
        // Physics
        duoState.vel += GRAVITY
        duoState.y += duoState.vel
        duoState.angle = Math.min(Math.max(duoState.vel * 0.06, -0.4), 0.6)

        // Spawn pipes
        if (frame > 0 && frame % PIPE_INTERVAL === 0) {
          const minTopH = 60
          const maxTopH = H - GROUND_H - PIPE_GAP - 60
          const topH = Math.floor(Math.random() * (maxTopH - minTopH) + minTopH)
          pipes.push({ x: W + 10, topH, scored: false })
        }

        // Move pipes + score
        for (let i = pipes.length - 1; i >= 0; i--) {
          pipes[i].x -= PIPE_SPEED
          if (!pipes[i].scored && pipes[i].x + PIPE_WIDTH < DUO_X) {
            pipes[i].scored = true
            scoreRef.current += 1
            setDisplayScore(scoreRef.current)
          }
          if (pipes[i].x + PIPE_WIDTH < 0) pipes.splice(i, 1)
        }

        // Boundary checks
        if (duoState.y + DUO_RADIUS > H - GROUND_H || duoState.y - DUO_RADIUS < 0) {
          die()
        }

        // Collision with pipes
        for (const pipe of pipes) {
          const px = pipe.x
          const py1 = pipe.topH
          const py2 = pipe.topH + PIPE_GAP
          const dx = Math.max(px - DUO_X, 0, DUO_X - (px + PIPE_WIDTH))
          const dyTop = Math.max(0 - (duoState.y - DUO_RADIUS), duoState.y + DUO_RADIUS - py1)
          const dyBot = Math.max(py2 - (duoState.y - DUO_RADIUS), duoState.y + DUO_RADIUS - (H - GROUND_H))

          const hitTop = dx === 0 && duoState.y - DUO_RADIUS < py1 && DUO_X + DUO_RADIUS > px && DUO_X - DUO_RADIUS < px + PIPE_WIDTH
          const hitBot = dx === 0 && duoState.y + DUO_RADIUS > py2 && DUO_X + DUO_RADIUS > px && DUO_X - DUO_RADIUS < px + PIPE_WIDTH

          if (hitTop || hitBot) {
            die()
            break
          }
        }

        frameRef.current += 1
      }

      // Draw
      drawBackground(ctx, frame)

      for (const pipe of pipes) {
        drawPipe(ctx, pipe.x, pipe.topH)
      }

      // Duo (bob animation on idle)
      const displayY =
        gameStatus === 'idle'
          ? H / 2 - 60 + Math.sin(frame * 0.05) * 8
          : duoState.y
      const displayAngle = gameStatus === 'idle' ? Math.sin(frame * 0.05) * 0.1 : duoState.angle

      drawDuo(ctx, DUO_X, displayY, displayAngle)

      if (gameStatus !== 'dead') {
        drawHUD(ctx, scoreRef.current, highScore)
      }

      if (gameStatus === 'idle') {
        drawIdleScreen(ctx, frame)
        frameRef.current += 1
      }

      if (gameStatus === 'dead') {
        drawDeadScreen(ctx, scoreRef.current, highScore, messageRef.current)
      }

      rafRef.current = requestAnimationFrame(loop)
    }

    rafRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafRef.current)
  }, [die, highScore])

  // Input handlers
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault()
        flap()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [flap])

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className="relative cursor-pointer select-none"
        style={{ width: '100%', maxWidth: W }}
        onClick={flap}
      >
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          className="w-full h-auto rounded-3xl border border-gray-800"
          style={{ imageRendering: 'pixelated' }}
        />
      </div>

      <div className="flex gap-6 text-center">
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Score</p>
          <p className="text-2xl font-black text-white">{displayScore}</p>
        </div>
        <div className="w-px bg-gray-800" />
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Mejor</p>
          <p className="text-2xl font-black text-duo-yellow">{highScore}</p>
        </div>
        <div className="w-px bg-gray-800" />
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Control</p>
          <p className="text-sm font-bold text-gray-400">Tap / Space</p>
        </div>
      </div>
    </div>
  )
}
