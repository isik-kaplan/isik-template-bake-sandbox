from django.conf import settings
from isik.django.apps.features import declarations

from apps.features.declarations import WEBHOOKS


def _shown(declared, switched_off):
    return [name for name, item in declared.items() if item.visible_to_holder and name not in switched_off]


def _switched_off():
    """The features whose switch is off: neither their grant nor a setting they unlock has anything to act on."""
    off = []
    if not settings.WEBHOOKS_ENABLED:
        off.append(WEBHOOKS)
    return off


def visible_features(request, holder):
    return _shown(declarations.features, {str(feature) for feature in _switched_off()})


def visible_settings(request, holder):
    hidden = {name for feature in _switched_off() for name in declarations.settings_unlocked_by(feature)}
    # No feature unlocks it, so its own switch hides it.
    if not settings.PERSONAL_ACCESS_TOKENS_ENABLED:
        hidden.add("token_lifetime_days")
    return _shown(declarations.settings, hidden)
