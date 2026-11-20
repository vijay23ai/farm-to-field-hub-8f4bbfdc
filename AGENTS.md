# Project Architecture Rules

- Keep shared AI request-safety helpers in `supabase/functions/_shared` so edge functions can reuse them and tests can exercise them.