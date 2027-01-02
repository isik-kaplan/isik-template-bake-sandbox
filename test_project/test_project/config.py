from dotenv import load_dotenv
from isik.common.config import boolean, comma_separated_list, config, integer, string

from apps.common.set_variables import SetVariables


load_dotenv(verbose=True, override=False)

CONFIG = config(
    {
        "DEBUG": boolean(),
        "SECRET_KEY": string(),
        "CREDENTIAL_KEY": string(missing_default=""),
        # What people are shown the product is called: mails, the authenticator app, the API docs.
        "NAME": string(missing_default="Test Project"),
        "DOMAIN": string(),
        # The ports browsers use, which docker-compose.yml publishes: links keep them when they are not 80 and 443.
        "HTTP_PORT": string(missing_default="80"),
        "HTTPS_PORT": string(missing_default="443"),
        # The commit the image was built from, a build argument: many commits share a version.
        "BUILD": string(missing_default="dev"),
        "DB": {
            "NAME": string(),
            "USER": string(),
            "PASSWORD": string(),
            "HOST": string(),
            "PORT": string(),
        },
        "BROKER": {
            "USER": string(),
            "PASSWORD": string(),
            "HOST": string(),
            "PORT": string(),
        },
        "WORKER": {
            # Tasks at once, each in a process of its own; 0 is one per CPU core.
            "CONCURRENCY": integer(missing_default=2),
        },
        "CACHE": {
            # redis or database: where rate limits count.
            "BACKEND": string(missing_default="redis"),
            "HOST": string(missing_default=""),
            "PORT": string(missing_default="6379"),
            "PASSWORD": string(missing_default=""),
        },
        "STORAGE": {
            # disk (the media volume) or s3 (a bucket: the bundled Garage's, or a provider's).
            "BACKEND": string(missing_default="s3"),
            "BUCKET_NAME": string(missing_default=""),
            "ENDPOINT_URL": string(missing_default=""),
            "ACCESS_KEY_ID": string(missing_default=""),
            "SECRET_ACCESS_KEY": string(missing_default=""),
            "REGION_NAME": string(missing_default=""),
            # The provider's answer: Garage takes only "path", AWS is moving new buckets to "virtual".
            "ADDRESSING_STYLE": string(missing_default="path"),
        },
        "SETUP": {
            "SUPERUSER": {
                # Empty for no handle.
                "USERNAME": string(missing_default=""),
                "EMAIL": string(),
                "PASSWORD": string(),
                # Needed only while ACCOUNTS__PHONE__ENABLED is on; setup refuses an empty one then.
                "PHONE": string(missing_default=""),
            },
        },
        "RATE_LIMITS": {
            # Off only in e2e, which acts far faster than any person.
            "ENABLED": boolean(missing_default=True),
            # DRF rates: signed out per address, signed in per account.
            "ANONYMOUS": string(missing_default="120/minute"),
            "USER": string(missing_default="600/minute"),
        },
        "WEBHOOKS": {
            # Off serves no endpoint or delivery and sends nothing to one; the tables stay.
            "ENABLED": boolean(missing_default=True),
        },
        "LEGAL_DOCUMENTS": {
            # Off shows and asks agreement to no document; the versions written stay. The frontend reads it too.
            "ENABLED": boolean(missing_default=True),
        },
        "ATTACHMENTS": {
            # Off uploads, lists and serves nothing, and keeps every file. Legal documents on need it on.
            "ENABLED": boolean(missing_default=True),
        },
        "IMPERSONATION": {
            # Off, staff holding users:impersonate:user may not start signing in as somebody.
            "ENABLED": boolean(missing_default=True),
        },
        "INVITATIONS": {
            # Off, nobody is invited and no invitation or join link lets anybody sign up; the rows stay.
            "ENABLED": boolean(missing_default=True),
        },
        "TOKENS": {
            # What every token handed out starts with, before what sort it is: acme in acme_pat_v1_...
            "PREFIX": string(missing_default="testproject"),
        },
        "PERSONAL_ACCESS_TOKENS": {
            # Off makes and accepts none, so a token made earlier stops working; the tables stay.
            "ENABLED": boolean(missing_default=True),
        },
        "OAUTH_PROVIDER": {
            # off, approval (a superuser approves each app), auto, or site (the admin's site settings decide).
            "MODE": string(missing_default="off"),
            # RSA private key as PEM; a literal \n stands for a line break.
            "SIGNING_KEY": string(missing_default=""),
            "APPLICATIONS_PER_USER": integer(missing_default=10),
        },
        "BILLING": {
            # Off, the webhook isn't served and nothing is granted; subscriptions and grants already made stay.
            "ENABLED": boolean(missing_default=True),
            # Who tells of purchases: a key of settings.BILLING_BACKENDS.
            "BACKEND": string(missing_default="revenuecat"),
            # What the backend's webhook may prove itself with: more than one while one is rotated out.
            "WEBHOOK_SECRETS": comma_separated_list(missing_default=[]),
            # entitlement=feature pairs: what each of the store's entitlements grants.
            "ENTITLEMENTS": comma_separated_list(missing_default=[]),
            # product=feature pairs: what a purchase grants where the store ties its product to no entitlement.
            "PRODUCTS": comma_separated_list(missing_default=[]),
            # product=monthly|yearly pairs, for showing a subscription's period: a trial's length tells nothing.
            "PERIODS": comma_separated_list(missing_default=[]),
            # How long past the store's expiry a grant lasts, so a renewal told late cuts nobody off.
            "LEEWAY_HOURS": integer(missing_default=24),
        },
        "SOCIAL_LOGIN": {
            # Off, no provider is offered or accepted, as if PROVIDERS were empty. The frontend reads it too.
            "ENABLED": boolean(missing_default=True),
            # The frontend reads the same variable. Credentials are OAUTH__<ID>__*.
            "PROVIDERS": comma_separated_list(missing_default=[]),
            # Nobody signs in with a password but a superuser, in the admin. The frontend reads it too.
            "ONLY": boolean(missing_default=False),
        },
        "APP_LINKS": {
            # The mobile app's Android signing certificates, comma-separated SHA-256 fingerprints: its passkeys are
            # accepted only from these. The website reads the same value for assetlinks.json.
            "ANDROID_CERT_SHA256": string(missing_default=""),
        },
        "MFA": {
            # Off hides two-factor and stops asking for it at sign-in; nobody's factors are deleted. The frontend
            # reads it too.
            "ENABLED": boolean(missing_default=True),
            # Who must have a second factor: off, superusers, staff, everyone, a dotted path to a rule of your own, or
            # site, which hands it, REQUIRED_FROM and PAUSE_TOKENS to the admin's site settings.
            "REQUIRED": string(missing_default="off"),
            # YYYY-MM-DD: before it, people REQUIRED covers are reminded; from it, they must have one. Empty: now.
            "REQUIRED_FROM": string(missing_default=""),
            # On, the tokens of somebody who must have a second factor and has none answer 403 until they set one up.
            "PAUSE_TOKENS": boolean(missing_default=False),
        },
        "ACCOUNTS": {
            # erase or anonymize: what deleting an account does once its grace period is over.
            "DELETION": string(missing_default="erase"),
            # How long a person has to change their mind, by signing back in.
            "DELETION_AFTER_DAYS": integer(missing_default=14),
            # false, nobody deletes their own account; staff holding users:delete:user still can. site, the admin's
            # site settings decide it and the days above. The clients ask the API.
            "SELF_DELETION": string(missing_default="true"),
            # Days the mobile app stays signed in unused, renewed as it is used; 0 keeps it until they sign out. site,
            # the admin's site settings decide. A browser's session keeps Django's two weeks.
            "APP_SESSION_DAYS": string(missing_default="90"),
            # Whether people may put a photo on their profile: on, off, or site.
            "PROFILE_PHOTO": string(missing_default="on"),
            "INACTIVE": {
                # Whether an account nobody has used for AFTER_DAYS is deleted: on, off, or site, which hands the days
                # over too. Its person is warned by mail WARNING_DAYS before, and using it calls the deletion off.
                "DELETE": string(missing_default="off"),
                "AFTER_DAYS": integer(missing_default=730),
                "WARNING_DAYS": integer(missing_default=30),
            },
            # The youngest somebody may be to have an account, by the birth date they give; 0 asks nobody. Or site.
            "MINIMUM_AGE": string(missing_default="0"),
            # Whether the mobile app asks its store for the person's age group where the law requires it: on, off, site.
            "STORE_AGE_CHECK": string(missing_default="off"),
            # Countries it asks in where the store can't say itself that a law applies. A lawyer's list, not ours.
            "STORE_AGE_REGIONS": comma_separated_list(missing_default=[]),
            # Whether an address on a domain staff list as temporary makes no account: on, off, or site.
            "REFUSE_TEMPORARY_EMAILS": string(missing_default="off"),
            # What a signup asks somebody to be called: one of apps/users/names.py's NameRequirement.
            "NAME_REQUIREMENT": string(missing_default="username_with_optional_full"),
            # Off, accounts are as with no phone at all: nobody is asked for, shown or texted a number.
            "PHONE": {"ENABLED": boolean(missing_default=True)},
        },
        "LANGUAGES": {
            # Empty: every language this build ships. Else the codes people may see and pick, the default among them;
            # site, the admin's site settings pick them. The catalogs stay whole either way.
            "OFFERED": string(missing_default=""),
        },
        "DATA_EXPORT": {
            # Whether people may download their own data: on, off, or site, which hands the days over too.
            "ENABLED": string(missing_default="on"),
            # Days between one export and the next somebody may ask for, and days a finished one can be downloaded.
            "EVERY_DAYS": integer(missing_default=1),
            "KEEP_DAYS": integer(missing_default=7),
        },
        "PEOPLE_EXPORT": {
            # Whether staff with the permission may export people as a spreadsheet: on, off or site.
            "ENABLED": string(missing_default="on"),
            # Days a file is kept unless whoever makes it picks others, and the fewest and most they may pick.
            # MOST_DAYS empty: also for good. Both the same: nobody picks.
            "KEEP_DAYS": integer(missing_default=7),
            "LEAST_DAYS": integer(missing_default=1),
            "MOST_DAYS": string(missing_default=""),
        },
        "OFFLINE": {
            # Whether people may keep a copy of their own data on their device: on, off, or site, with the days.
            "ENABLED": string(missing_default="off"),
            # Days a device keeps its copy without coming back.
            "DAYS": integer(missing_default=30),
        },
        "SENTRY": {
            "DSN": string(missing_default=None),
            "TRACES_SAMPLE_RATE": string(missing_default="0"),
        },
        "LOGGING": {
            "FORMAT": string(missing_default="console"),
            # "non-2xx", "all" or "none".
            "REQUESTS": string(missing_default="non-2xx"),
            # A slow request is logged whatever it answered. Zero turns that off.
            "SLOW_REQUEST_MS": integer(missing_default=1000),
        },
        "EMAIL": {
            # Only e2e sets it, forcing the provider despite DEBUG.
            "BACKEND": string(missing_default=""),
            "SMTP": {
                "HOST": string(),
                "PORT": string(),
                # Blank for a server that asks for neither.
                "USER": string(missing_default=""),
                "PASSWORD": string(missing_default=""),
                "USE_TLS": boolean(missing_default=True),
            },
            "DEFAULT_FROM": string(),
            # Emails refused without a clear reason before our notices skip the address; or site.
            "UNCLEAR_BOUNCES": string(missing_default="site"),
            # Who reports mail that came back later: an adapter isik has, or the path of the project's own.
            "BOUNCE_ADAPTER": string(missing_default="stalwart"),
            "BOUNCE_WEBHOOK_KEY": string(missing_default=""),
        },
        "SMS": {
            # Only e2e sets it, forcing the file sender despite DEBUG.
            "BACKEND": string(missing_default=""),
            # Where the file sender appends; the mobile flows' native backend can't make /sms on macOS.
            "FILE_PATH": string(missing_default="/sms/messages.jsonl"),
            # Empty in development, where texts go to the log; isik.E024 refuses a production start without them.
            "TWILIO": {
                "ACCOUNT_SID": string(missing_default=""),
                "AUTH_TOKEN": string(missing_default=""),
                "FROM": string(missing_default=""),
            },
        },
        # Push is off until a service has credentials: see .env.example.
        "PUSH": {
            "APNS": {
                "TEAM_ID": string(missing_default=""),
                "KEY_ID": string(missing_default=""),
                "KEY": string(missing_default=""),
                "KEYS": {
                    environment: {"KEY_ID": string(missing_default=""), "KEY": string(missing_default="")}
                    for environment in ("SANDBOX", "PRODUCTION")
                },
                "TOPIC": string(missing_default="test.testproject.mobile"),
            },
            "FCM": {
                "CREDENTIALS": string(missing_default=""),
            },
            "WEB": {
                "VAPID_KEY": string(missing_default=""),
                "SUBJECT": string(missing_default="https://testproject.test"),
            },
        },
    },
    prefix="TEST_PROJECT",
    environ=SetVariables(),
)
