# FinSelf

Personal finance portal. Production: https://finself-portal.vercel.app

Connect a dedicated Supabase project to Vercel finself-portal. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY) in Production environment variables. Never commit credentials or use a service-role key. Enable email/password authentication, email confirmation, set Auth Site URL to https://finself-portal.vercel.app/login, configure email delivery, then redeploy. Registration remains disabled until configured. Financial tracking is not yet implemented. Do not collect financial data before implementing and testing user-level authorization and privacy controls.
