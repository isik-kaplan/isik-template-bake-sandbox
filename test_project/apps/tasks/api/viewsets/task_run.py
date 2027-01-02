from isik.django.apps.tasks import drf

from apps.tasks.api.filters import TaskRunFilters
from apps.tasks.starters import came_from, really
from apps.users.impersonation import impersonator_pk


class TaskRunViewSet(drf.TaskRunViewSet):
    """Each run: who started it and how, with what, and what came of it. Everybody sees their own, and holders of
    `tasks:view:task_run` all of them. Creating one starts its task, as far as that task's own permission allows."""

    endpoint = "task-runs"
    filterset_class = TaskRunFilters
    search_fields = ["task_name", "person_name", "error"]

    @property
    def via(self):
        return came_from(self.request)

    def impersonator(self, request):
        return really(impersonator_pk(request))
