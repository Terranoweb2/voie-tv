import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Rate Limiting Middleware
 *
 * Protects API routes against abuse by limiting the number of requests
 * per IP address within a time window.
 *
 * Current limits:
 * - /api/chat: 20 requests per minute
 * - /api/images: 5 requests per minute (DALL-E is expensive!)
 * - Other API routes: 30 requests per minute
 */

interface RateLimitRecord {
  count: number;
  resetTime: number;
}

// In-memory store (for development/small scale)
// For production with multiple instances, use Upstash Redis
const rateLimitMap = new Map<string, RateLimitRecord>();

// Configuration per route
const RATE_LIMITS = {
  '/api/chat': {
    maxRequests: 20,
    windowMs: 60000, // 1 minute
    message: 'Trop de requêtes de chat. Veuillez patienter 1 minute.',
  },
  '/api/images': {
    maxRequests: 5,
    windowMs: 60000, // 1 minute
    message: 'Limite de génération d\'images atteinte. Veuillez patienter 1 minute.',
  },
  default: {
    maxRequests: 30,
    windowMs: 60000, // 1 minute
    message: 'Trop de requêtes. Veuillez patienter 1 minute.',
  },
};

function getRateLimitConfig(pathname: string) {
  if (pathname.startsWith('/api/chat')) {
    return RATE_LIMITS['/api/chat'];
  }
  if (pathname.startsWith('/api/images')) {
    return RATE_LIMITS['/api/images'];
  }
  return RATE_LIMITS.default;
}

function getClientIdentifier(request: NextRequest): string {
  // Try to get real IP address
  const forwardedFor = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');
  const ip = request.ip;

  // Use forwarded IP if available (behind proxy/CDN)
  const clientIp = forwardedFor?.split(',')[0].trim() || realIp || ip || 'unknown';

  // Include pathname in key to have separate limits per route
  return `${clientIp}:${request.nextUrl.pathname}`;
}

function cleanupOldRecords() {
  const now = Date.now();
  const keysToDelete: string[] = [];

  rateLimitMap.forEach((record, key) => {
    if (now > record.resetTime) {
      keysToDelete.push(key);
    }
  });

  keysToDelete.forEach(key => rateLimitMap.delete(key));
}

// Cleanup every 5 minutes
setInterval(cleanupOldRecords, 5 * 60 * 1000);

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Only apply rate limiting to API routes
  if (!pathname.startsWith('/api/')) {
    return NextResponse.next();
  }

  // Skip rate limiting for health check endpoints
  if (pathname === '/api/health' || pathname.includes('/next_api/zoer_health')) {
    return NextResponse.next();
  }

  const clientId = getClientIdentifier(request);
  const config = getRateLimitConfig(pathname);
  const now = Date.now();

  const record = rateLimitMap.get(clientId);

  // First request or window expired
  if (!record || now > record.resetTime) {
    rateLimitMap.set(clientId, {
      count: 1,
      resetTime: now + config.windowMs,
    });

    const response = NextResponse.next();
    response.headers.set('X-RateLimit-Limit', config.maxRequests.toString());
    response.headers.set('X-RateLimit-Remaining', (config.maxRequests - 1).toString());
    response.headers.set('X-RateLimit-Reset', new Date(now + config.windowMs).toISOString());

    return response;
  }

  // Rate limit exceeded
  if (record.count >= config.maxRequests) {
    const resetTime = new Date(record.resetTime).toISOString();
    const retryAfter = Math.ceil((record.resetTime - now) / 1000);

    return NextResponse.json(
      {
        error: 'Rate limit exceeded',
        message: config.message,
        retryAfter,
        resetTime,
      },
      {
        status: 429,
        headers: {
          'Retry-After': retryAfter.toString(),
          'X-RateLimit-Limit': config.maxRequests.toString(),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': resetTime,
        },
      }
    );
  }

  // Increment counter
  record.count++;

  const response = NextResponse.next();
  response.headers.set('X-RateLimit-Limit', config.maxRequests.toString());
  response.headers.set('X-RateLimit-Remaining', (config.maxRequests - record.count).toString());
  response.headers.set('X-RateLimit-Reset', new Date(record.resetTime).toISOString());

  return response;
}

// Configure which routes to apply middleware to
export const config = {
  matcher: '/api/:path*',
};
