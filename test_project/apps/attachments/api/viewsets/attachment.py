from django.contrib.contenttypes.models import ContentType
from django.core.exceptions import ValidationError
from django.db.models import CharField
from django.db.models.functions import Cast
from django.utils.translation import gettext as _
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import OpenApiParameter, extend_schema, extend_schema_view
from isik.django.apps.attachments import drf
from isik.django.apps.documents.choices import Status
from isik.django.drf.viewsets import HistoryMixin
from rest_framework.decorators import action
from rest_framework.exceptions import NotFound

from apps.attachments.api.attachments_switch import WhileAttachmentsAreOn
from apps.attachments.api.permissions.may_manage_attachments import MayManageAttachments
from apps.attachments.images import image_type
from apps.attachments.models.attachment import Attachment
from apps.attachments.models.attachment_use import AttachmentUse
from apps.common.files import serve_file
from apps.documents.models.document_text import DocumentText


# isik's own filters, named for the schema so the admin's filter controls are typed against them.
FILTERS = [
    OpenApiParameter("library", str, description="Only the files a library holds, by its key."),
    OpenApiParameter("content_type", str, description="Only this type, or a family of them: image/*."),
    OpenApiParameter("unused", bool, description="Only the files nothing shows, or only those something does."),
]


@extend_schema_view(list=extend_schema(parameters=FILTERS))
class AttachmentViewSet(WhileAttachmentsAreOn, HistoryMixin, drf.AttachmentViewSet):
    """
    The images documents show, in isik's libraries: holders of the attachments permission upload, rename and move
    them, staff read the list. file/ serves the image - anyone's once a published text shows it, else staff's alone.
    """

    endpoint = "attachments"
    search_fields = ["name"]

    def get_permissions(self):
        # Reading the image itself is decided per attachment, by what shows it.
        return [] if self.action == "file" else [MayManageAttachments()]

    def create(self, request, *args, **kwargs):
        upload = request.FILES.get("file")
        if upload is not None:
            # What the bytes are decides, not what the upload claims: the libraries' rules then judge that.
            upload.content_type = image_type(upload)
            if upload.content_type is None:
                # Answered as isik answers a library's own refusal, so a client reads one shape.
                drf._refused(
                    ValidationError(_("Only a PNG, JPEG, GIF or WebP image can go in a document."), code="content_type")
                )
        return super().create(request, *args, **kwargs)

    @extend_schema(responses={(200, "*/*"): OpenApiTypes.BINARY})
    @action(detail=True, methods=["get"])
    def file(self, request, pk=None):
        attachment = Attachment.objects.filter(pk=pk).first()
        if attachment is None or not (self._published(attachment) or self._may_read_drafts(request)):
            raise NotFound()
        return serve_file(attachment.path)

    def _published(self, attachment):
        # A use names its holder by its key as text.
        published = (
            DocumentText.objects.filter(version__status=Status.PUBLISHED)
            .annotate(holder=Cast("pk", output_field=CharField()))
            .values("holder")
        )
        return AttachmentUse.objects.filter(
            attachment=attachment,
            holder_type=ContentType.objects.get_for_model(DocumentText),
            holder_id__in=published,
        ).exists()

    def _may_read_drafts(self, request):
        return MayManageAttachments().has_permission(request, self)
