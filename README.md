# FinSelf

Personal finance portal. Production: https://finself-portal.vercel.app

Connect a dedicated Supabase project to Vercel finself-portal. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY) in Production environment variables. Never commit credentials or use a service-role key. Enable email/password authentication, email confirmation, set Auth Site URL to https://finself-portal.vercel.app/login, configure email delivery, then redeploy. Registration remains disabled until configured. Financial tracking is not yet implemented. Do not collect financial data before implementing and testing user-level authorization and privacy controls.

## Hosted email confirmation
In Supabase Authentication > URL Configuration set Site URL to https://finself-portal.vercel.app (no trailing slash); add https://finself-portal.vercel.app/login to Redirect URLs. In Authentication > Email Templates > Confirm signup set subject to "Welcome to FinSelf — verify your email" and paste email/confirm-signup.html into the template body. The link opens /confirm, then a user-initiated POST verifies the token without exposing an access token in a redirect. The /resend page requests fresh confirmation links. Custom SMTP must be configured separately for a public launch.

## Phase 1: command center and transaction ledger
The public landing page, protected dashboard and income/expense ledger use the Supabase finself_transactions table and finself_summary RPC. Uganda shillings, whole units, dates in Africa/Kampala, latest 100 entries shown; all-time net means recorded movement only. No bank data is imported. Run npm test for finance validation tests. Phase 2 will add budgeting, accounts, goals and debts. Database migration was applied in the dedicated FinSelf database; see database/phase1.sql.

## Phase 2
Accounts, assets and liabilities are manually entered in UGX. Opening balance means start of opening date; linked transactions on/after that date adjust liquid balances. Unallocated and older transactions count in cash flow but not net worth. Non-liquid assets and liabilities are manual snapshots. Negative liquid balances count as liabilities. Existing transactions remain unallocated until explicitly edited. Transfers are not yet supported. See database/phase2.sql.

## Phase 3 — budgeting
Current-month spending plans and category limits persist in Supabase. Daily allowance uses recorded cash/bank/mobile money (excludes savings), unpaid commitments, emergency buffer, days until next income and month-end. No predicted income is counted. Plans must be entered each month and reserves updated as bills are paid. Category limits are independent monitoring thresholds. All recommendations are deterministic estimates. See database/phase3.sql.

## Project Life — Decision Lab MVP
Authenticated users can simulate a goal at /decision. Inputs are manually entered, never persisted by the application, and use whole UGX. Four scenarios compare steady monthly cash surplus. The model excludes investment returns, inflation, fees and variable income. No new database migration or AI credentials are needed. Run npm test. Before production release, verify authenticated GET/POST, CSRF, mobile layout, and existing routes in an isolated preview. Future work: consent-based ledger prefill, saved goals with RLS, daily briefings, beta feedback and pricing validation.

## LIFE Now and Debt planner
The dashboard includes deterministic personalised priority actions, onboarding guidance and cash-reserve context. /debt compares fixed-rate reducing-balance repayment scenarios. No new database schema or AI service. Calculator inputs are ephemeral. Preview authentication requires Supabase configuration for the preview environment.
