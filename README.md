# Test Project

A test project generated for template validation.

Generated from [isik-template](https://github.com/isik-kaplan/isik-template): a Django API and its jobs, a Next.js web app
with an admin, an Expo mobile app, and the Docker Compose stack that runs them.

- **[SETUP.md](SETUP.md)**: everything to do before launch, in order.
- **[docs/INDEX.md](docs/INDEX.md)**: a page for each part, from [settings](docs/settings.md) to
  [notifications](docs/notifications.md).
- **[docs/development.md](docs/development.md)**: writing code here, and what the build holds it to.

## Start it

It is **not servable at plain `localhost`**: the session and CSRF cookies are shared across the app and its `api.`,
`admin.` and `auth.` subdomains, so they need a real registrable domain. Add to `/etc/hosts`:

```
127.0.0.1 testproject.test api.testproject.test admin.testproject.test auth.testproject.test
```

or point real DNS at these names if deploying instead. Then:

```
docker compose build
docker compose up -d
```

Two commands rather than `up -d --build`: `worker` and `scheduler` run `backend`'s image, and started before it is
built, compose may try to pull it instead.

Open `http://testproject.test`, and the admin at `http://admin.testproject.test`. The first superuser is `admin` /
`admin-change-me`, from `.env`.

Generating the project wrote `.env` from `.env.example`, whose values work for local development. `bash scripts/setup.sh`
writes it again, for a real deployment too: it makes strong secrets and asks for the domain, mail, storage and the rest.

Nothing reloads code on its own: after changing the backend, run `docker compose restart backend worker scheduler`.

The stack is `database`, `backup`, `broker` (RabbitMQ), `cache` (Redis), `storage` (Garage), `backend`, `worker`, `scheduler`, `frontend` and `server`, the nginx in front of them.
Every request comes in through `server`.

The mobile app runs beside the stack: `bin/test-project mobile ios` or `... android`. See [the mobile app](docs/mobile.md).

## Test it

```
docker compose up -d --wait database storage
bin/test-project test backend
cd test_project-frontend && npm install && npm run lint && npm run test
```

The frontend needs Node 24 (`nvm use` reads `.nvmrc`). The end-to-end suite and everything else are in
[development.md](docs/development.md#testing).

## The command

`bin/test-project` runs the stack, the backend and the frontend from one name: `bin/test-project up`,
`bin/test-project migrate`, `bin/test-project test web`. `bin/test-project help` lists every
command, and any other word is a management command. See [the project's command](docs/command-line.md).

## Where things are

| Path | What it is |
|---|---|
| `test_project/` | The backend: Django, one folder per app in `apps/`, `config.py` and `settings.py` in `test_project/test_project/` |
| `test_project/properties/` | The backend's property tests |
| `test_project-frontend/apps/web/` | The web app and the admin |
| `test_project-frontend/apps/mobile/` | The mobile app |
| `test_project-frontend/packages/` | The API clients, generated and typed, and `brand`: the name and the icon |
| `test_project-server/` | nginx |
| `e2e/` | The end-to-end suites and the stack they run against |
| `docs/`, `scripts/`, `bin/` | These pages, the project's scripts and its command |
| `.env.example` | Every setting, described; [docs/settings.md](docs/settings.md) is made from it |

## Keeping up with the template

`.template-version` says which release of the template this project came from. [Taking a newer one](docs/upgrading.md) is a
script and a merge.
