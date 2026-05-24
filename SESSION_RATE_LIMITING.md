# Implementación de Rate Limiting - Sesión Completa

**Fecha**: 23 de Mayo 2026
**Usuario**: René Hdz
**Proyecto**: duolingo-campaign-lab
**Objetivo**: Agregar límite de 3 solicitudes por IP al endpoint `/api/generate-campaign`

---

## 📋 Resumen Ejecutivo

Se implementó **rate limiting por IP** que limita a **3 solicitudes por hora** al endpoint que genera campañas con Claude AI. El sistema:
- ✅ Extrae la IP del cliente correctamente en Vercel
- ✅ Rechaza solicitudes con HTTP 429 cuando se excede el límite
- ✅ Incluye headers informativos en todas las respuestas
- ✅ Funciona sin dependencias adicionales (en memoria)
- ✅ Está integrado con la API de Anthropic

---

## 🔧 Cambios Implementados

### 1. Crear `src/lib/rateLimit.ts` ✨ NUEVO

Archivo de utilidad que gestiona el rate limiting:

```typescript
// Rate limiting store: IP -> { count, resetTime }
const requestCounts = new Map<string, { count: number; resetTime: number }>();

const DEFAULT_LIMIT = 3;
const WINDOW_MS = 60 * 60 * 1000; // 1 hora

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  retryAfter?: number;
  message?: string;
}

/**
 * Check if an IP has exceeded rate limit
 */
export function checkRateLimit(ip: string, limit = DEFAULT_LIMIT): RateLimitResult {
  const now = Date.now();
  const record = requestCounts.get(ip);

  // New IP or window expired
  if (!record || now > record.resetTime) {
    requestCounts.set(ip, { count: 1, resetTime: now + WINDOW_MS });
    return {
      success: true,
      remaining: limit - 1,
    };
  }

  // Check if limit exceeded
  if (record.count >= limit) {
    const retryAfterSeconds = Math.ceil((record.resetTime - now) / 1000);
    return {
      success: false,
      remaining: 0,
      retryAfter: retryAfterSeconds,
      message: `Rate limit exceeded. Maximum ${limit} requests per hour. Try again in ${retryAfterSeconds} seconds.`,
    };
  }

  // Increment and allow
  record.count++;
  return {
    success: true,
    remaining: limit - record.count,
  };
}
```

**Funciones disponibles**:
- `checkRateLimit(ip, limit)` - Verifica límite
- `getRateLimitStatus(ip)` - Obtiene status (debug)
- `clearRateLimit(ip)` - Limpia límite de una IP (admin)
- `clearAllRateLimits()` - Limpia todos los límites

### 2. Modificar `src/app/api/generate-campaign/route.ts` 📝 MODIFICADO

**Cambios**:
- Importó `checkRateLimit`
- Extrajo IP del request (compatible con Vercel)
- Verificó límite **ANTES** del try-catch (importante para scope)
- Retorna HTTP 429 si se excede límite
- Incluye headers en todas las respuestas

**Puntos clave del código**:

```typescript
import { checkRateLimit } from '@/lib/rateLimit'

export async function POST(req: NextRequest) {
  // Rate limiting FUERA del try-catch para acceso en catch
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
             req.headers.get('x-real-ip') ||
             req.ip ||
             'unknown'

  const rateLimitResult = checkRateLimit(ip, 3)

  try {
    // Verificar límite primero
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
    // ... resto del código
  }
}
```

### 3. Crear `RATE_LIMITING.md` 📖 DOCUMENTACIÓN

Documentación completa sobre el rate limiting, incluyendo:
- Cómo funciona
- Headers de respuesta
- Ejemplos de uso
- Implementación con Redis para Vercel
- Testing
- Admin utilities

---

## 🚨 Errores Encontrados y Resueltos

### Error 1: TypeScript - Cannot find name 'rateLimitResult'
**Causa**: `rateLimitResult` estaba declarado dentro del bloque `try`, así que no era accesible en el bloque `catch`.

