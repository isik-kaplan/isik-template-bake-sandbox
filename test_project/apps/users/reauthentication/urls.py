from allauth.headless.constants import Client
from django.urls import path

from apps.users.reauthentication.routing import gated_headless_urlpatterns
from apps.users.reauthentication.views.ask_to_prove_with_provider_token import AskToProveWithProviderTokenView
from apps.users.reauthentication.views.prove_with_provider import ProveWithProviderView
from apps.users.reauthentication.views.prove_with_provider_token import ProveWithProviderTokenView


urlpatterns = [
    *gated_headless_urlpatterns(),
    path("browser/auth/provider/reauthenticate", ProveWithProviderView.as_view(), name="prove_with_provider"),
    path(
        "app/auth/provider/reauthenticate/nonce",
        AskToProveWithProviderTokenView.as_api_view(client=Client.APP),
        name="ask_to_prove_with_provider_token",
    ),
    path(
        "app/auth/provider/reauthenticate/token",
        ProveWithProviderTokenView.as_api_view(client=Client.APP),
        name="prove_with_provider_token",
    ),
]
