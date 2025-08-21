# Lucky Level Platform - Deployment Guide

## Production Deployment Checklist

### 1. Environment Variables
Ensure all required environment variables are configured in your deployment platform:

#### Supabase Configuration
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anonymous key
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key (server-side only)

#### Payment Processing
- `TRANSAK_API_KEY` - Transak API key for fiat-to-crypto
- `TRANSAK_API_SECRET` - Transak API secret
- `TRANSAK_ENVIRONMENT` - "PRODUCTION" or "STAGING"
- `TRANSAK_WEBHOOK_SECRET` - Webhook verification secret

#### File Storage
- `BLOB_READ_WRITE_TOKEN` - Vercel Blob storage token

#### Security
- `JWT_SECRET` - Secret for JWT token signing
- `MONITORING_API_KEY` - API key for monitoring endpoints

#### Multi-chain Configuration
- `POLYGON_RPC_URL` - Polygon network RPC endpoint
- `BSC_RPC_URL` - BSC network RPC endpoint
- `POLYGON_USDC_ADDRESS` - USDC contract address on Polygon
- `BSC_USDC_ADDRESS` - USDC contract address on BSC

### 2. Database Setup
Run the following SQL scripts in order:
1. `scripts/21_lucky_level_platform_migration.sql`
2. `scripts/22_fix_feed_posts_profile_fk.sql`
3. `scripts/23_payment_system_completion.sql`
4. `scripts/24_fix_rls_policies_final.sql`
5. `scripts/25_create_user_files_table.sql`

### 3. Vercel Deployment
1. Connect your repository to Vercel
2. Configure environment variables in Vercel dashboard
3. Set up custom domain if needed
4. Enable Vercel Analytics and Speed Insights

### 4. Monitoring Setup
- Configure error reporting service (optional)
- Set up uptime monitoring for `/api/status`
- Monitor `/api/monitoring/metrics` for system health

### 5. Security Configuration
- Verify CSP headers are properly configured
- Test rate limiting on authentication endpoints
- Validate CORS settings for your domain

### 6. Performance Optimization
- Enable Vercel Edge Functions for global distribution
- Configure CDN for static assets
- Set up database connection pooling

### 7. Post-Deployment Testing
- [ ] User registration and login
- [ ] Profile management
- [ ] File uploads
- [ ] Payment processing (test mode first)
- [ ] Feed functionality
- [ ] Job posting and applications
- [ ] Messaging system

## Monitoring Endpoints

- **Health Check**: `GET /api/status`
- **System Metrics**: `GET /api/monitoring/metrics` (requires auth)
- **Database Health**: `GET /api/_health/db`

## Troubleshooting

### Common Issues
1. **Supabase Connection Errors**: Verify environment variables and RLS policies
2. **Payment Processing Failures**: Check Transak configuration and webhook setup
3. **File Upload Issues**: Verify Blob storage token and bucket permissions
4. **Rate Limiting**: Adjust limits in `lib/security/rate-limiter.ts`

### Support
For deployment issues, check:
1. Vercel deployment logs
2. Supabase logs and metrics
3. Browser console for client-side errors
4. `/api/status` endpoint for service health
