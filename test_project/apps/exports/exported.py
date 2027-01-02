"""What a person's export holds, model by model (ISIK["DJANGO"]["EXPORTS"]["EXPORTED"]).

Fields are named, not left out, so one added later is in no export until somebody puts it here. Nobody else is ever
named: a row about two people says only what this one did. isik registers its own tables, and `manage.py check` refuses
a model with a key to the user that is registered nowhere.
"""

from allauth.mfa.models import Authenticator
from django.db.models import Case, FileField, Q, Value, When
from django.db.models.fields.files import FieldFile
from django.utils.translation import gettext_lazy as _
from isik.django.apps.exports.registry import exported

from apps.attachments.models import Attachment
from apps.impersonation.models import SupportSession
from apps.invitations.models import DirectInvitation
from apps.users.models.user import AGE_FIELDS, User


def factor(authenticator):
    """What it is called and when it was used. `data` holds the secret, but for a passkey's own name."""
    return {
        "type": authenticator.type,
        "name": authenticator.data.get("name") if authenticator.type == Authenticator.Type.WEBAUTHN else None,
        "created_at": authenticator.created_at,
        "last_used_at": authenticator.last_used_at,
    }


def own_sessions(person):
    """Without support's: their address and browser are somebody else's."""
    from allauth.usersessions.models import UserSession

    of_support = SupportSession.objects.filter(user=person, user_session__isnull=False).values("user_session")
    return UserSession.objects.filter(user=person).exclude(pk__in=of_support)


def support_session(session):
    return {"by": "support", "started_at": session.created_at, "ended_at": session.ended_at}


def invitations(person):
    """Those they sent, and the one they came in by."""
    return DirectInvitation.objects.filter(Q(issued_by=person) | Q(accepted_by=person)).annotate(
        role=Case(When(issued_by=person, then=Value("sent")), default=Value("accepted"))
    )


def invitation(row):
    return {"role": row.role, "status": row.status, "created_at": row.created_at, "expires_at": row.expires_at}


def access(token):
    return {
        "application": token.application.name,
        "scopes": token.scope.split(),
        "created_at": token.created,
        "expires_at": token.expires,
    }


def lasting_access(token):
    return {"application": token.application.name, "created_at": token.created, "revoked_at": token.revoked}


def personal_access_token(token):
    return {
        "name": token.name,
        "scopes": sorted(token.scopes.values_list("codename", flat=True)),
        "created_at": token.created_at,
        "expires_at": token.expires_at,
        "last_used_at": token.last_used_at,
    }


def acceptance(row):
    version = row.text.version
    return {
        "document": version.document.key,
        "version": version.label,
        "language": row.text.language,
        "accepted_at": row.accepted_at,
    }


def uploaded_by(person):
    """Only its history says who uploaded a file."""
    uploads = Attachment.pgh_event_model.objects.filter(pgh_label="insert", pgh_context__metadata__user=str(person.pk))
    # One support uploaded while signed in as them is support's.
    uploads = uploads.exclude(pgh_context__metadata__has_key="impersonator")
    return Attachment.objects.filter(pk__in=uploads.values("pgh_obj"))


def attachment_file(attachment):
    """Opened only as it is written, so many files are never open at once."""
    return [FieldFile(attachment, FileField(name="file", storage=attachment.file_storage), attachment.path)]


ACCOUNT = [
    "email",
    "username",
    "first_name",
    "last_name",
    "phone",
    "phone_verified",
    "language",
    "is_active",
    "is_staff",
    "is_superuser",
]

exported(
    User,
    label=_("Your account"),
    fields=["id", *ACCOUNT, "created_at", "last_login", "last_used_on", "time_zone", "deletes_at", *AGE_FIELDS],
)
exported(
    User.pgh_event_model,
    via="pgh_obj",
    label=_("Your account's history"),
    fields=["pgh_created_at", "pgh_label", *ACCOUNT],
)
exported("users.ProfilePhoto", label=_("Your photo"), fields=["image", "created_at"])
exported(
    "users.UserGroup",
    label=_("Your groups"),
    serialize=lambda row: {"group": row.group.name, "since": row.created_at},
)
exported(
    "users.UserPermission",
    label=_("Your permissions"),
    serialize=lambda row: {"permission": row.permission.codename, "since": row.created_at},
)
exported(
    "users.UserLabel",
    via="user",
    label=_("Labels on your account"),
    serialize=lambda row: {"label": row.label.name, "reason": row.label.reason, "since": row.created_at},
)

# What staff wrote to others, not about them.
exported("notifications.OneOffNotice", nothing=True)
exported("notifications.OneOffReceipt", label=_("What you were told once"), fields=["key", "created_at"])

exported("account.EmailAddress", label=_("Your email addresses"), fields=["email", "verified", "primary"])
exported(
    "socialaccount.SocialAccount",
    label=_("Accounts you sign in with"),
    fields=["provider", "uid", "date_joined", "last_login"],
)
exported("mfa.Authenticator", label=_("Your two-factor methods"), serialize=factor)
exported(
    "usersessions.UserSession",
    rows=own_sessions,
    label=_("Where you are signed in"),
    fields=["ip", "user_agent", "created_at", "last_seen_at"],
)
exported(SupportSession, via="user", label=_("Support signing in as you"), serialize=support_session)
exported("tokens.PersonalAccessToken", label=_("Your personal access tokens"), serialize=personal_access_token)
exported("oauth2_provider.AccessToken", label=_("Applications using your account"), serialize=access)
exported("oauth2_provider.RefreshToken", label=_("Applications you let in"), serialize=lasting_access)
exported(
    "oauth_provider.Application",
    label=_("Applications you registered"),
    fields=[
        "name",
        "description",
        "client_id",
        "client_type",
        "authorization_grant_type",
        "redirect_uris",
        "approval",
        "created",
    ],
)
# Codes on their way to becoming one of the tokens above, gone within minutes, and what a token said of its person.
for model in ("Grant", "DeviceGrant", "IDToken"):
    exported(f"oauth2_provider.{model}", nothing=True)

# Never who was invited: the address is theirs.
exported(DirectInvitation, rows=invitations, label=_("Invitations"), serialize=invitation)
exported(
    "invitations.PublicInvitation",
    label=_("Join links you made"),
    fields=["label", "names_issuer", "is_revoked", "max_uses", "created_at", "expires_at"],
)
# Not which link: what it is called is its maker's own note.
exported("invitations.PublicInvitationRedemption", label=_("Joining by a link"), fields=["created_at"])

exported("documents.Acceptance", label=_("Documents you agreed to"), serialize=acceptance)
exported(
    Attachment,
    rows=uploaded_by,
    label=_("Files you uploaded"),
    fields=["name", "alt", "content_type", "size", "created_at"],
    files=attachment_file,
)
exported(
    "billing.Subscription",
    label=_("Your subscriptions"),
    fields=["product", "period", "renews", "in_trial", "billing_issue", "expires_at", "reference"],
)
exported("notifications.Endpoint", label=_("Your webhooks"), fields=["url", "is_active", "created_at"])

# That a request was already answered, kept so that a retry isn't done twice.
exported("common.IdempotencyClaim", nothing=True)
