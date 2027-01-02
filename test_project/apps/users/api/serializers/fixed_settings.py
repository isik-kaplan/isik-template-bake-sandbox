from rest_framework import serializers


class FixedSettingsSerializer(serializers.Serializer):
    """What the environment fixes, by field: its value there, or null where the admin decides."""

    mfa_required = serializers.CharField(allow_null=True)
    mfa_required_from = serializers.CharField(allow_null=True, help_text="YYYY-MM-DD, or empty for at once.")
    mfa_pause_tokens = serializers.BooleanField(allow_null=True)
    self_deletion = serializers.BooleanField(allow_null=True)
    deletion_after_days = serializers.IntegerField(allow_null=True)
    oauth_provider_mode = serializers.CharField(allow_null=True)
    app_session_days = serializers.IntegerField(allow_null=True, help_text="0 for until they sign out.")
    offered_languages = serializers.ListField(child=serializers.CharField(), allow_null=True)
    profile_photo = serializers.BooleanField(allow_null=True)
    delete_inactive = serializers.BooleanField(allow_null=True)
    inactive_after_days = serializers.IntegerField(allow_null=True)
    inactive_warning_days = serializers.IntegerField(allow_null=True)
    minimum_age = serializers.IntegerField(allow_null=True)
    store_age_check = serializers.BooleanField(allow_null=True)
    refuse_temporary_emails = serializers.BooleanField(allow_null=True)
    unclear_bounces = serializers.IntegerField(allow_null=True)
    data_export = serializers.BooleanField(allow_null=True)
    data_export_every_days = serializers.IntegerField(allow_null=True)
    data_export_keep_days = serializers.IntegerField(allow_null=True)
    people_export = serializers.BooleanField(allow_null=True)
    offline = serializers.BooleanField(allow_null=True)
    offline_days = serializers.IntegerField(allow_null=True)
