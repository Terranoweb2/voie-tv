# 🔒 Security Guidelines - VOIE TV

## Overview

This document outlines the security measures implemented in VOIE TV and best practices for maintaining security.

## ✅ Implemented Security Measures

### 1. API Key Protection

**Status**: ✅ Implemented

- All API keys are stored in environment variables (`.env.local`)
- Keys are NEVER exposed to the client-side code
- Server-side API routes act as proxies to external services
- `.gitignore` prevents accidental commit of secrets

**Files**:
- [src/app/api/chat/route.ts](src/app/api/chat/route.ts) - Secure DeepSeek proxy
- [src/app/api/images/route.ts](src/app/api/images/route.ts) - Secure OpenAI/DALL-E proxy

### 2. CORS Configuration

**Status**: ✅ Improved

- Restricted CORS headers for API routes only
- Configurable allowed origins via `ALLOWED_ORIGINS` env variable
- Production-ready defaults

**File**: [next.config.ts](next.config.ts)

### 3. Security Headers

**Status**: ✅ Implemented

The following security headers are configured:

- `X-Frame-Options: SAMEORIGIN` - Prevents clickjacking
- `Content-Security-Policy` - Restricts frame ancestors
- `X-Content-Type-Options: nosniff` - Prevents MIME sniffing
- `Referrer-Policy: origin-when-cross-origin` - Controls referrer information
- `Permissions-Policy` - Restricts browser features

## 🔧 Setup Instructions

### First-Time Setup

1. Copy the example environment file:
   ```bash
   cp .env.example .env.local
   ```

2. Fill in your API keys in `.env.local`:
   - Get DeepSeek API key: https://platform.deepseek.com/
   - Get OpenAI API key: https://platform.openai.com/

3. **NEVER** commit `.env.local` to version control

### Production Deployment

When deploying to production (Vercel, etc.):

1. Set environment variables in your hosting platform's dashboard
2. Configure `ALLOWED_ORIGINS` to your production domain(s)
3. Ensure `NODE_ENV=production`

## ⚠️ Security Checklist

Before deploying to production:

- [ ] All API keys are in environment variables
- [ ] No secrets in source code
- [ ] `.env.local` is in `.gitignore`
- [ ] CORS is properly configured
- [ ] Security headers are enabled
- [ ] API routes validate all inputs
- [ ] Rate limiting is considered (recommended for production)

## 🚨 What NOT to Do

❌ **NEVER** hardcode API keys in source code
❌ **NEVER** commit `.env.local` to git
❌ **NEVER** use `NEXT_PUBLIC_` prefix for sensitive data
❌ **NEVER** call external APIs directly from client components
❌ **NEVER** expose API keys in browser console or network tab

## ✅ What TO Do

✅ **ALWAYS** use server-side API routes as proxies
✅ **ALWAYS** validate and sanitize user inputs
✅ **ALWAYS** use environment variables for secrets
✅ **ALWAYS** keep dependencies up to date
✅ **ALWAYS** review security headers configuration

## 📋 API Routes Architecture

```
Client (Browser)
    ↓
[src/lib/api-service.ts] ← Client-side API wrapper
    ↓
[/api/chat] ← Server-side route (has API keys)
    ↓
DeepSeek API

[/api/images] ← Server-side route (has API keys)
    ↓
OpenAI API
```

**Benefits**:
- API keys never exposed to browser
- Centralized error handling
- Easy to add rate limiting
- Better monitoring and logging

## 🔍 Monitoring & Logging

Recommended for production:
- Set up error tracking (Sentry, LogRocket)
- Monitor API usage and costs
- Log suspicious activities
- Set up alerts for unusual patterns

## 📚 Additional Resources

- [Next.js Security Best Practices](https://nextjs.org/docs/app/building-your-application/configuring/security)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [MDN Web Security](https://developer.mozilla.org/en-US/docs/Web/Security)

## 📧 Reporting Security Issues

If you discover a security vulnerability, please email: [your-email@example.com]

**Do NOT** open public issues for security vulnerabilities.

---

Last updated: 2025-11-25
