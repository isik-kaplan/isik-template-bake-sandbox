from importlib import import_module

from django.apps import AppConfig


class UsersConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.users"

    def ready(self):
        # Imported for their side effects (signal receivers, schema extensions); nothing else imports them.
        import_module("apps.users.receivers")
        import_module("apps.users.account_deletion")
        import_module("apps.users.inactive_accounts")
        import_module("apps.users.age")
        import_module("apps.users.refused_addresses")
        import_module("apps.users.last_use")
        import_module("apps.users.people_export")
        import_module("apps.users.profile_photo")
        import_module("apps.users.schema")
        import_module("apps.users.headless_spec")
        # Lets the mobile app's Android passkeys in: they carry its signing certificate as their origin.
        import_module("apps.users.passkeys").install()
        # Registers the system check on MFA__REQUIRED and MFA__REQUIRED_FROM.
        import_module("apps.users.second_factor_requirement")
        # Enciphers the second factors stored in the clear after a migrate, and registers the check on the key.
        import_module("apps.users.second_factor_secrets")
        import_module("apps.users.impersonation")
        # Refuses switching numbers on as required while accounts have none.
        import_module("apps.users.phone_check")
