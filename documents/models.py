from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
from students.models import Student
from providers.models import ServiceOrder

class Document(models.Model):
    """Student document model for uploads and scans"""
    
    DOCUMENT_TYPES = [
        ('passport', 'Passport'),
        ('id_card', 'ID Card'),
        ('transcript', 'Academic Transcript'),
        ('diploma', 'Diploma/Certificate'),
        ('recommendation', 'Recommendation Letter'),
        ('motivation', 'Motivation Letter'),
        ('cv', 'CV/Resume'),
        ('translation', 'Translation Document'),
        ('apostille', 'Apostille Document'),
        ('legalization', 'Legalization Document'),
        ('other', 'Other'),
    ]
    
    STATUS_CHOICES = [
        ('uploaded', 'Uploaded'),
        ('processing', 'Processing'),
        ('completed', 'Processed'),
        ('error', 'Error'),
    ]
    
    # Relationships
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='documents')
    order = models.ForeignKey(ServiceOrder, on_delete=models.SET_NULL, null=True, blank=True, related_name='documents')
    
    # Document info
    title = models.CharField(max_length=200)
    document_type = models.CharField(max_length=20, choices=DOCUMENT_TYPES, default='other')
    file = models.FileField(upload_to='student_documents/')
    file_name = models.CharField(max_length=200, blank=True, null=True)
    file_size = models.PositiveIntegerField(blank=True, null=True, help_text="File size in bytes")
    
    # OCR extracted text
    extracted_text = models.TextField(blank=True, null=True)
    extracted_data = models.JSONField(default=dict, blank=True, help_text="Structured data from OCR")
    
    # Status
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='uploaded')
    is_verified = models.BooleanField(default=False)
    verified_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='verified_documents')
    verified_at = models.DateTimeField(blank=True, null=True)
    
    # Timestamps
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.title} - {self.student.user.username}"
    
    def get_file_extension(self):
        """Get the file extension"""
        if self.file:
            return self.file.name.split('.')[-1].lower()
        return None
    
    def is_image(self):
        """Check if the file is an image"""
        ext = self.get_file_extension()
        return ext in ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp']
    
    def is_pdf(self):
        """Check if the file is a PDF"""
        ext = self.get_file_extension()
        return ext == 'pdf'

