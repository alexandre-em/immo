# Appartment Looker — backend

NestJS + TypeScript + MongoDB, structured as Clean Architecture. This backend exists to do the
things the mobile app (`../mobile`) can't safely do on its own: hold a user's credit balance
(consumable, so it must live server-side or a reinstall would regenerate free credits) and, later,
proxy the actual AI calls that credits pay for.

## Running it locally

```bash
cp .env.example .env          # defaults are fine for local dev
docker compose up -d          # starts MongoDB as a single-node replica set
npm install
npm run start:dev
```

MongoDB needs a replica set even for one local node — multi-document transactions (used by the
credits ledger, see below) require it. `docker-compose.yml`'s healthcheck initiates the replica set
automatically on first boot; nothing to do by hand.

```bash
npm run typecheck   # tsc --noEmit
npm run lint         # eslint, check only — npm run lint:fix to auto-fix
npm run format:check # prettier, check only — npm run format to auto-fix
npm test             # unit + integration tests (spins up an in-memory Mongo replica set)
npm run test:e2e     # HTTP-level tests against a full Nest app (same in-memory Mongo)
```

## The Clean Architecture convention

Every feature module lives under `src/modules/<name>/` with four folders, and the dependency rule
is strict: **each layer may only depend on layers listed above it here — never the reverse.**

1. **`domain/`** — entities, value objects, domain errors, and repository **ports** (interfaces).
   Zero imports from Nest, Mongoose, or anything else framework-specific. This is where business
   rules actually live — e.g. `CreditsBalance.debit()` refuses to go negative; that rule is
   enforced in the entity itself, not in a controller or a database query.
2. **`application/`** — use cases: one class per business operation (`GrantCreditsUseCase`,
   `DebitCreditsUseCase`...), each orchestrating calls to a domain entity and a repository **port**
   it receives by DI. A use case never imports a concrete Mongo class — only the interface defined
   in `domain/`. `@Injectable()` on these classes is just a DI hook, not a framework dependency: the
   class has no idea it's running inside Nest or behind HTTP.
3. **`infrastructure/`** — the concrete adapters: Mongoose schemas/models and a repository class
   that *implements* the `domain/` port, using real MongoDB calls (sessions, transactions, queries).
   This is the only layer allowed to import `mongoose`.
4. **`interface/`** (a.k.a. presentation) — the thin HTTP edge: a Nest `@Controller`, DTOs with
   `class-validator` decorators, and whatever maps an HTTP request into a use-case call and a
   use-case result back into an HTTP response. No business logic here — if you're tempted to write
   an `if` that decides something about credits inside the controller, that logic belongs in
   `application/` or `domain/` instead.

A `<name>.module.ts` at the module root wires it together: binds the port's DI token to the
concrete infrastructure class, registers the Mongoose schemas, declares the controller and use
cases as providers.

**Error handling**: use cases return `Result<T, E>` (`src/shared/result.ts`) instead of throwing for
*expected* business outcomes — "insufficient credits" is a normal result of a debit call, not an
exceptional program state. `if (!result.ok) { ... }` is how callers branch on it. Only the
`interface/` layer translates a failed `Result` into an HTTP exception (`BadRequestException`,
`ConflictException`, etc.) — `domain/` and `application/` never know about HTTP status codes.

**Auth, deliberately stubbed for now**: `interface/user-id.decorator.ts` in the `credits` module
reads a trusted `x-user-id` header — a placeholder until real Google/Apple Sign-In exists. Every
use case just takes a plain `userId: string` and has no idea how it was authenticated. When real
auth is wired up, only this one file (the `interface` layer) should need to change.

## Adding a new module

Copy the shape of `src/modules/credits/` — it's a complete, real example, not a stub. New modules
this backend will need: **auth/users** (Google/Apple Sign-In, issuing the `userId` the other
modules already expect), **purchases** (verifying Play/App Store receipts server-side before
calling `GrantCreditsUseCase`), and an **AI proxy** (the actual LLM calls, debiting credits via
`DebitCreditsUseCase` atomically around each call).

## Why MongoDB (not the more obvious Postgres choice for a ledger)

Chosen deliberately for this project. The credits ledger's atomicity requirement is handled via
real multi-document transactions (`MongoCreditsRepository.withTransaction`, backed by an
`AsyncLocalStorage`-scoped `ClientSession` so nested repository calls automatically join the same
transaction without threading a session parameter through every method signature) — see
`src/modules/credits/infrastructure/mongo-credits.repository.ts` and its integration test for the
concurrency proof (two simultaneous debits against the same balance, only one may succeed).
