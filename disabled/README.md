# Uitgezet: inloggen, scholen en accelerators

Deze code staat **uit** en wordt niet meegebouwd (zie `exclude` in `tsconfig.json`).
Hij staat hier zodat we hem later kunnen terugzetten.

`auth-version/` bevat de bestanden zoals ze in git stonden toen het inloggen met Clerk nog aanstond:

- Clerk-inlog: `middleware.ts`, `app/layout.tsx`, `app/sign-in`, `app/sign-up`, `app/onboarding`, `lib/roles.ts`, `lib/role-types.ts`, `lib/scope.ts`
- Accelerators en scholen: `app/accelerators`, `app/[school]`, `app/admin`, `lib/orgs.ts`, `lib/accelerator.ts`, `lib/programme.ts`
- Teams via Clerk-organisaties: `components/team-card.tsx`, `lib/data.ts`
- Aangepaste bestanden (de versie met inloggen): `components/site-header.tsx`, `app/space/layout.tsx`, `app/coach/*`, `lib/store.ts`, `lib/trainings.ts`, `lib/notifications.ts`, `lib/db.ts`

Terugzetten: kopieer de bestanden terug naar dezelfde plek in de hoofdmap (ze overschrijven de versie zonder inlog),
zet `@clerk/nextjs` en de Clerk-sleutels weer aan, en haal `disabled` weg uit `exclude` in `tsconfig.json` als je er iets in wilt bewerken.
Wil je het inloggen later weer aanzetten, dan helpt een nieuwe sessie je daar in een paar stappen mee.
