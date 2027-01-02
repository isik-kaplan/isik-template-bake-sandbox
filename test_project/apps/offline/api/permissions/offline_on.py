from django.utils.translation import gettext_lazy as _
from isik.django.drf.permissions import SignedInPermission

from apps.common.api.refusals import SWITCHED_OFF
from apps.users.impersonation import impersonator_pk
from apps.users.site_decides import offline


class OfflineOn(SignedInPermission):
    """While working offline is on (OFFLINE__ENABLED, or the site settings), and never for support signed in as
    somebody: the copy would stay on support's device."""

    message = _("Working offline is switched off here.")
    code = SWITCHED_OFF

    def allows(self, user, request, view):
        return offline() and impersonator_pk(request) is None
