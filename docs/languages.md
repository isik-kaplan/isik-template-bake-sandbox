# Languages

Everybody sees the site, the app and their mail in their own language, of those this project offers. A signed-in person's
choice (`User.language`, on their profile) wins; anybody else gets their browser's or phone's. This project ships
en, tr.

## Offering them

Every catalog ships, but people see and pick only the offered ones. `TEST_PROJECT__LANGUAGES__OFFERED`
lists them, `en` among them; empty offers all. `site` leaves the choice to staff, in the admin's
[site settings](site-settings.md). A saved choice no longer offered gives way to the browser's or the phone's own language.
`GET /v0/languages/` answers with the offered ones, for anybody.

## Translating

Every string is written in English, in the code (backend) or the English catalogs (frontend). A string left
empty in another language shows its English.

- **Backend:** `python manage.py makemessages -l <code>` in the container collects the strings, and
  `locale/<code>/LC_MESSAGES/django.po` takes the translations. Starting the backend compiles them.
- **Web:** `test_project-frontend/apps/web/src/locales/<code>/`.
- **Mobile:** `test_project-frontend/apps/mobile/lib/locales/`, a file per language.

`npm --prefix test_project-frontend/apps/web run translations` says how much of each language is translated.
`npm run lint` in `test_project-frontend/` fails while the code uses a key the English catalogs lack, or
they hold one nothing uses. A key handed to `t` as a value rather than written in the call is invisible to it: list
it in that app's `i18next.config.ts` under `preservePatterns`.

## Adding a language

Say German. Each part names its languages:

1. `LANGUAGES` in `test_project/test_project/settings.py`: add `"de"`, then run `makemessages -l de`.
2. `test_project-frontend/apps/web/src/i18n/config.ts`: copy `locales/en` to `locales/de`, import its files and add them
   to `languages` and `resources`:

   ```ts
   import authDe from '../locales/de/auth.json'

   export const languages = ['en', 'de'] as const
   ```
3. `test_project-frontend/apps/mobile/lib/i18n.ts`: the same, with `SUPPORTED_LANGUAGES`.
4. Regenerate the API client, which types a person's language: `scripts/pre-commit/openapi_check.sh --write`.

## Watch out for

- The default language can't be left out of the offered ones, and a code with no catalog stops the start.
- A notice's or a mail's words are chosen by its recipient's language, never by whoever caused it.
