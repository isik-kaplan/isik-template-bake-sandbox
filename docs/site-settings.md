# Site settings

What staff change for the whole site without a restart, on the admin's **Settings** page.

- **Who may sign in** (everyone, staff, superusers): see [sensitive actions](sensitive-actions.md).
- **Who may sign up**: anybody, [only the invited](invitations.md), or nobody.
- Whatever the environment hands over by saying `site`.

Staff read the page. Changing it takes `users:manage:site_settings` and a fresh proof, and the history says who changed
what.

## The environment or the admin

Some settings take `site` as their value. The admin then decides, and any setting that belongs with them goes along: the
number of days with the switch, say. Any other value fixes them, and the admin shows it greyed out, as set in the server
configuration. [settings.md](settings.md) marks these with **staff**:

- `TEST_PROJECT__MFA__REQUIRED`, with `TEST_PROJECT__MFA__REQUIRED_FROM` and `TEST_PROJECT__MFA__PAUSE_TOKENS`:
  [two-factor](two-factor.md)
- `TEST_PROJECT__ACCOUNTS__SELF_DELETION`, with `TEST_PROJECT__ACCOUNTS__DELETION_AFTER_DAYS`:
  [deleting an account](account-deletion.md)
- `TEST_PROJECT__ACCOUNTS__INACTIVE__DELETE`, with its days: [unused accounts](inactive-accounts.md)
- `TEST_PROJECT__ACCOUNTS__MINIMUM_AGE` and `TEST_PROJECT__ACCOUNTS__STORE_AGE_CHECK`: [minimum age](minimum-age.md)
- `TEST_PROJECT__ACCOUNTS__APP_SESSION_DAYS`: [app sessions](app-sessions.md)
- `TEST_PROJECT__ACCOUNTS__REFUSE_TEMPORARY_EMAILS`: [temporary email addresses](temporary-emails.md)
- `TEST_PROJECT__EMAIL__UNCLEAR_BOUNCES`: [email that comes back](bounced-email.md)
- `TEST_PROJECT__ACCOUNTS__PROFILE_PHOTO`: [profile photos](profile-photos.md)
- `TEST_PROJECT__DATA_EXPORT__ENABLED`, with its days: [downloading your data](data-export.md)
- `TEST_PROJECT__PEOPLE_EXPORT__ENABLED`: [exporting people](people-export.md)
- `TEST_PROJECT__LANGUAGES__OFFERED`: [languages](languages.md)
- `TEST_PROJECT__OFFLINE__ENABLED`, with its days: [working offline](offline.md)
- `TEST_PROJECT__OAUTH_PROVIDER__MODE`: [signing in to other apps](oauth-provider.md)

## Adding one

Say, whether people may leave comments. Read it per request through a function, so staff's choice holds at once:

```python
# apps/users/site_decides.py
def comments():
    """COMMENTS__ENABLED: whether people may comment."""
    return _site().comments if settings.COMMENTS == SITE else settings.COMMENTS
```

1. `test_project/test_project/config.py`: `"COMMENTS": {"ENABLED": string(missing_default="on")}`,
   and its comment in `.env.example`.
2. `test_project/test_project/settings.py`:
   `COMMENTS = on_off_or_site("COMMENTS__ENABLED", config.COMMENTS.ENABLED)`.
3. A `comments` field on `SiteSettings` (`apps/users/models/site_settings.py`), and its migration.
4. The function above, and a line for it in `fixed()` below it.
5. `comments` in `apps/users/api/serializers/site_settings.py` and `fixed_settings.py`, then in the admin's form,
   `apps/web/src/components/app-admin/SiteSwitchesForm.tsx`.
6. `python scripts/settings_doc.py write`.

## Watch out for

- Use the function, never `settings.COMMENTS`: under `site` that is the word `site`, which is true.
- Each process may answer with the old value for up to five seconds after a change.
- What staff chose is kept when the environment takes a setting back, and counts again if it is handed over again.
