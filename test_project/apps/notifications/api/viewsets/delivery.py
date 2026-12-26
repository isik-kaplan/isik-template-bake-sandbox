from isik.django.apps.notifications import drf

from apps.notifications.api.webhooks_switch import WhileWebhooksAreOn


class DeliveryViewSet(WhileWebhooksAreOn, drf.DeliveryViewSet):
    """What the signed-in person's webhook endpoints were sent, each with its attempts. retry/ sends an abandoned one
    again."""

    endpoint = "deliveries"
    owner_field = "owner"