class DocumentScan(models.Model):
    """Stores scanned document results from OCR"""
    
    document = models.OneToOneField(Document, on_delete=models.CASCADE, related_name='scan_result')
    
    # OCR results
    full_text = models.TextField(blank=True, null=True)
    
    # Extracted fields
    name = models.CharField(max_length=200, blank=True, null=True)
    date_of_birth = models.DateField(blank=True, null=True)
    document_number = models.CharField(max_length=100, blank=True, null=True)
    issued_date = models.DateField(blank=True, null=True)
    expiry_date = models.DateField(blank=True, null=True)
    nationality = models.CharField(max_length=100, blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    
    # Additional extracted data
    extracted_entities = models.JSONField(default=dict, blank=True)
    confidence_score = models.DecimalField(max_digits=5, decimal_places=2, blank=True, null=True)
    
    # Processing info
    processed_at = models.DateTimeField(auto_now_add=True)
    processing_time = models.DurationField(blank=True, null=True)
    
    def __str__(self):
        return f"Scan for {self.document.title}"


class StudentDocument(models.Model):
    """
    Standardized Student Documents table storing official admission & visa documents:
    PASSPORT, POLICE_CLEARANCE, MEDICAL_EXAM, LANGUAGE_CERT, etc.,
    tracking issuing date, expiration date, and apostille/verification notes.
    """
    DOC_TYPE_CHOICES = [
        ('PASSPORT', 'Passport (Regular International)'),
        ('POLICE_CLEARANCE', 'Police Clearance / Non-Criminal Record'),
        ('MEDICAL_EXAM', 'Foreigner Physical Examination Record'),
        ('LANGUAGE_CERT', 'Language Certificate (IELTS, TOEFL, Duolingo, HSK)'),
        ('DIPLOMA', 'Highest Completed Degree Diploma (Apostilled/Notarized)'),
        ('TRANSCRIPT', 'Official Academic Transcripts'),
        ('STUDY_PLAN', 'Study Plan / Research Proposal (800+ words)'),
        ('RECOMMENDATION_LETTER', 'Academic Recommendation Letters (Professors)'),
        ('OTHER', 'Other Supporting Document'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='academic_documents')
    title = models.CharField(max_length=200, blank=True, null=True, help_text="Descriptive title or custom name")
    doc_type = models.CharField(max_length=50, choices=DOC_TYPE_CHOICES, default='PASSPORT')
    issue_date = models.DateField(null=True, blank=True, help_text="Date the document was officially issued")
    expiry_date = models.DateField(null=True, blank=True, help_text="Expiration date for validity compliance")
    notes = models.TextField(blank=True, null=True, help_text="Issuing authority, apostille tracking, or remarks")
    file = models.FileField(upload_to='student_documents/', null=True, blank=True)
    file_name = models.CharField(max_length=200, blank=True, null=True)
    file_size = models.PositiveIntegerField(blank=True, null=True, help_text="File size in bytes")
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'student_documents'
        ordering = ['user', 'doc_type']
        verbose_name = 'Student Document'
        verbose_name_plural = 'Student Documents'

    def __str__(self):
        return f"{self.user.username} - {self.get_title()}"

    def get_title(self):
        return self.title or self.get_doc_type_display()

    def is_expired(self):
        """Check if document validity has expired."""
        if not self.expiry_date:
            return False
        return timezone.now().date() > self.expiry_date

    def days_until_expiry(self):
        """Returns days until document expiration."""
        if not self.expiry_date:
            return None
        delta = self.expiry_date - timezone.now().date()
        return delta.days

    def is_expiring_soon(self, days=30):
        """Check if document expires within specified days."""
        if not self.expiry_date:
            return False
        remaining = self.days_until_expiry()
        return remaining is not None and 0 <= remaining <= days


class DocumentExpiryAlert(models.Model):
    """
    Alerts generated by the daily @scheduled document validity checker:
    Tracks 30-day expiration warnings and conflicts where a document
    (e.g., 6-month Police Check or Medical Exam) expires BEFORE a student's
    tracked scholarship deadline.
    """
    ALERT_TYPES = [
        ('EXPIRING_SOON_30D', 'Expiring within 30 days'),
        ('EXPIRES_BEFORE_DEADLINE', 'Expires before tracked scholarship deadline'),
        ('EXPIRED', 'Document has expired'),
    ]

    SEVERITY_CHOICES = [
        ('critical', 'Critical (Urgent renewal required)'),
        ('warning', 'Warning (Expiring soon)'),
        ('info', 'Information'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='document_expiry_alerts')
    document = models.ForeignKey(StudentDocument, on_delete=models.CASCADE, related_name='alerts')
    scholarship = models.ForeignKey('scholarships.Scholarship', on_delete=models.SET_NULL, null=True, blank=True, related_name='document_alerts')
    alert_type = models.CharField(max_length=40, choices=ALERT_TYPES, default='EXPIRING_SOON_30D')
    severity = models.CharField(max_length=20, choices=SEVERITY_CHOICES, default='warning')

    title = models.CharField(max_length=255)
    title_fr = models.CharField(max_length=255, blank=True, default='')
    title_ar = models.CharField(max_length=255, blank=True, default='')

    message = models.TextField()
    message_fr = models.TextField(blank=True, default='')
    message_ar = models.TextField(blank=True, default='')

    # Contextual data
    expiry_date = models.DateField(null=True, blank=True)
    deadline_utc = models.DateTimeField(null=True, blank=True)
    host_deadline_str = models.CharField(max_length=120, blank=True, default='')
    user_deadline_str = models.CharField(max_length=120, blank=True, default='')
    days_until_expiry = models.IntegerField(null=True, blank=True)
    days_difference = models.IntegerField(null=True, blank=True, help_text="Negative if doc expires X days before deadline")

    is_resolved = models.BooleanField(default=False)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'document_expiry_alerts'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'is_resolved']),
            models.Index(fields=['alert_type']),
        ]

    def __str__(self):
        return f"[{self.severity.upper()}] {self.user.username} - {self.title}"


