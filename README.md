# Svasthix Public Healthcare Portal (Next.js 16)

End-to-end Next.js conversion of all public patient routes from `gaurath-webapp`.

## Routes

- `/healthcare/[slug]` — Multi-doctor clinic/hospital directory (`PublicHospitalPortalComponent`, supports `?preview=<templateKey>`)
- `/clinic/[slug]` — Permanent redirect to `/healthcare/[slug]`
- `/care/[slug]` — Public doctor website & 5-step online booking modal (`PublicDoctorBookingComponent` + `PublicBookingFlowComponent` + all 5 templates, supports `?preview=`, `?section=`, `?book=1`)
- `/book/[slug]` — Permanent redirect to `/care/[slug]`
- `/booking/cancel` — 2-step OTP appointment cancellation (`PublicBookingCancelComponent`, expects `?from=<slug>` and optional `&ref=<ref>`)
- `/` — Portal index page

## Supported Templates

All 5 templates and WCAG-safe accent derivation are ported from Angular:
- `calm-clinical`
- `warm-natural`
- `refined-premium`
- `bento-canvas`
- `split-rail`

## Key Features

- Dynamic SSR with `generateMetadata` (Open Graph, Twitter, Title, Description) and Schema.org JSON-LD (`MedicalOrganization` on `/healthcare/[slug]`, `MedicalBusiness` on `/care/[slug]`)
- Native `<dialog>` 5-step booking flow: visit type & 7-day slot grid, time slot selection, WhatsApp OTP verification with cooldown/dev-OTP support, saved patient selection / new patient form, confirmation slip with WhatsApp share, `.ics` calendar download, and browser-rendered Gujarati/Hindi-safe A5 PDF slip
- Live queue polling (25s while clinic is open & tab visible)
- ScrollSpy sticky section nav, image error fallbacks, gallery lightbox, Google Maps embed & directions
- Zero external date library (`moment` replaced by lightweight IST helpers in `src/lib/date-utils.ts`)

## Environment Variables

Copy `.env.example` to `.env.local` if you need to override endpoints:

```env
NEXT_PUBLIC_API_BASE_URL=https://api.svasthix.com/api/v1
NEXT_PUBLIC_CLOUDFRONT_URL=https://assets.svasthix.com
```

## Commands

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # Production build
npm run start    # Run production server
npm run lint     # ESLint
```
