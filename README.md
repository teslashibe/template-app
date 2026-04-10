# template-app

Template monorepo for building Expo apps (mobile + web) with a Go backend, passwordless auth, and PostgreSQL.

## Stack

| Layer | Technology |
| --- | --- |
| Backend | Go 1.23, Fiber v2, pgx v5 |
| Database | PostgreSQL 16 |
| Auth | [`magiclink-auth-go`](https://github.com/teslashibe/magiclink-auth-go), OTP + magic link, HS256 JWT |
| Frontend | Expo SDK 55, React Native 0.83, Expo Router |
| UI | NativeWind v4 + Tailwind CSS v3, shadcn-style reusable primitives |
| Infra | Docker Compose, GitHub Actions |

## Quickstart

### 1) Prerequisites

- Go 1.23+
- Node.js 20+
- Docker + Docker Compose

### 2) Setup

```bash
make setup
```

This copies:

- `backend/.env.example` -> `backend/.env`
- `mobile/.env.example` -> `mobile/.env.local`

### 3) Run full local dev

```bash
make dev
```

This starts:

- Postgres in Docker (`localhost:5433`)
- DB migrations
- Go API on `http://localhost:8080`
- Expo web on `http://localhost:8081`

## Repository layout

```text
template-app/
├── backend/
│   ├── cmd/
│   │   ├── migrate/
│   │   └── server/
│   ├── internal/
│   │   ├── apperrors/
│   │   ├── auth/
│   │   ├── bootstrap/
│   │   ├── config/
│   │   ├── db/
│   │   └── httputil/
│   └── Dockerfile
├── mobile/
│   ├── app/
│   │   ├── (app)/
│   │   └── (auth)/
│   ├── components/
│   │   └── ui/
│   ├── providers/
│   ├── services/
│   └── theme/
├── docker-compose.yml
└── Makefile
```

## Auth flow

1. `POST /auth/magic-link` sends OTP + magic link
2. `POST /auth/verify` validates code and returns JWT
3. Frontend stores JWT in secure storage (`expo-secure-store`) or web storage fallback
4. `GET /api/me` is protected by auth middleware

For quick local login, use:

```bash
curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"dev@template.local","name":"Dev User"}'
```

## Commands

```bash
make up           # run docker stack (postgres+migrate+api)
make down         # stop stack
make logs         # tail docker logs
make test         # go test ./...
make build        # go build ./...
make migrate      # run migrations
make mobile       # expo start
make mobile-web   # expo web
```

## CI

- `backend.yml`: Go build + test on `backend/**` changes
- `mobile.yml`: TypeScript check on `mobile/**` changes
- `docker-build.yml`: Build and push backend image on tags/manual
