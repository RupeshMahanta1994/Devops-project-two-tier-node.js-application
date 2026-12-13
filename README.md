# Two-tier Node.js + PostgreSQL CRUD app

## Run

```bash
docker compose up --build -d
```

The web UI and API are at http://localhost:3000. Stop it with `docker compose down`
(add `-v` to also delete the database data).

To change the defaults, create a `.env` file with any of `APP_PORT`,
`POSTGRES_USER`, `POSTGRES_PASSWORD` and `POSTGRES_DB`. The default password
is for local use only. Postgres reads these credentials only when the data
volume is first created.

## API

| Method | Path         | Body              | Action       |
|--------|--------------|-------------------|--------------|
| GET    | `/health`    |                   | Health check |
| POST   | `/users`     | `{ name, email }` | Create       |
| GET    | `/users`     |                   | List         |
| GET    | `/users/:id` |                   | Read one     |
| PUT    | `/users/:id` | `{ name, email }` | Update       |
| DELETE | `/users/:id` |                   | Delete       |

```bash
curl -X POST http://localhost:3000/users \
  -H 'Content-Type: application/json' \
  -d '{"name":"Asha","email":"asha@example.com"}'

curl http://localhost:3000/users
```
