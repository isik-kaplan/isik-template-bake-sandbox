from django.conf import settings
from isik.django.apps.notifications.kinds import Source

from apps.notifications.kinds import APPLICATION_KINDS, REVIEWER_KINDS, TOKEN_CREATED, TOKEN_REVOKED
from apps.notifications.models import NoticeKindPolicy


def visible_kinds(request):
    """A recorded mail is a record of allauth's sending, not something anybody chooses or reads in the inbox. The
    reviewers' kinds are only ever sent to superusers, and the applications' to nobody while there are none. Tokens'
    kinds go with tokens switched off."""
    kinds = set(NoticeKindPolicy.objects.exclude(source=Source.RECORDED).values_list("name", flat=True))
    if settings.OAUTH_PROVIDER_MODE == "off":
        kinds -= APPLICATION_KINDS
    if not settings.PERSONAL_ACCESS_TOKENS_ENABLED:
        kinds -= {TOKEN_CREATED, TOKEN_REVOKED}
    return kinds if request.user.is_superuser else kinds - REVIEWER_KINDS