**Solución**: Mover la declaración **fuera** del `try-catch` para que sea accesible en toda la función.

**Commit**: `2be951e`

---

## 🔑 Configuración de API Key

### Paso 1: Obtener API Key
```bash
# Ve a https://console.anthropic.com/dashboard
# Copia tu API key (comienza con sk-ant-)
```

### Paso 2: Crear `.env.local`
```bash
echo 'ANTHROPIC_API_KEY=sk-ant-v7xxxxxxxxxxxxxx' > .env.local
```

⚠️ **Importante**: El archivo debe ser así:
```
ANTHROPIC_API_KEY=sk-ant-v7xxxxxxxxxxxxxx
```

NO así:
```
sk-ant-v7xxxxxxxxxxxxxx
```

### Paso 3: Verificar
```bash
cat .env.local
```

### Paso 4: Reiniciar servidor
```bash
npm run dev
```

---

## 📊 Respuestas de la API

### Solicitud exitosa (200 OK) - Dentro del límite

```json
{
  "campaign": {
    "campaign_name": "...",
    "tagline": "...",
    "concept": "...",
    ...
  },
  "isDemo": false
}
```

**Headers**:
```
X-RateLimit-Limit: 3
X-RateLimit-Remaining: 2
```

### Solicitud bloqueada (429 Too Many Requests) - Límite excedido

```json
{
  "error": "Rate limit exceeded",
  "message": "Rate limit exceeded. Maximum 3 requests per hour. Try again in 1800 seconds.",
  "retryAfter": 1800
}
```

**Headers**:
```
X-RateLimit-Limit: 3
X-RateLimit-Remaining: 0
Retry-After: 1800
```

---

## 🚀 Deploying a Vercel

### Para Desarrollo (Actual)
- Rate limiting en memoria
- Se resetea cuando reinicia el servidor
- Perfecto para desarrollo local

### Para Producción (Recomendado)

1. Instalar Redis client:
```bash
npm install @upstash/redis
```

2. Crear versión de `src/lib/rateLimit.ts` con Redis

3. Agregar variables en Vercel:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`

4. Agregar `ANTHROPIC_API_KEY` en Vercel Settings

---

## 📁 Estructura Final

```
duolingo-campaign-lab/
├── src/
│   ├── app/
│   │   └── api/
│   │       └── generate-campaign/
│   │           └── route.ts          [MODIFICADO - Rate limiting]
│   └── lib/
│       ├── rateLimit.ts              [NUEVO - Utilidad]
│       └── types.ts
├── .env.local                         [NUEVO - Config local]
├── .env.example                       [Existente]
├── RATE_LIMITING.md                   [NUEVO - Docs]
└── SESSION_RATE_LIMITING.md           [ESTE ARCHIVO]
```

---

## ✅ Checklist Final

- [x] Implementar rate limiting (3 por IP/hora)
- [x] Extraer IP correctamente para Vercel
- [x] Retornar HTTP 429 cuando se excede
- [x] Incluir headers informativos
- [x] Documentar la implementación
- [x] Arreglar error de TypeScript
- [x] Configurar ANTHROPIC_API_KEY
- [x] Verificar que funciona en desarrollo
- [x] Guardar contexto de sesión

---

## 🔗 Commits Realizados

1. **`0c5144f`** - feat: add rate limiting (3 requests per hour per IP)
   - Create `src/lib/rateLimit.ts`
   - Implement in `route.ts`
   - Add documentation

2. **`2be951e`** - fix: move rateLimitResult outside try-catch for scope access
   - Arregló error de TypeScript

---

## 📞 Próximos Pasos Sugeridos

1. **Para Vercel**: Migrar a Redis para persistencia entre deploys
2. **Monitoreo**: Agregar logging de rate limits excedidos
3. **Customización**: Cambiar límite de 3 si es necesario
4. **Admin Panel**: Crear endpoint para resetear límites (si es necesario)

---

**Estado**: ✅ COMPLETADO Y FUNCIONANDO

Última actualización: 2026-05-23
