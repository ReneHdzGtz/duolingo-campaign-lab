# Rate Limiting Implementation

## Overview
El endpoint `/api/generate-campaign` está protegido con **rate limiting de 3 solicitudes por hora por IP**.

## Cómo funciona

### Límites
- **Máximo**: 3 solicitudes por IP
- **Ventana**: 1 hora (3600 segundos)
- **Después**: El cliente recibe `HTTP 429 Too Many Requests`

### Headers de respuesta
Todas las respuestas incluyen headers informativos:
```
X-RateLimit-Limit: 3           # Límite máximo
X-RateLimit-Remaining: 2       # Solicitudes restantes
Retry-After: 1800              # Segundos para reintentar (solo en 429)
```

### Ejemplo de respuesta exitosa (200 OK)
```json
{
  "campaign": { ... },
  "isDemo": false
}
```
**Headers**:
```
X-RateLimit-Limit: 3
X-RateLimit-Remaining: 2
```

### Ejemplo de respuesta con límite excedido (429)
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

## Implementación

### Archivos creados/modificados

#### 1. `src/lib/rateLimit.ts` ✨ NUEVO
Utilidad que gestiona el rate limiting en memoria.

**Funciones disponibles**:
- `checkRateLimit(ip, limit)` - Verifica límite y retorna estado
- `getRateLimitStatus(ip)` - Obtiene status actual (debug)
- `clearRateLimit(ip)` - Limpia límite de una IP (admin)
- `clearAllRateLimits()` - Limpia todos los límites (admin)

#### 2. `src/app/api/generate-campaign/route.ts` 📝 MODIFICADO
- Importa `checkRateLimit`
- Extrae IP del request
- Verifica límite antes de procesar
- Retorna 429 si se excede
- Incluye headers en todas las respuestas

## Instalación

### Opción 1: Desarrollo (En memoria - ACTUAL)
Sin dependencias adicionales. Los límites se resetean cuando reinicia el servidor.

### Opción 2: Producción en Vercel (Recomendado)
Usa Redis para persistencia entre deploys:

```bash
npm install @upstash/redis
```

Luego, reemplaza `src/lib/rateLimit.ts` con:
```typescript
import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

export async function checkRateLimit(ip: string, limit = 3) {
  const key = `ratelimit:${ip}`;
  const current = await redis.incr(key);
  
  if (current === 1) {
    await redis.expire(key, 3600); // 1 hora
  }
  
  if (current > limit) {
    const ttl = await redis.ttl(key);
    return {
      success: false,
      remaining: 0,
      retryAfter: ttl,
      message: `Rate limit exceeded. Maximum ${limit} requests per hour.`,
    };
  }
  
  return {
    success: true,
    remaining: limit - current,
  };
}
```

**Variables de entorno en Vercel**:
```
UPSTASH_REDIS_REST_URL=https://...
UPSTASH_REDIS_REST_TOKEN=...
```

## Testing

### Test local
```bash
# Terminal 1: Inicia el servidor
npm run dev

# Terminal 2: Ejecuta solicitudes
curl -X POST http://localhost:3000/api/generate-campaign \
  -H "Content-Type: application/json" \
  -d '{
    "markets": ["México"],
    "platform": "TikTok",
    "contentType": "Viral",
    "culturalMoment": "Examen",
    "tone": "Irreverent"
  }'

# Solicitud 4 retornará 429
```

### Verificar headers
```bash
curl -i -X POST http://localhost:3000/api/generate-campaign \
  -H "Content-Type: application/json" \
  -d '{"markets":["México"],"platform":"TikTok","contentType":"Viral","culturalMoment":"","tone":"Irreverent"}'
```

## Admin Utilities

Si necesitas resetear límites (desarrollo):

```typescript
// En un archivo temporal o endpoint admin
import { clearRateLimit, clearAllRateLimits } from '@/lib/rateLimit';

// Limpiar una IP específica
clearRateLimit('192.168.1.1');

// Limpiar todas las IPs
clearAllRateLimits();
```

## Notas importantes

1. **IP Detection**: El código detecta la IP correctamente en Vercel usando `x-forwarded-for`
2. **Memory Leak Prevention**: En memoria se limpia automáticamente por ventana de tiempo
3. **Demo Mode**: Las solicitudes bloqueadas aún retornan una campaña demo (nunca falla)
4. **Production**: Para Vercel, migra a Redis (ver Opción 2)
