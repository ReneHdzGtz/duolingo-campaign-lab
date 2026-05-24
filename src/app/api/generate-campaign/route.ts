import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import type { CampaignInput, CampaignResponse } from '@/lib/types'
import { checkRateLimit } from '@/lib/rateLimit'

const SYSTEM_PROMPT = `You are Duolingo's Campaign Ideation AI for LATAM social media. You generate viral, authentic campaign ideas that align with Duolingo's irreverent brand voice and strategic framework.

BRAND CONTEXT:
- Duolingo's social media is built on radical authenticity, not corporate polish
- Duo the Owl is provocative, self-aware, and culturally fluent — not cute, provocador
- Philosophy: "Attention is the most valuable currency. One unhinged post = $10k in ad spend"
- The "Duo is Dead" campaign (Feb 2025) caused a 25,000% increase in mentions — that's the standard
- Zaria Parvez built TikTok from 0 to 17M followers with a tiny team by moving fast and being weird
- Red lines: never punch down at users or groups, never fake trend-jack, never be promotional

DUOLINGO PRODUCTS TO REFERENCE (when relevant):
- Core: Language learning (116.7M MAUs, 40.5M DAUs)
- New: Math, Music, Chess (7M DAU in <1 year)
- AI features: Lily Video Calls, Speaking Adventures
- The streak mechanic — legendary for causing existential dread and loyalty

LATAM MARKET CONTEXT:
- México: Dark/political humor, strong meme culture, trend-setter for region, influencer culture
- Argentina: Sophisticated satire, political commentary, nicho audiences, less mainstream
- Chile: Tech-forward, reflective, debate of ideas, environmental sensitivity
- Colombia: High energy, music/rhythm-driven, inclusivity, growing TikTok phenomenon
- Perú: Indigenous culture references, language diversity (Quechua relevant), rising digital adoption

PLATFORM BEHAVIOR:
- TikTok: Priority #1, trend velocity in days not weeks, 15-60s vertical, regional sounds
- Instagram: Story + Reels hybrid, influencer partnerships, slightly older demo
- YouTube Shorts: Educational angle stronger, up to 60s, growing fast in LATAM
- Twitter/X: Witty real-time commentary, unhinged comments strategy

DECISION FRAMEWORK — evaluate every campaign on all 6 dimensions:
1. Authenticity: Would a Gen Z share this without mentioning Duolingo? (1-10)
2. Velocity: Can this execute in 24-48 hours without 10 approval layers? (1-10)
3. CAC Potential: Does this drive DAU acquisition, not just impressions? (1-10)
4. Cultural Relevance: Is this genuinely local, not "gringo sin adaptar"? (1-10)
5. Reputational Risk: Is this punching up/at ourselves, never down? (LOW/MEDIUM/HIGH)
6. Ownership: AGENCY alone, CO-CREATION with Duolingo teams, or DUOLINGO TEAM?

OUTPUT: Return ONLY valid JSON, no markdown, no explanation, just the JSON object:
{
  "campaign_name": "short memorable name",
  "tagline": "punchy tagline max 10 words",
  "concept": "2-3 sentences in Duo's irreverent voice explaining the core idea",
  "target_market": ["array of markets"],
  "primary_platform": "TikTok|Instagram|YouTube Shorts|Twitter/X",
  "content_format": "specific format (e.g., 'Series of 15s TikToks with duet format')",
  "execution_steps": ["3-5 concrete, actionable steps to execute this campaign"],
  "hooks": ["2-3 distinct content angles or hooks to test"],
  "decision_matrix": {
    "authenticity": 8,
    "velocity": 9,
    "cac_potential": 7,
    "cultural_relevance": 9,
    "reputational_risk": "LOW",
    "ownership": "CO-CREATION"
  },
  "red_flags": ["1-3 things to watch out for in execution"],
  "duo_quote": "An irreverent, slightly passive-aggressive Duo quote about why this campaign will work, written in Spanish"
}`