class CountryPairChecklist(models.Model):
    """
    Document Preparation & Legalization Checklist for Country Pairs:
    e.g., Morocco -> China, Algeria -> China, or ALL -> China.
    Details sequential step order, document requirements, exact government/Apostille
    offices where to legalize, and official blank form download URLs.
    """
    origin_country = models.CharField(
        max_length=100, default='Morocco',
        help_text="Origin/home country of the student (e.g. Morocco, Algeria, or ALL)"
    )
    destination_country = models.CharField(
        max_length=100, default='China',
        help_text="Destination country for study (e.g. China)"
    )
    step_order = models.PositiveIntegerField(
        default=1,
        help_text="Sequential step order in the preparation roadmap"
    )
    title = models.CharField(
        max_length=255,
        help_text="Title of the document or step e.g. Casier Judiciaire (Fiche Anthropométrique)"
    )
    description = models.TextField(
        blank=True, null=True,
        help_text="Detailed instructions, required stamps, translation rules, validity duration"
    )
    where_to_legalize = models.TextField(
        blank=True, null=True,
        help_text="Exact government authorities, courts, MoFA, Apostille or Embassy where to legalize"
    )
    template_download_url = models.URLField(
        max_length=500, blank=True, null=True,
        help_text="Direct link to official blank form template (e.g., China Foreigner Physical Exam form)"
    )
    is_mandatory = models.BooleanField(
        default=True,
        help_text="Whether this checklist step is strictly required for visa/CSC admission"
    )
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'country_pair_checklists'
        ordering = ['origin_country', 'destination_country', 'step_order']
        indexes = [
            models.Index(fields=['origin_country', 'destination_country', 'step_order']),
            models.Index(fields=['destination_country']),
        ]
        verbose_name = 'Country Pair Checklist Step'
        verbose_name_plural = 'Country Pair Checklist Steps'

    def __str__(self):
        return f"[{self.origin_country} -> {self.destination_country}] Step {self.step_order}: {self.title}"


class StudentChecklistProgress(models.Model):
    """
    Per-student progress tracking across country-pair checklist steps:
    Tracks completion status, completion timestamp, and notes per scholarship.
    """
    user = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name='checklist_progress_records',
        help_text="Student user tracking their checklist progress"
    )
    scholarship = models.ForeignKey(
        'scholarships.Scholarship', on_delete=models.CASCADE, null=True, blank=True,
        related_name='checklist_progress_records',
        help_text="Tracked scholarship application context"
    )
    checklist_step = models.ForeignKey(
        CountryPairChecklist, on_delete=models.CASCADE, related_name='student_progress_records',
        help_text="Target checklist step being tracked"
    )
    is_completed = models.BooleanField(
        default=False,
        help_text="Whether student marked this legalization/document step as completed"
    )
    completed_at = models.DateTimeField(
        null=True, blank=True,
        help_text="Timestamp when step was completed"
    )
    notes = models.TextField(
        blank=True, null=True,
        help_text="Student personal notes, appointment date, or document reference number"
    )
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'student_checklist_progress'
        ordering = ['checklist_step__step_order', '-created_at']
        constraints = [
            models.UniqueConstraint(
                fields=['user', 'scholarship', 'checklist_step'],
                name='unique_user_scholarship_step_progress'
            )
        ]
        indexes = [
            models.Index(fields=['user', 'scholarship', 'is_completed']),
            models.Index(fields=['user', 'is_completed']),
        ]
        verbose_name = 'Student Checklist Progress'
        verbose_name_plural = 'Student Checklist Progress Records'

    def __str__(self):
        status = "COMPLETED" if self.is_completed else "PENDING"
        sch_title = self.scholarship.title if self.scholarship else "General"
        return f"{self.user.username} - {self.checklist_step.title} [{status}] ({sch_title})"

