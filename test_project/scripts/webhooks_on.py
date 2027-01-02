"""pytest plugin, imported before Django builds its settings: the suite runs with webhooks switched on whatever .env
says, since the notice kinds take their channels from the switch once, at import. A test of them off asks for
`webhooks_off`."""

import os


os.environ["TEST_PROJECT__WEBHOOKS__ENABLED"] = "true"
