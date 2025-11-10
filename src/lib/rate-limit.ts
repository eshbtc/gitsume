import { NextRequest } from 'next/server'

// Simple in-memory rate limiter (use Redis in production)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>()

export interface RateLimitOptions {
  windowMs: number // Time window in milliseconds
  maxRequests: number // Maximum requests per window
  keyGenerator?: (request: NextRequest) => string // Custom key generator
}

export function rateLimit(options: RateLimitOptions) {
  return (request: NextRequest) => {
    const key = options.keyGenerator
      ? options.keyGenerator(request)
      : getClientIP(request)

    const now = Date.now()
    const windowData = rateLimitMap.get(key)

    if (!windowData || now > windowData.resetTime) {
      // Reset window
      rateLimitMap.set(key, {
        count: 1,
        resetTime: now + options.windowMs
      })
      return { allowed: true, remaining: options.maxRequests - 1 }
    }

    if (windowData.count >= options.maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        resetTime: windowData.resetTime
      }
    }

    // Increment counter
    windowData.count++
    rateLimitMap.set(key, windowData)

    return {
      allowed: true,
      remaining: options.maxRequests - windowData.count
    }
  }
}

function getClientIP(request: NextRequest): string {
  // Try to get IP from various headers
  const forwarded = request.headers.get('x-forwarded-for')
  const realIP = request.headers.get('x-real-ip')
  const clientIP = request.headers.get('x-client-ip')

  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }

  if (realIP) {
    return realIP
  }

  if (clientIP) {
    return clientIP
  }

  // Fallback to a default key (not ideal for production)
  return 'unknown'
}

// Pre-configured rate limiters
export const apiRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 30 // 30 requests per minute
})

export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 5 // 5 auth attempts per 15 minutes
})

export const exportRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 10 // 10 exports per minute
})
