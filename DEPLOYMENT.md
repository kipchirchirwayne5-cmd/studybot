# StudyBot Deployment Guide

Complete guide to deploying StudyBot to production on the Manus platform.

## Table of Contents

- [Pre-Deployment Checklist](#pre-deployment-checklist)
- [Build Process](#build-process)
- [Deployment Steps](#deployment-steps)
- [Post-Deployment Verification](#post-deployment-verification)
- [Monitoring & Logging](#monitoring--logging)
- [Rollback Procedure](#rollback-procedure)
- [Troubleshooting](#troubleshooting)
- [Performance Optimization](#performance-optimization)

---

## Pre-Deployment Checklist

Before deploying to production, ensure:

### Code Quality
- [ ] All tests pass: `pnpm test`
- [ ] No TypeScript errors: `pnpm check`
- [ ] Code is formatted: `pnpm format`
- [ ] No console errors or warnings
- [ ] No hardcoded secrets or API keys

### Functionality
- [ ] All features work locally
- [ ] Authentication flow tested
- [ ] Database queries optimized
- [ ] Error handling implemented
- [ ] Loading states visible to users

### Performance
- [ ] Bundle size acceptable
- [ ] Images optimized (using CDN)
- [ ] Database indexes created
- [ ] Caching strategy implemented
- [ ] No N+1 queries

### Security
- [ ] Input validation implemented
- [ ] Authorization checks in place
- [ ] HTTPS enforced
- [ ] Secrets managed via Manus platform
- [ ] No sensitive data in logs

### Documentation
- [ ] README.md updated
- [ ] API.md documented
- [ ] DEVELOPMENT.md current
- [ ] Changelog updated
- [ ] Known issues documented

---

## Build Process

### Local Build

Test the build locally before deploying:

```bash
# Build frontend and backend
pnpm build

# Output:
# - client/dist/        (React app - ~500KB gzipped)
# - dist/index.js       (Express server)
# - dist/index.js.map   (Source map for debugging)
```

### Build Output Structure

```
dist/
├── index.js              # Compiled Express server
├── index.js.map          # Source map
└── ...

client/dist/
├── index.html            # HTML entry point
├── assets/
│   ├── index-*.js        # React bundle
│   ├── index-*.css       # Tailwind CSS
│   └── ...
└── favicon.ico           # Favicon
```

### Build Optimization

The build process automatically:
- ✅ Minifies JavaScript and CSS
- ✅ Tree-shakes unused code
- ✅ Generates source maps for debugging
- ✅ Optimizes images
- ✅ Bundles dependencies

---

## Deployment Steps

### Step 1: Create a Checkpoint

A checkpoint is a snapshot of your project state that can be rolled back.

**Via Manus UI:**
1. Open Management Panel (right sidebar)
2. Click "Dashboard" tab
3. Click "Save Checkpoint" button
4. Enter description: "Production deployment v1.0.0"
5. Wait for checkpoint to complete

**Via CLI (if available):**
```bash
# Not directly available; use Manus UI
```

### Step 2: Verify Checkpoint

Ensure checkpoint was created successfully:

1. Management Panel → Dashboard
2. Look for new checkpoint in "Version History"
3. Verify timestamp and description match

### Step 3: Publish to Production

**Via Manus UI:**
1. Management Panel → Dashboard
2. Click "Publish" button on latest checkpoint
3. Confirm deployment
4. Wait for deployment to complete (~2-5 minutes)

**Deployment Process:**
- ✅ Builds frontend and backend
- ✅ Runs database migrations
- ✅ Starts Express server
- ✅ Configures routing
- ✅ Sets up SSL/TLS

### Step 4: Verify Deployment

After deployment completes:

1. **Check status** — Management Panel → Dashboard → Status should be "Running"
2. **Visit site** — Click preview link or use custom domain
3. **Test features** — Login, create chat, send message
4. **Check logs** — Management Panel → More (⋯) → View Logs

---

## Post-Deployment Verification

### Immediate Checks (First 5 minutes)

```bash
# 1. Check server status
curl https://your-domain.manus.space/api/health

# 2. Check OAuth login
# Visit site, click "Get Started", verify OAuth redirect

# 3. Check database connection
# Create new chat session, verify message saves

# 4. Check AI integration
# Send message, verify AI response appears
```

### Functional Testing (First 30 minutes)

- [ ] Landing page loads
- [ ] OAuth login works
- [ ] Can create new chat
- [ ] Can send messages
- [ ] AI responses appear
- [ ] Can rename sessions
- [ ] Can delete sessions
- [ ] Dark/light theme works
- [ ] Mobile responsive
- [ ] No console errors

### Performance Testing (First hour)

```bash
# Check response times
# Open DevTools → Network tab
# Look for:
# - /api/trpc responses < 500ms
# - Page load < 3 seconds
# - No 404 or 500 errors

# Check error logs
# Management Panel → More (⋯) → View Logs
# Look for any ERROR or WARN messages
```

### Analytics (First day)

- [ ] Check visitor count
- [ ] Monitor error rate
- [ ] Check response times
- [ ] Monitor database performance

---

## Monitoring & Logging

### Accessing Logs

**Via Manus UI:**
1. Management Panel → More (⋯) menu
2. Click "View Logs"
3. Filter by:
   - **Level** — ERROR, WARN, INFO, DEBUG
   - **Source** — Server, Client, Database
   - **Time range** — Last hour, Last day, Custom

### Log Files

The application generates logs in `.manus-logs/`:

| File | Content | Size Limit |
|------|---------|-----------|
| `devserver.log` | Server startup, Vite HMR | 1MB |
| `browserConsole.log` | Client-side console.log/error | 1MB |
| `networkRequests.log` | HTTP requests, status, duration | 1MB |
| `sessionReplay.log` | User interactions, clicks, navigation | 1MB |

### Monitoring Key Metrics

**Server Health:**
```bash
# Check server uptime
curl https://your-domain.manus.space/api/health

# Expected response:
# { "status": "ok", "uptime": 3600 }
```

**Database Performance:**
```bash
# Monitor slow queries
# Check server logs for queries > 100ms
# Optimize with database indexes if needed
```

**API Performance:**
```bash
# Monitor tRPC endpoint response times
# Check Network tab in DevTools
# Aim for < 500ms per request
```

**Error Rate:**
```bash
# Monitor error logs
# Check for patterns or recurring errors
# Alert if error rate > 1%
```

### Setting Up Alerts

Currently, Manus platform does not have built-in alerting. Recommended setup:

1. **Monitor logs manually** — Check logs daily
2. **Set up external monitoring** — Use services like:
   - Sentry (error tracking)
   - New Relic (performance monitoring)
   - DataDog (infrastructure monitoring)

---

## Rollback Procedure

If something goes wrong in production, rollback to a previous checkpoint:

### Step 1: Identify Issue

Check logs to understand the problem:
1. Management Panel → More (⋯) → View Logs
2. Look for ERROR messages
3. Note timestamp of issue

### Step 2: Find Previous Checkpoint

1. Management Panel → Dashboard
2. Look at "Version History"
3. Find last known good checkpoint
4. Note checkpoint ID (e.g., `abc123def456`)

### Step 3: Rollback

**Via Manus UI:**
1. Management Panel → Dashboard → Version History
2. Find checkpoint to rollback to
3. Click "Rollback" button
4. Confirm action
5. Wait for rollback to complete (~2-5 minutes)

### Step 4: Verify Rollback

1. Check status — Should show "Running"
2. Test features — Verify functionality works
3. Check logs — Look for any errors

### Step 5: Investigate & Fix

1. Identify root cause of issue
2. Fix code locally
3. Test thoroughly
4. Create new checkpoint
5. Deploy again

---

## Troubleshooting

### Issue: Deployment Fails

**Symptom:** Deployment process hangs or shows error

**Solution:**
1. Check logs — Management Panel → More (⋯) → View Logs
2. Look for specific error message
3. Common causes:
   - Database migration failed → Run `pnpm db:push` locally, verify schema
   - Build error → Run `pnpm build` locally, fix errors
   - Missing environment variable → Check Manus platform settings

### Issue: Site Returns 500 Error

**Symptom:** "Internal Server Error" when visiting site

**Solution:**
1. Check server logs — Management Panel → More (⋯) → View Logs
2. Look for ERROR messages
3. Common causes:
   - Database connection failed → Verify `DATABASE_URL` in settings
   - OAuth misconfigured → Check OAuth settings in Manus platform
   - LLM service down → Check Manus Forge API status

### Issue: Slow Performance

**Symptom:** Pages load slowly, API calls take > 1 second

**Solution:**
1. Check database queries — Look for N+1 queries
2. Optimize indexes — Add indexes to frequently queried columns
3. Check server logs — Look for slow query warnings
4. Monitor response times — Use DevTools Network tab
5. Consider caching — Cache frequently accessed data

### Issue: OAuth Login Fails

**Symptom:** Redirected to error page after OAuth login

**Solution:**
1. Check OAuth settings — Manus platform → Settings → OAuth
2. Verify redirect URI matches — Should be `https://your-domain.manus.space/api/oauth/callback`
3. Check logs — Look for OAuth-related errors
4. Test locally — Verify OAuth works in dev environment

### Issue: Database Migrations Failed

**Symptom:** "Migration error" in logs, database schema out of sync

**Solution:**
1. Check migration status — Look at `drizzle/migrations/` folder
2. Run migrations locally — `pnpm db:push`
3. Verify schema matches — Compare local schema with production
4. Rollback if needed — Use rollback procedure above
5. Fix schema issues — Update `drizzle/schema.ts`

### Issue: Messages Not Saving

**Symptom:** Send message, but it doesn't appear in history

**Solution:**
1. Check database connection — Verify `DATABASE_URL` is correct
2. Check logs — Look for database errors
3. Verify table exists — Check `chat_messages` table in database
4. Test locally — Verify feature works in dev environment
5. Restart server — Management Panel → Restart

---

## Performance Optimization

### Frontend Optimization

1. **Code Splitting**
   - Vite automatically splits by route
   - Check bundle size: `du -sh client/dist/`
   - Aim for < 200KB gzipped

2. **Image Optimization**
   - Use CDN URLs via `manus-upload-file --webdev`
   - Compress images before upload
   - Use modern formats (WebP, AVIF)

3. **CSS Optimization**
   - TailwindCSS is already optimized
   - Remove unused CSS: `pnpm build` does this automatically
   - Check CSS size: `du -sh client/dist/assets/*.css`

4. **JavaScript Optimization**
   - Tree-shake unused code
   - Lazy load components
   - Minify and compress

### Backend Optimization

1. **Database Optimization**
   ```sql
   -- Add indexes for frequently queried columns
   CREATE INDEX idx_chat_sessions_user_id ON chat_sessions(userId);
   CREATE INDEX idx_chat_messages_session_id ON chat_messages(sessionId);
   ```

2. **Query Optimization**
   - Avoid N+1 queries
   - Use database joins instead of multiple queries
   - Cache frequently accessed data

3. **API Optimization**
   - Reduce response payload size
   - Implement pagination for large datasets
   - Use compression (gzip)

### Monitoring Performance

```bash
# Check bundle size
pnpm build
du -sh client/dist/
du -sh dist/

# Check database query performance
# Enable logging in server/db.ts
const db = drizzle(process.env.DATABASE_URL, {
  logger: true
});

# Monitor API response times
# Check DevTools Network tab
# Aim for < 500ms per request
```

---

## Scaling Considerations

As usage grows, consider:

1. **Database Scaling**
   - Add read replicas for read-heavy workloads
   - Implement connection pooling
   - Archive old messages to separate storage

2. **Caching**
   - Implement Redis for session caching
   - Cache AI responses for identical queries
   - Cache frequently accessed data

3. **Load Balancing**
   - Use multiple server instances
   - Implement sticky sessions for OAuth
   - Use CDN for static assets

4. **AI Service Optimization**
   - Batch requests to LLM service
   - Implement response caching
   - Use different models for different use cases

---

## Security Checklist

Before deploying to production:

- [ ] All secrets stored in Manus platform (not in code)
- [ ] HTTPS enforced (automatic on Manus)
- [ ] Input validation implemented
- [ ] Authorization checks in place
- [ ] Rate limiting configured
- [ ] CORS properly configured
- [ ] Sensitive data not logged
- [ ] SQL injection prevention (Drizzle handles this)
- [ ] XSS prevention (React handles this)
- [ ] CSRF protection (tRPC handles this)

---

## Disaster Recovery

### Backup Strategy

1. **Database Backups**
   - Manus platform handles automatic daily backups
   - Backups retained for 30 days
   - Request backup restore via support

2. **Code Backups**
   - Use Git for version control
   - Push to GitHub/GitLab
   - Tag releases: `git tag v1.0.0`

### Recovery Procedure

1. **Database Recovery**
   - Contact Manus support
   - Request restore from specific backup
   - Verify data integrity

2. **Code Recovery**
   - Use Git to checkout previous commit
   - Create new checkpoint
   - Deploy

---

## Maintenance

### Regular Tasks

| Task | Frequency | Command |
|------|-----------|---------|
| Check logs | Daily | Management Panel → View Logs |
| Monitor performance | Daily | DevTools Network tab |
| Update dependencies | Monthly | `pnpm update` |
| Review security | Monthly | Check for vulnerabilities |
| Backup verification | Weekly | Test restore process |
| Database optimization | Quarterly | Add indexes, archive old data |

### Scheduled Maintenance

If maintenance window needed:

1. **Announce downtime** — Notify users 24 hours in advance
2. **Create checkpoint** — Before maintenance
3. **Perform maintenance** — During announced window
4. **Verify system** — After maintenance
5. **Monitor closely** — For 24 hours after

---

## Support & Escalation

### Getting Help

1. **Check logs** — Management Panel → More (⋯) → View Logs
2. **Review documentation** — README.md, API.md, DEVELOPMENT.md
3. **Contact support** — https://help.manus.im

### Providing Information to Support

When contacting support, provide:
- Checkpoint ID (if applicable)
- Error message from logs
- Steps to reproduce issue
- Expected vs actual behavior
- Screenshots (if applicable)

---

**Last Updated:** April 9, 2026

**Next Review Date:** May 9, 2026
