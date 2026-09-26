# Plan: Farmer Robo Redesign + Community Page + Deploy Readiness

## 1. Robo redesign — traditional farmer look
Update `src/components/robo/RoboAvatar.tsx` (3D avatar) to look like a traditional Indian farmer:
- **Cap**: simple white Gandhi-style cap on the head
- **Shirt**: plain white kurta/shirt torso
- **Pancha (dhoti)**: white/cream lower garment
- Keep existing features: moustache, tilak, blinking eyes, and the live lip-sync jaw animation that moves while the AI response is read aloud
- No changes to Robo conversation logic, voice, or language support

## 2. Farmer Community page — make it functional
Rebuild `src/pages/Community.tsx` from a static placeholder into a working community hub, keeping the current "Emerald Prestige" design style:
- **Community Forum**: farmers can post questions and reply to each other (new `community_posts` and `community_replies` tables in the backend, login required to post, anyone logged in can read)
- Posts support the 6 app languages and show author name, date, and reply count
- **Government Schemes section**: curated list of real schemes (PM-KISAN, PMFBY crop insurance, Kisan Credit Card, Soil Health Card) with short descriptions and official links
- **Farming Guides section**: seasonal best-practice guides (static curated content)
- **Expert Helpline**: real contacts — Kisan Call Center 1800-180-1551, plus per-state agri helplines
- **Latest Updates**: refreshed with current, realistic advisories
- Remove the fake "50K+ farmers" stats and placeholder WhatsApp number
- Footer credit "Developed by K. Vijay, Contact: 9154521135" stays unchanged

## 3. Error check + deploy readiness
- Build and runtime logs are currently clean (verified)
- Re-check build after edits; fix anything that appears
- Confirm `index.html` title/meta description are app-specific
- After approval and implementation, the app will be ready to publish via the Publish button

## Technical details
- New tables: `community_posts` (id, user_id, title, body, language, created_at) and `community_replies` (id, post_id, user_id, body, created_at) — both with RLS enabled, GRANTs for authenticated/service_role, and policies: read for all authenticated users, insert/update/delete only for own rows
- Author display names from the existing profiles data
- Robo avatar stays React Three Fiber; only geometry/materials change
- No changes to Header, Footer, Home, or other pages beyond what's listed
