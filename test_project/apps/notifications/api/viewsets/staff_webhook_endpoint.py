from django.db.models import Case, CharField, OuterRef, Subquery, Value, When
from django.db.models.functions import Cast
from django_filters import ChoiceFilter
from drf_spectacular.utils import extend_schema
from isik.django.apps.notifications.drf import endpoint_kinds_prefetches
from isik.django.drf.viewsets import NoPrecondition
from isik.django.drf.viewsets.registry import ViewSetRegistryExemption
from rest_framework.decorators import action
from rest_framework.exceptions import MethodNotAllowed
from rest_framework.response import Response

from apps.common.api.viewsets import BaseModelViewSet
from apps.notifications.api.permissions.staff_read_superusers_change import StaffReadSuperusersChange
from apps.notifications.api.serializers.staff_webhook_endpoint import STANDINGS, StaffWebhookEndpointSerializer
from apps.notifications.api.webhooks_switch import WhileWebhooksAreOn
from apps.notifications.models import Delivery, Endpoint


class StaffWebhookEndpointViewSet(WhileWebhooksAreOn, BaseModelViewSet):
    """Every webhook endpoint, whoever registered it, for staff: its standing and when it was last
    sent anything. unpark/ sends to a parked one again."""

    model = Endpoint
    endpoint = "staff-webhook-endpoints"
    exempt_from_registry = ViewSetRegistryExemption(
        reason="the endpoints viewset is the endpoints' endpoint; this is staff's view of all of them"
    )
    serializer_class = StaffWebhookEndpointSerializer
    permission_classes = [StaffReadSuperusersChange]
    http_method_names = ["get", "post", "head", "options"]
    filterset_fields = {"owner": ["exact"]}
    declared_filters = {"standing": ChoiceFilter(choices=[(standing, standing) for standing in STANDINGS])}
    search_fields = ["url", "owner__email"]
    ordering_fields = ["url", "last_delivery_at"]
    ordering = ["url"]
    precondition_exempt_actions = {
        "unpark": NoPrecondition(reason="unparking only sends to it again, whatever changed on it since"),
    }

    def get_queryset(self):
        sent = Delivery.objects.filter(webhook__endpoint_id=Cast(OuterRef("pk"), CharField())).order_by("-created_at")
        return (
            super()
            .get_queryset()
            .select_related("owner")
            # Each endpoint's kinds in one query for the page, not one per endpoint.
            .prefetch_related(*endpoint_kinds_prefetches())
            .annotate(
                standing=Case(
                    When(parked_at__isnull=False, then=Value("parked")),
                    When(is_active=True, then=Value("active")),
                    default=Value("paused"),
                ),
                last_delivery_at=Subquery(sent.values("created_at")[:1]),
            )
        )

    @extend_schema(exclude=True)
    def create(self, request, *args, **kwargs):
        """Refused: endpoints are registered on notifications/endpoints."""
        raise MethodNotAllowed(request.method)

    @extend_schema(request=None)
    @action(detail=True, methods=["post"])
    def unpark(self, request, *args, **kwargs):
        """Sends to an endpoint again after it was parked for failing too often, its failures forgotten."""
        endpoint = self.get_object()
        endpoint.unpark()
        # Read again, so its standing is the one it has now.
        return Response(self.get_serializer(self.get_queryset().get(pk=endpoint.pk)).data)
