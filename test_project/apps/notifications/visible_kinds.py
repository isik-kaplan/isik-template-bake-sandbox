from django.conf import settings
from isik.django.apps.notifications.kinds import Source

from apps.notifications.kinds import (
    APPLICATION_KINDS,
    BILLING_KINDS,
    INACTIVITY_WARNING,
    NEW_LEGAL_VERSION,
    ONE_OFF_FORCED,
    REVIEWER_KINDS,
    TOKEN_CREATED,
    TOKEN_REVOKED,
)
from apps.notifications.models import NoticeKindPolicy
from apps.users.site_decides import delete_inactive, oauth_provider_mode


def visible_kinds(request):
    """A recorded mail is a record of allauth's sending, not something anybody chooses or reads in the inbox. The
    reviewers' kinds are only ever sent to superusers, and the applications' to nobody while there are none. Tokens'
    kinds go with tokens switched off.
    Billing's go with billing switched off.
    The warning before an unused account is deleted goes while none are."""
    kinds = set(NoticeKindPolicy.objects.exclude(source=Source.RECORDED).values_list("name", flat=True))
    # Always sent, with nothing to choose about it.
    kinds -= {ONE_OFF_FORCED}
    if not delete_inactive():
        kinds -= {INACTIVITY_WARNING}
    # A service mail, with nothing to choose about it.
    kinds -= {NEW_LEGAL_VERSION}
    if oauth_provider_mode() == "off":
        kinds -= APPLICATION_KINDS
    if not settings.PERSONAL_ACCESS_TOKENS_ENABLED:
        kinds -= {TOKEN_CREATED, TOKEN_REVOKED}
    if not settings.BILLING_ENABLED:
        kinds -= BILLING_KINDS
    return kinds if request.user.is_superuser else kinds - REVIEWER_KINDS