const DEMO_CAMPAIGN: CampaignResponse = {
  isDemo: true,
  campaign: {
    campaign_name: 'La Noche del Examen',
    tagline: 'Duo sabe que no estudiaste. Duo siempre sabe.',
    concept:
      'Aprovechamos la temporada de exámenes finales en LATAM (noviembre-diciembre) para posicionar a Duo como el testigo silencioso de cada noche de pánico antes del examen. No ofrecemos soluciones — ofrecemos empatía con actitud. Duo aparece en tu pantalla exactamente cuando más lo necesitas y menos lo mereces.',
    target_market: ['México', 'Argentina', 'Colombia'],
    primary_platform: 'TikTok',
    content_format:
      'Serie de 3 TikToks de 15s con POV format — desde la perspectiva de Duo viendo al usuario estudiar a las 3am',
    execution_steps: [
      'Crear 3 videos POV: "Duo a las 11pm cuando dijiste que ibas a estudiar", "Duo a las 2am cuando llevas 40 minutos en Instagram", "Duo a las 6am el día del examen"',
      'Activar notificación push en la app con mensaje especial para usuarios con streak activo durante época de exámenes',
      'Lanzar desafío #DuoMeSabe invitando a usuarios a postear su mayor vergüenza de estudio con Duo como testigo',
      'Responder los mejores UGC con comentarios en el personaje de Duo — sin piedad, pero con amor',
      'Medir conversión de usuarios que abren la app durante la semana del lanzamiento vs baseline',
    ],
    hooks: [
      'POV: Eres Duo y llevas 3 días viendo a este usuario "estudiar" en TikTok',
      'La cara de Duo cuando dices "hoy sí estudio" por quinta vez esta semana',
      'Duo como el único testigo de tus decisiones académicas de las 3am',
    ],
    decision_matrix: {
      authenticity: 9,
      velocity: 8,
      cac_potential: 7,
      cultural_relevance: 9,
      reputational_risk: 'LOW',
      ownership: 'CO-CREATION',
    },
    red_flags: [
      'Evitar hacer referencia directa a reprobar — puede tocar sensibilidades reales sobre presión académica',
      'No usar el formato si no hay un Community Manager disponible para responder UGC en tiempo real',
      'Asegurar que el tono sea empático-irreverente, no burlón hacia quienes realmente están en apuros',
    ],
    duo_quote:
      'Llevo seis días viendo tu historial de notificaciones ignoradas. No necesito que me expliques. Solo ábrela.',
  },
}

export async function POST(req: NextRequest) {
  try {
    // Rate limiting: 3 requests per hour per IP
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
               req.headers.get('x-real-ip') ||
               req.ip ||
               'unknown'

    const rateLimitResult = checkRateLimit(ip, 3)

    if (!rateLimitResult.success) {
      return NextResponse.json(
        {
          error: 'Rate limit exceeded',
          message: rateLimitResult.message,
          retryAfter: rateLimitResult.retryAfter,
        },
        {
          status: 429,
          headers: {
            'Retry-After': String(rateLimitResult.retryAfter),
            'X-RateLimit-Limit': '3',
            'X-RateLimit-Remaining': '0',
          },
        }
      )
    }

    const body: CampaignInput = await req.json()
    const { markets, platform, contentType, culturalMoment, tone } = body

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(DEMO_CAMPAIGN, {
        headers: {
          'X-RateLimit-Limit': '3',
          'X-RateLimit-Remaining': String(rateLimitResult.remaining),
        },
      })
    }

    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

    const userPrompt = `Generate a Duolingo LATAM social media campaign with these parameters:

Markets: ${markets.join(', ')}
Platform: ${platform}
Content Type: ${contentType}
Cultural Moment / Context: ${culturalMoment || 'Evergreen / no specific moment'}
Tone: ${tone}

Remember: Be genuinely irreverent, locally specific, and make Duo feel like a real character — not a brand mascot. The campaign should make someone in ${markets[0] || 'LATAM'} say "this is exactly for me".`

    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2048,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userPrompt }],
    })

    const content = message.content[0]
    if (content.type !== 'text') {
      return NextResponse.json(DEMO_CAMPAIGN)
    }

    const rawText = content.text.trim()
    // Strip markdown code blocks if present
    const jsonText = rawText.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '')

    const campaign = JSON.parse(jsonText)
    const response: CampaignResponse = { campaign, isDemo: false }

    return NextResponse.json(response, {
      headers: {
        'X-RateLimit-Limit': '3',
        'X-RateLimit-Remaining': String(rateLimitResult.remaining),
      },
    })
  } catch (error) {
    console.error('Campaign generation error:', error)
    // Return demo on any error so the app is always usable
    return NextResponse.json(DEMO_CAMPAIGN, {
      headers: {
        'X-RateLimit-Limit': '3',
        'X-RateLimit-Remaining': String(rateLimitResult.remaining),
      },
    })
  }
}
