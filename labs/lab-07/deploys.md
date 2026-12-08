# Lab 7 Part E: Preview Deploy and Rollback

## URLs
- **Preview deployment URL:** https://mbaldwin4-systems-git-feature-header-tagline-mia-8933.vercel.app
- **Production URL:** https://mbaldwin4-systems.vercel.app
- **Pull request:** https://github.com/miarosalee2005/mbaldwin4-systems/pull/2 (`feature/header-tagline` -> `main`, merged as `cf013bc`)

## Visible Change Tested
Added a teal **"Work & Home in One Place"** badge next to the **LifeSync Planner** title in `app/src/app/page.tsx` and `app/src/components/AuthCard.tsx`.

## Preview Deploy Notes
- Opening the Vercel Preview URL showed the change running on a live server before reaching production.
- The preview deploy also surfaced a real environment difference: the Supabase environment variables (`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`) were configured for Production in Vercel but not Preview, so the preview showed the setup card while production loaded the full signed-in planner.

## Rollback Verification
1. Merged PR #2 (`cf013bc`) and confirmed the **"Work & Home in One Place"** badge appeared live at https://mbaldwin4-systems.vercel.app.
2. In Vercel → **Deployments**, rolled back to the previous production deployment (`c081200`, the `ci/tests` merge right before PR #2) and refreshed https://mbaldwin4-systems.vercel.app to confirm the old version returned without the badge.
3. Promoted the latest deployment (`cf013bc`) back to Production in Vercel and confirmed the badge reappeared on https://mbaldwin4-systems.vercel.app.
