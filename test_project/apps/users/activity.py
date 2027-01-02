"""What an account's activity log is made of: its own history, and that of the rows hanging off it."""

from isik.django.drf.viewsets.history import HistoryStream
from rest_framework import serializers

from apps.common.api.days import day_filters
from apps.impersonation.models import SupportSession
from apps.oauth_provider.models import Application
from apps.tokens.models import PersonalAccessToken
from apps.users.models.recorded_connection import RecordedConnection
from apps.users.models.recorded_email import RecordedEmail
from apps.users.models.recorded_second_factor import RecordedSecondFactor
from apps.users.models.recorded_session import RecordedSession


# The columns whose changes the log lists. Naming one here is what shows it.


class ShownEmail(serializers.ModelSerializer):
    class Meta:
        model = RecordedEmail
        fields = ["verified", "primary"]


class ShownToken(serializers.ModelSerializer):
    class Meta:
        model = PersonalAccessToken
        fields = ["name"]


class ShownApplication(serializers.ModelSerializer):
    class Meta:
        model = Application
        fields = ["name", "approval"]


class ShownSupportSession(serializers.ModelSerializer):
    class Meta:
        model = SupportSession
        fields = ["ended_at"]


PARTS = {
    "email": HistoryStream(RecordedEmail, path="user", serializer=ShownEmail),
    "second_factor": HistoryStream(RecordedSecondFactor, path="user"),
    "connection": HistoryStream(RecordedConnection, path="user"),
    "session": HistoryStream(RecordedSession, path="user"),
    "token": HistoryStream(PersonalAccessToken, path="user", serializer=ShownToken),
    "application": HistoryStream(Application, path="user", serializer=ShownApplication),
    "support_session": HistoryStream(SupportSession, path="user", serializer=ShownSupportSession),
}

# The column of each that says which one it was, still there once the row is gone.
ABOUT = {
    "email": "email",
    "second_factor": "type",
    "connection": "provider",
    "session": "user_agent",
    "token": "name",
    "application": "name",
    "support_session": "impersonator_label",
}


class AboutSerializer(serializers.Serializer):
    """One thing that happened to an account, or to something of its: an address, a token, a session."""

    about = serializers.SerializerMethodField(
        help_text="Which one it was: an address, a kind of second factor, a provider, a browser, or a name. Null "
        "for the account itself."
    )

    def get_about(self, event) -> str | None:
        column = self.context["about_columns"].get(event.pgh_model)
        return None if column is None else event.pgh_data[column]


def about_columns(view):
    """`ABOUT`, by how a row names its part."""
    labels = view.history_stream_labels()
    return {labels[part]: column for part, column in ABOUT.items()}


HAPPENED_AT = "pgh_created_at"
FILTERS = day_filters(HAPPENED_AT)
