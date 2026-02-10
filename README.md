# Private Equity Fund Management API
A robust backend service built with NestJS, Prisma 7, and PostgreSQL to manage private market funds, investors, and their commitments.

## 🏗 Architecture & Assumptions
1. Multi-User Concurrency (Optimistic Locking)
Assumption: Multiple managers may attempt to update fund details (e.g., target size or status) simultaneously.

Solution: Implemented Optimistic Concurrency Control. Every PUT request requires the last_updated_at timestamp.

Behavior: If the record was modified by another user since the data was fetched, the API returns a 409 Conflict, preventing "Lost Updates."

2. The "One Commitment" Model
Assumption: In this ecosystem, an investor typically makes a single legal commitment to a specific fund.

Solution: The database enforces a UNIQUE constraint on the [fund_id, investor_id] pair.

Behavior: Attempting to create a second investment for the same investor in the same fund will trigger a 409 Conflict. Amendments to commitment amounts are handled via updates rather than new records.

## 🚀 Getting Started
### Prerequisites
- Docker & Docker Compose

- Node.js (v20+) & pnpm

### Setup
Create your local environment file:

```bash
cp .env.template .env
```

The `.env.template` file contains sensible defaults so you can get up and running immediately.
If you want to customise your setup (for example, changing the database user, password, port, or database name),
edit the newly created `.env` file directly.

The only required variable is `DATABASE_URL`. If you change individual fields such as `DB_USER` or `DB_PASSWORD`,
make sure `DATABASE_URL` is updated accordingly so they stay in sync.

Start the Database:

```Bash
docker compose up -d
```

### Install Dependencies:
```Bash
pnpm install
```

### Sync Database:
```Bash
pnpm dlx prisma generate
pnpm dlx prisma migrate dev
```
The seed script runs automatically on application startup.

Note on seeding strategy:
Seeding is executed at application bootstrap instead of via a standalone Prisma seed script.
This is an intentional design choice due to persistent module system conflicts (ESM vs CJS)
when running the seed in isolation with Prisma and ts-node. By running the seed through the
NestJS application context, we reuse the same runtime configuration, dependency injection,
and PrismaService used in production, avoiding environment and module-resolution issues
while keeping the seed logic deterministic and maintainable.
### Run the App:

```Bash
pnpm run start:dev
```
## 📖 API Documentation & Testing
This project includes a fully interactive Swagger (OpenAPI) interface. This is the recommended way to explore the API, as it provides detailed schema definitions and allows you to execute requests directly from the browser.

### Accessing the UI
1. Ensure the application is running (pnpm run start:dev).

2. Navigate to: http://localhost:3000/swagger.

## 🛠 Technical Stack
Framework: NestJS (Node.js)

ORM: Prisma 7

Database: PostgreSQL

Validation: class-validator with DTOs for strict input typing.

Validation: All endpoints are guarded by a global ValidationPipe to ensure data integrity. 


## 🧪 Testing Note
E2E Strategy: The project includes a template for E2E integration tests. Note: As of Prisma 7, there is a known environment configuration hurdle between custom generator outputs and Jest module resolution; manual verification via the provided CURL suite is recommended for evaluation.

Our testing strategy prioritizes Integration Testing over Unit Testing because the core application logic is primarily transactional. Since most operations involve complex interactions between NestJS validation, Prisma’s ORM, and PostgreSQL constraints, testing these components in isolation (mocking) would miss the most critical failure points.

By testing the full request-response cycle, we verify that business rules—such as Optimistic Locking and Commitment Uniqueness—are correctly enforced by the database engine. This ensures data integrity in multi-user environments where concurrent updates are a high risk, providing a much higher level of confidence than unit testing thin service layers.

## 🚀 Future Improvements
To move this service toward a production-ready enterprise environment, the following enhancements are proposed:

- Observability: Implement a service like Prometheus or Sentry to monitor errors a tracing in general.

- Resilience & Security: Add Rate Limiting (via @nestjs/throttler) to prevent API abuse and Helmet for secure HTTP headers.

- Implemented a configurable CORS policy. For production, this should be narrowed from a wildcard/local default to a strict allow-list of internal domains to mitigate Cross-Site Request Forgery (CSRF) risks.

- Caching Strategy: Implement a Redis-backed cache for frequently accessed, read-heavy endpoints (like the Fund list).

- Note: Caching would utilize Cache Invalidation on write operations to ensure data consistency.

- Authentication & RBAC: Transition the "Several Users" assumption into a formal Role-Based Access Control (RBAC) system using JWTs, distinguishing between 'Read-only' analysts and 'Admin' fund managers.