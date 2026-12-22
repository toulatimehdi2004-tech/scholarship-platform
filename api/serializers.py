from rest_framework import serializers
from django.contrib.auth.models import User
from students.models import Student, StudentProfile, SuccessStory, ExperienceReview
from scholarships.models import University, Scholarship, CampusLandmark, AdmissionAnnouncement, CityLivingCost, ApplicantExperience
from ai_assistant.models import (
    AIConversation, ApplicationTracker, ScholarshipMatch, AISuggestion
)


# ── Auth / User ──────────────────────────────────────────────

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name']


class RegisterSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(required=True)
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'first_name', 'last_name']

    def validate_email(self, value):
        email = (value or '').strip().lower()
        if not email:
            raise serializers.ValidationError("A valid email address is required.")
        if User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return email

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
        )
        Student.objects.create(user=user, country="Morocco", is_email_verified=True, is_premium=True)
        return user


# ── Students ─────────────────────────────────────────────────

class StudentSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = Student
        fields = [
            'id', 'user', 'phone', 'date_of_birth', 'country', 'city',
            'education_level', 'field_of_study', 'gpa',
            'is_premium', 'payment_date', 'payment_id',
            'saved_scholarships',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['is_premium', 'payment_date', 'payment_id']

    def update(self, instance, validated_data):
        user_data = self.context.get('request').data if self.context.get('request') else {}
        user = instance.user
        updated_user = False
        if 'first_name' in user_data:
            user.first_name = user_data['first_name']
            updated_user = True
        if 'last_name' in user_data:
            user.last_name = user_data['last_name']
            updated_user = True
        if 'email' in user_data and user_data['email']:
            user.email = user_data['email']
            updated_user = True
        if updated_user:
            user.save()
        return super().update(instance, validated_data)


class StudentProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = StudentProfile
        fields = [
            'id', 'user', 'username', 'nationality', 'birth_date',
            'current_degree', 'gpa_raw', 'gpa_scale', 'gpa_normalized_100',
            'english_test_type', 'english_score', 'hsk_level',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


# ── Scholarships & Universities ──────────────────────────────

class CampusLandmarkSerializer(serializers.ModelSerializer):
    class Meta:
        model = CampusLandmark
        fields = ['id', 'name', 'description', 'image_url', 'category', 'order']


class AdmissionAnnouncementSerializer(serializers.ModelSerializer):
    class Meta:
        model = AdmissionAnnouncement
        fields = ['id', 'title', 'date', 'url', 'kind', 'order']


class UniversityListSerializer(serializers.ModelSerializer):
    class Meta:
        model = University
        fields = [
            'id', 'name', 'logo', 'description', 'website', 'country', 'city',
            'address', 'founding_year', 'motto', 'latitude', 'longitude', 'tagline',
            'is_verified', 'admissions_email', 'secondary_email', 'official_domain',
        ]


class UniversityDetailSerializer(serializers.ModelSerializer):
    scholarships_count = serializers.SerializerMethodField()
    landmarks = CampusLandmarkSerializer(many=True, read_only=True)
    announcements = AdmissionAnnouncementSerializer(many=True, read_only=True)

    class Meta:
        model = University
        fields = [
            'id', 'name', 'logo', 'description', 'website',
            'country', 'city', 'address', 'founding_year', 'motto',
            'latitude', 'longitude', 'tagline', 'about', 'about_ar', 'wikipedia_url',
            'is_verified', 'created_at', 'scholarships_count',
            'landmarks', 'announcements',
            'admissions_email', 'secondary_email', 'official_domain',
        ]

    def get_scholarships_count(self, obj):
        return obj.scholarships.count()


class ScholarshipListSerializer(serializers.ModelSerializer):
    university_name = serializers.CharField(source='university.name', read_only=True)
    university_website = serializers.CharField(source='university.website', read_only=True)
    university_city = serializers.CharField(source='university.city', read_only=True)
    university_country = serializers.CharField(source='university.country', read_only=True)

    class Meta:
        model = Scholarship
        fields = [
            'id', 'title', 'university', 'university_name', 'university_website',
            'university_city', 'university_country', 'type', 'level',
            'amount', 'currency', 'application_deadline', 'embassy_deadline', 'university_deadline',
            'host_timezone', 'application_link', 'is_active',
            'is_featured', 'created_at', 'duration', 'total_seats', 'seats_filled',
            'target_degree', 'max_age', 'min_gpa_100', 'min_english_score', 'min_hsk_level',
            'eligible_countries', 'excluded_countries',
            'application_fee', 'is_zero_fee', 'is_direct_official_link', 'official_portal_url', 'competition_level',
            'covers_tuition', 'covers_dorm', 'covers_flight', 'covers_insurance',
            'monthly_stipend', 'stipend_currency', 'estimated_visa_medical_docs_cost',
        ]


class ScholarshipDetailSerializer(serializers.ModelSerializer):
    university = UniversityListSerializer(read_only=True)
    days_until_deadline = serializers.SerializerMethodField()
    seats_available = serializers.SerializerMethodField()

    class Meta:
        model = Scholarship
        fields = [
            'id', 'title', 'university', 'description', 'type', 'level',
            'amount', 'currency', 'duration', 'tuition_info',
            'total_seats', 'seats_filled', 'seats_available',
            'application_deadline', 'embassy_deadline', 'university_deadline', 'host_timezone',
            'start_date', 'end_date',
            'eligibility_criteria', 'required_education_level',
            'target_degree', 'max_age', 'min_gpa_100', 'min_english_score', 'min_hsk_level',
            'eligible_countries', 'excluded_countries',
            'minimum_gpa', 'required_fields_of_study',
            'application_fee', 'is_zero_fee', 'is_direct_official_link', 'official_portal_url', 'competition_level',
            'covers_tuition', 'covers_dorm', 'covers_flight', 'covers_insurance',
            'monthly_stipend', 'stipend_currency', 'estimated_visa_medical_docs_cost',
            'application_link', 'required_documents',
            'application_instructions',
            'contact_email', 'contact_phone', 'language',
            'is_active', 'is_featured', 'view_count',
            'created_at', 'updated_at', 'days_until_deadline',
        ]

    def get_days_until_deadline(self, obj):
        return obj.days_until_deadline()

    def get_seats_available(self, obj):
        return obj.seats_left()


class CityLivingCostSerializer(serializers.ModelSerializer):
    total_monthly_oncampus = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    total_monthly_offcampus = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = CityLivingCost
        fields = [
            'id', 'country', 'city_name', 'currency',
            'monthly_dorm_cost', 'monthly_offcampus_rent', 'monthly_food_transport',
            'total_monthly_oncampus', 'total_monthly_offcampus',
            'created_at', 'updated_at',
        ]


# ── AI Assistant ─────────────────────────────────────────────

class ApplicationTrackerSerializer(serializers.ModelSerializer):
    scholarship_title = serializers.CharField(source='scholarship.title', read_only=True)
    university_name = serializers.CharField(source='scholarship.university.name', read_only=True)
    university_id = serializers.IntegerField(source='scholarship.university.id', read_only=True)
    scholarship_level = serializers.CharField(source='scholarship.level', read_only=True)
    scholarship_type = serializers.CharField(source='scholarship.type', read_only=True)
    student_username = serializers.CharField(source='student.username', read_only=True)
    student_email = serializers.CharField(source='student.email', read_only=True)
    student_name = serializers.SerializerMethodField()
    student_country = serializers.SerializerMethodField()
    student_gpa = serializers.SerializerMethodField()
    student_education_level = serializers.SerializerMethodField()
    progress_percentage = serializers.SerializerMethodField()
    next_step = serializers.SerializerMethodField()

    class Meta:
        model = ApplicationTracker
        fields = [
            'id', 'scholarship', 'scholarship_title', 'university_name', 'university_id',
            'scholarship_level', 'scholarship_type', 'current_step',
            'checklist', 'ai_recommendations', 'notes',
            'student_username', 'student_email', 'student_name', 'student_country',
            'student_gpa', 'student_education_level',
            'deadline_reminder_sent', 'last_ai_check',
            'progress_percentage', 'next_step',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['ai_recommendations', 'deadline_reminder_sent',
                            'last_ai_check']

    def get_student_name(self, obj):
        full = f"{obj.student.first_name} {obj.student.last_name}".strip()
        return full or obj.student.username

    def get_student_country(self, obj):
        if hasattr(obj.student, 'student_profile'):
            return obj.student.student_profile.country or 'International'
        return 'International'

    def get_student_gpa(self, obj):
        if hasattr(obj.student, 'student_profile') and obj.student.student_profile.gpa:
            return float(obj.student.student_profile.gpa)
        return None

    def get_student_education_level(self, obj):
        if hasattr(obj.student, 'student_profile'):
            return obj.student.student_profile.education_level or 'Undergraduate'
        return 'Undergraduate'

    def get_progress_percentage(self, obj):
        return obj.get_progress_percentage()

    def get_next_step(self, obj):
        return obj.get_next_step()


class ServiceOrderSerializer(serializers.ModelSerializer):
    service_name = serializers.CharField(source='service.name', read_only=True)
    provider_name = serializers.CharField(source='provider.business_name', read_only=True)
    student_username = serializers.CharField(source='student.user.username', read_only=True)
    student_name = serializers.SerializerMethodField()
    student_country = serializers.SerializerMethodField()
    documents = serializers.SerializerMethodField()

    class Meta:
        from providers.models import ServiceOrder
        model = ServiceOrder
        fields = '__all__'

    def get_student_name(self, obj):
        full = f"{obj.student.user.first_name} {obj.student.user.last_name}".strip()
        return full or obj.student.user.username

    def get_student_country(self, obj):
        return obj.student.country or 'Morocco'

    def get_documents(self, obj):
        docs = []
        for d in obj.documents.all():
            url = None
            if d.file:
                request = self.context.get('request')
                url = request.build_absolute_uri(d.file.url) if request else d.file.url
            docs.append({
                'id': d.id,
                'title': d.title,
                'file_name': d.file_name,
                'file_url': url,
                'file_size': d.file_size,
                'status': d.status,
            })
        return docs


class ScholarshipMatchSerializer(serializers.ModelSerializer):
    scholarship_title = serializers.CharField(source='scholarship.title', read_only=True)
    university_name = serializers.CharField(source='scholarship.university.name', read_only=True)

    class Meta:
        model = ScholarshipMatch
        fields = [
            'id', 'scholarship', 'scholarship_title', 'university_name',
            'match_score', 'match_reasons', 'generated_at',
        ]


class AISuggestionSerializer(serializers.ModelSerializer):
    scholarship_title = serializers.CharField(
        source='related_scholarship.title', read_only=True, default=None
    )

    class Meta:
        model = AISuggestion
        fields = [
            'id', 'suggestion_type', 'title', 'message',
            'related_scholarship', 'scholarship_title',
            'is_read', 'is_dismissed', 'action_url', 'created_at',
        ]
        read_only_fields = ['is_read', 'is_dismissed']


class AIConversationSerializer(serializers.ModelSerializer):
    class Meta:
        model = AIConversation
        fields = ['id', 'session_id', 'role', 'message', 'intent',
                  'metadata', 'created_at']
        read_only_fields = ['role', 'intent', 'metadata']


class AIChatRequestSerializer(serializers.Serializer):
    message = serializers.CharField(max_length=2000)
    session_id = serializers.CharField(max_length=64, required=False, allow_blank=True, allow_null=True)
    use_ai = serializers.BooleanField(default=True)
    language = serializers.CharField(max_length=8, required=False, allow_blank=True, default='')


# ── Documents ────────────────────────────────────────────────

from documents.models import Document, DocumentScan, StudentDocument, DocumentExpiryAlert, CountryPairChecklist, StudentChecklistProgress

class DocumentScanSerializer(serializers.ModelSerializer):
    class Meta:
        model = DocumentScan
        fields = ['id', 'full_text', 'name', 'date_of_birth', 'document_number',
                  'issued_date', 'expiry_date', 'nationality', 'address',
                  'extracted_entities', 'confidence_score', 'processed_at']
        read_only_fields = fields


class StudentDocumentSerializer(serializers.ModelSerializer):
    doc_type_display = serializers.CharField(source='get_doc_type_display', read_only=True)
    is_expired = serializers.SerializerMethodField()
    days_until_expiry = serializers.SerializerMethodField()
    is_expiring_soon = serializers.SerializerMethodField()
    expiry_status = serializers.SerializerMethodField()
    username = serializers.CharField(source='user.username', read_only=True)
    file_url = serializers.SerializerMethodField()
    tracked_conflicts = serializers.SerializerMethodField()

    class Meta:
        model = StudentDocument
        fields = [
            'id', 'user', 'username', 'title', 'doc_type', 'doc_type_display',
            'issue_date', 'expiry_date', 'notes', 'file', 'file_url',
            'file_name', 'file_size', 'is_verified', 'is_expired',
            'days_until_expiry', 'is_expiring_soon', 'expiry_status',
            'tracked_conflicts', 'created_at', 'updated_at',
        ]
        read_only_fields = ['user', 'is_verified', 'created_at', 'updated_at', 'file_name', 'file_size']

    def to_internal_value(self, data):
        ret_data = data.copy() if hasattr(data, 'copy') else dict(data)
        if 'document_type' in ret_data and 'doc_type' not in ret_data:
            dt = str(ret_data.get('document_type', '')).upper()
            mapping = {
                'PASSPORT': 'PASSPORT',
                'POLICE_CLEARANCE': 'POLICE_CLEARANCE',
                'MEDICAL_EXAM': 'MEDICAL_EXAM',
                'LANGUAGE_CERT': 'LANGUAGE_CERT',
                'DIPLOMA': 'DIPLOMA',
                'TRANSCRIPT': 'TRANSCRIPT',
                'RECOMMENDATION': 'RECOMMENDATION_LETTER',
                'MOTIVATION': 'STUDY_PLAN',
                'ID_CARD': 'OTHER',
                'CV': 'OTHER',
                'TRANSLATION': 'OTHER',
                'APOSTILLE': 'OTHER',
            }
            ret_data['doc_type'] = mapping.get(dt, 'OTHER')
        return super().to_internal_value(ret_data)

    def get_is_expired(self, obj):
        return obj.is_expired()

    def get_days_until_expiry(self, obj):
        return obj.days_until_expiry()

    def get_is_expiring_soon(self, obj):
        return obj.is_expiring_soon(days=30)

    def get_expiry_status(self, obj):
        if not obj.expiry_date:
            return 'NO_EXPIRY'
        if obj.is_expired():
            return 'EXPIRED'
        if obj.is_expiring_soon(days=30):
            return 'EXPIRING_SOON'
        return 'VALID'

    def get_file_url(self, obj):
        if obj.file:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.file.url)
            return obj.file.url
        return None

    def get_tracked_conflicts(self, obj):
        if not obj.expiry_date:
            return []
        try:
            from students.models import ApplicationTracker
            from documents.timezone_utils import DeadlineTimezoneUtil
            active_apps = ApplicationTracker.objects.filter(
                student__user=obj.user,
                status__in=['wishlist', 'preparing_docs', 'submitted', 'interview']
            ).select_related('scholarship')
            conflicts = []
            for app in active_apps:
                sch = app.scholarship
                deadlines = []
                if sch.embassy_deadline:
                    deadlines.append(('Embassy Deadline', sch.embassy_deadline))
                if sch.university_deadline:
                    deadlines.append(('University Deadline', sch.university_deadline))
                if not deadlines and sch.application_deadline:
                    deadlines.append(('Application Deadline', sch.application_deadline))
                for label, dead in deadlines:
                    eval_res = DeadlineTimezoneUtil.evaluate_doc_against_deadline(obj.expiry_date, dead)
                    if eval_res.get('has_conflict') and eval_res.get('severity') == 'critical':
                        tz_conv = DeadlineTimezoneUtil.convert_deadline(
                            dead,
                            host_timezone_name=sch.host_timezone or 'Asia/Shanghai',
                            user_timezone_name='Africa/Casablanca'
                        )
                        conflicts.append({
                            'scholarship_id': sch.id,
                            'scholarship_title': sch.title,
                            'deadline_label': label,
                            'days_difference': eval_res.get('days_difference'),
                            'host_deadline': tz_conv.get('host', {}).get('formatted'),
                            'user_deadline': tz_conv.get('user', {}).get('formatted'),
                        })
            return conflicts
        except Exception:
            return []


class DocumentExpiryAlertSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    doc_title = serializers.CharField(source='document.get_title', read_only=True)
    scholarship_title = serializers.CharField(source='scholarship.title', read_only=True)

    class Meta:
        model = DocumentExpiryAlert
        fields = [
            'id', 'user', 'username', 'document', 'doc_title',
            'scholarship', 'scholarship_title', 'alert_type', 'severity',
            'title', 'title_fr', 'title_ar', 'message', 'message_fr', 'message_ar',
            'expiry_date', 'deadline_utc', 'host_deadline_str', 'user_deadline_str',
            'days_until_expiry', 'days_difference', 'is_resolved', 'is_read',
            'created_at', 'updated_at',
        ]
        read_only_fields = fields


class CountryPairChecklistSerializer(serializers.ModelSerializer):
    class Meta:
        model = CountryPairChecklist
        fields = [
            'id', 'origin_country', 'destination_country', 'step_order',
            'title', 'description', 'where_to_legalize', 'template_download_url',
            'is_mandatory', 'created_at', 'updated_at'
        ]


class StudentChecklistProgressSerializer(serializers.ModelSerializer):
    step_order = serializers.IntegerField(source='checklist_step.step_order', read_only=True)
    step_title = serializers.CharField(source='checklist_step.title', read_only=True)
    step_description = serializers.CharField(source='checklist_step.description', read_only=True)
    where_to_legalize = serializers.CharField(source='checklist_step.where_to_legalize', read_only=True)
    template_download_url = serializers.CharField(source='checklist_step.template_download_url', read_only=True)
    is_mandatory = serializers.BooleanField(source='checklist_step.is_mandatory', read_only=True)
    scholarship_title = serializers.CharField(source='scholarship.title', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = StudentChecklistProgress
        fields = [
            'id', 'user', 'username', 'scholarship', 'scholarship_title', 'checklist_step',
            'step_order', 'step_title', 'step_description', 'where_to_legalize',
            'template_download_url', 'is_mandatory',
            'is_completed', 'completed_at', 'notes',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['user', 'completed_at', 'created_at', 'updated_at']



class DocumentSerializer(serializers.ModelSerializer):
    scan_result = DocumentScanSerializer(read_only=True)
    file_url = serializers.SerializerMethodField()
    title = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = Document
        fields = ['id', 'title', 'document_type', 'file', 'file_url', 'file_name',
                  'file_size', 'extracted_text', 'status', 'is_verified',
                  'created_at', 'updated_at', 'scan_result']
        read_only_fields = ['file_name', 'file_size', 'extracted_text',
                            'status', 'is_verified', 'created_at', 'updated_at']

    def get_file_url(self, obj):
        if obj.file:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.file.url)
            return obj.file.url
        return None


class SuccessStorySerializer(serializers.ModelSerializer):
    class Meta:
        model = SuccessStory
        fields = [
            'id', 'name', 'country', 'city', 'university_name',
            'degree_level', 'field_of_study', 'scholarship_type',
            'year_awarded', 'golden_tip', 'story', 'rating',
            'avatar_initials', 'is_verified', 'created_at',
        ]
        read_only_fields = ['id', 'created_at', 'is_verified']


class ExperienceReviewSerializer(serializers.ModelSerializer):
    username = serializers.SerializerMethodField()

    class Meta:
        model = ExperienceReview
        fields = ['id', 'user', 'username', 'name', 'rating', 'comment', 'category', 'created_at']
        read_only_fields = ['id', 'created_at']

    def get_username(self, obj):
        if obj.user:
            return obj.user.get_full_name() or obj.user.username
        return obj.name or 'ScholarChina Scholar'


class ApplicantExperienceSerializer(serializers.ModelSerializer):
    scholarship_title = serializers.CharField(source='scholarship.title', read_only=True)
    university_name = serializers.CharField(source='scholarship.university.name', read_only=True)
    university_city = serializers.CharField(source='scholarship.university.city', read_only=True)
    author_display = serializers.SerializerMethodField()
    outcome_display = serializers.CharField(source='get_outcome_display', read_only=True)
    moderation_status_display = serializers.CharField(source='get_moderation_status_display', read_only=True)

    class Meta:
        model = ApplicantExperience
        fields = [
            'id', 'scholarship', 'scholarship_title', 'university_name', 'university_city',
            'user', 'author_display', 'application_year', 'applicant_country',
            'major', 'gpa_display', 'gpa_normalized_100', 'language_level',
            'outcome', 'outcome_display', 'interview_questions', 'advice_tip',
            'is_anonymous', 'moderation_status', 'moderation_status_display',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['moderation_status', 'created_at', 'updated_at']

    def get_author_display(self, obj):
        if obj.is_anonymous:
            return f"Anonymous ({obj.applicant_country})"
        if obj.user:
            return obj.user.first_name or obj.user.username
        return f"Applicant ({obj.applicant_country})"
