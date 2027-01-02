"""What a notification is about, broadly: what the inbox is narrowed by, as there are too many kinds to choose from."""

from enum import StrEnum

from django.db.models import Q

from apps.notifications import kinds


class Topic(StrEnum):
    SECURITY = "security"
    APPLICATIONS = "applications"
    DOWNLOADS = "downloads"
    BILLING = "billing"
    ANNOUNCEMENTS = "announcements"
    # A kind no topic below names.
    OTHER = "other"


KINDS = {
    Topic.SECURITY: {
        kinds.ACCOUNT_CHANGED,
        kinds.DELETION_CANCELLED,
        kinds.NOTIFICATION_SETTINGS_FORCED,
        kinds.SECOND_FACTOR_REMINDER,
        kinds.SECOND_FACTOR_RESET,
        kinds.SIGNED_OUT_BY_POLICY,
        kinds.SUPPORT_SESSION_STARTED,
        kinds.TOKEN_CREATED,
        kinds.TOKEN_REVOKED,
    },
    Topic.APPLICATIONS: kinds.APPLICATION_KINDS,
    Topic.DOWNLOADS: {
        kinds.DATA_EXPORT,
        kinds.PEOPLE_EXPORT,
    },
    Topic.BILLING: kinds.BILLING_KINDS,
    Topic.ANNOUNCEMENTS: {kinds.ONE_OFF, kinds.ONE_OFF_FORCED, kinds.ONE_OFF_MARKETING},
}
TOPICS = {kind: topic for topic, named in KINDS.items() for kind in named}


def topic_of(kind):
    return TOPICS.get(kind, Topic.OTHER)


def about(items, topics):
    """Those of `items` that are about any of `topics`."""
    wanted = Q(kind__name__in=[kind for topic in topics for kind in KINDS.get(topic, ())])
    if Topic.OTHER in topics:
        wanted |= ~Q(kind__name__in=TOPICS)
    return items.filter(wanted)
