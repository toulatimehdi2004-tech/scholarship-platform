"""
Document Expiry & Compliance Services
Handles:
1. Daily @scheduled check for expiring documents (<= 30 days) and documents
   expiring BEFORE tracked scholarship deadlines.
2. Alert generation and persistence in DocumentExpiryAlert.
3. Integration with DeadlineTimezoneUtil for multi-timezone deadline comparisons.
"""
from datetime import datetime, timezone, date
import logging
from typing import Dict, Any, List, Optional, Tuple
from django.contrib.auth.models import User
from django.utils import timezone as dj_timezone

from documents.models import StudentDocument, DocumentExpiryAlert, CountryPairChecklist, StudentChecklistProgress
from documents.timezone_utils import DeadlineTimezoneUtil
from students.models import ApplicationTracker

logger = logging.getLogger(__name__)


class DocumentExpiryCheckService:
    """
    Core service that performs validity compliance audits across all student documents
    against 30-day thresholds and tracked scholarship deadlines.
    """

    @classmethod
    def run_daily_expiry_check(cls, target_user: Optional[User] = None) -> Dict[str, Any]:
        """
        Runs the daily document audit.
        Checks:
        1. Documents expiring within 30 days (or already expired).
        2. Documents expiring BEFORE any tracked scholarship deadline.
        """
        now_date = dj_timezone.now().date()
        doc_qs = StudentDocument.objects.filter(expiry_date__isnull=False).select_related('user')
        if target_user:
            doc_qs = doc_qs.filter(user=target_user)

        total_checked = 0
        alerts_created = 0
        alerts_updated = 0
        warnings_found: List[Dict[str, Any]] = []

        # Cache tracked applications grouped by user
        # Only check active / relevant statuses (wishlist, preparing_docs, submitted, interview)
        active_statuses = ['wishlist', 'preparing_docs', 'submitted', 'interview']
        tracker_qs = ApplicationTracker.objects.filter(
            status__in=active_statuses
        ).select_related('student__user', 'scholarship')

        tracker_by_user_id: Dict[int, List[ApplicationTracker]] = {}
        for app in tracker_qs:
            uid = app.student.user_id
            tracker_by_user_id.setdefault(uid, []).append(app)

        for doc in doc_qs:
            total_checked += 1
            user = doc.user
            expiry = doc.expiry_date
            days_until = (expiry - now_date).days
            doc_title = doc.get_title()
            doc_type = doc.doc_type

            # ── Check 1: 30-Day Expiration / Already Expired ──
            if days_until <= 30:
                is_expired = days_until < 0
                alert_type = 'EXPIRED' if is_expired else 'EXPIRING_SOON_30D'
                severity = 'critical' if (is_expired or days_until <= 7) else 'warning'

                if is_expired:
                    title = f"Document Expired: {doc_title}"
                    title_fr = f"Document Expiré : {doc_title}"
                    title_ar = f"وثيقة منتهية الصلاحية: {doc_title}"
                    msg = f"Your {doc_title} expired on {expiry} ({abs(days_until)} days ago). Chinese universities and CSC will reject expired documents. Please upload an updated certificate immediately."
                    msg_fr = f"Votre document {doc_title} a expiré le {expiry} (il y a {abs(days_until)} jours). Les universités chinoises et le CSC refusent les documents périmés. Veuillez téléverser un document à jour immédiatement."
                    msg_ar = f"انتهت صلاحية وثيقتك {doc_title} بتاريخ {expiry} (منذ {abs(days_until)} يوم). ترفض الجامعات الصينية والمنح الوثائق منتهية الصلاحية. يرجى تجديدها وتحميل النسخة الجديدة فوراً."
                else:
                    title = f"Expiring Soon: {doc_title} ({days_until} days remaining)"
                    title_fr = f"Expiration Proche : {doc_title} ({days_until} jours restants)"
                    title_ar = f"اقتراب انتهاء الصلاحية: {doc_title} (متبقي {days_until} يوم)"
                    msg = f"Your {doc_title} is expiring on {expiry} ({days_until} days left). If this is a 6-month Police Clearance or Foreigner Physical Exam, ensure your renewal is underway before submitting applications."
                    msg_fr = f"Votre {doc_title} arrive à expiration le {expiry} ({days_until} jours restants). Pour le Casier Judiciaire ou la Visite Médicale (validité 6 mois), préparez le renouvellement avant le dépôt."
                    msg_ar = f"تنتهي صلاحية {doc_title} بتاريخ {expiry} (متبقي {days_until} يوم). بالنسبة للفحص الطبي وحسن السيرة (صلاحية 6 أشهر)، يرجى البدء في تجديدها فوراً."

                alert, created = DocumentExpiryAlert.objects.update_or_create(
                    user=user,
                    document=doc,
                    alert_type=alert_type,
                    scholarship=None,
                    defaults={
                        'severity': severity,
                        'title': title,
                        'title_fr': title_fr,
                        'title_ar': title_ar,
                        'message': msg,
                        'message_fr': msg_fr,
                        'message_ar': msg_ar,
                        'expiry_date': expiry,
                        'days_until_expiry': days_until,
                        'is_resolved': False,
                    }
                )
                if created:
                    alerts_created += 1
                else:
                    alerts_updated += 1

                warnings_found.append({
                    'type': alert_type,
                    'severity': severity,
                    'doc_id': doc.id,
                    'doc_title': doc_title,
                    'expiry_date': str(expiry),
                    'days_until_expiry': days_until,
                    'user_id': user.id,
                    'username': user.username,
                    'message': msg,
                })

            # ── Check 2: Expiration BEFORE Tracked Scholarship Deadline ──
            user_apps = tracker_by_user_id.get(user.id, [])
            for app in user_apps:
                sch = app.scholarship
                # Gather deadlines to check (prioritize embassy_deadline, university_deadline, then application_deadline)
                deadlines_to_check = []
                if sch.embassy_deadline:
                    deadlines_to_check.append(('Embassy Deadline', sch.embassy_deadline))
                if sch.university_deadline:
                    deadlines_to_check.append(('University Portal Deadline', sch.university_deadline))
                if not deadlines_to_check and sch.application_deadline:
                    deadlines_to_check.append(('Application Deadline', sch.application_deadline))

                for label, deadline_dt in deadlines_to_check:
                    tz_info = DeadlineTimezoneUtil.convert_deadline(
                        deadline_dt,
                        host_timezone_name=sch.host_timezone or 'Asia/Shanghai',
                        user_timezone_name='Africa/Casablanca'
                    )
                    eval_result = DeadlineTimezoneUtil.evaluate_doc_against_deadline(expiry, deadline_dt)

                    if eval_result.get('has_conflict') and eval_result.get('severity') == 'critical':
                        diff = eval_result['days_difference']
                        host_str = tz_info.get('host', {}).get('formatted', '')
                        user_str = tz_info.get('user', {}).get('formatted', '')

                        title = f"Deadline Conflict: {doc_title} expires BEFORE {sch.title}"
                        title_fr = f"Conflit de Date : {doc_title} expire AVANT {sch.title}"
                        title_ar = f"تعارض في الموعد: تنتهي صلاحية {doc_title} قبل موعد منحة {sch.title}"

                        msg = (
                            f"CRITICAL WARNING: Your document '{doc_title}' expires on {expiry}, which is {abs(diff)} day(s) "
                            f"BEFORE the {label} for '{sch.title}' ({host_str}). Chinese admissions & visa authorities "
                            f"require all official documents (especially Police Clearance and Medical Exam) to remain strictly valid "
                            f"at the time of evaluation. Renew this document immediately!"
                        )
                        msg_fr = (
                            f"AVERTISSEMENT CRITIQUE : Votre document '{doc_title}' expire le {expiry}, soit {abs(diff)} jour(s) "
                            f"AVANT la date limite ({label}) de '{sch.title}' ({host_str}). Les autorités consulaires et universitaires "
                            f"exigent des documents en cours de validité (en particulier Casier Judiciaire et Examen Médical). Renouvelez ce document sans attendre !"
                        )
                        msg_ar = (
                            f"تحذير هام جداً: وثيقتك '{doc_title}' تنتهي صلاحيتها في {expiry}، أي قبل الموعد النهائي ({label}) "
                            f"لمنحة '{sch.title}' بـ {abs(diff)} يوم ({host_str}). تتطلب لوائح القبول والتأشيرات بالصين وثائق سارية المفعول "
                            f"(خصوصاً الفحص الطبي وحسن السيرة). يجب تجديد الوثيقة فوراً!"
                        )

                        alert, created = DocumentExpiryAlert.objects.update_or_create(
                            user=user,
                            document=doc,
                            scholarship=sch,
                            alert_type='EXPIRES_BEFORE_DEADLINE',
                            defaults={
                                'severity': 'critical',
                                'title': title,
                                'title_fr': title_fr,
                                'title_ar': title_ar,
                                'message': msg,
                                'message_fr': msg_fr,
                                'message_ar': msg_ar,
                                'expiry_date': expiry,
                                'deadline_utc': DeadlineTimezoneUtil.parse_datetime(deadline_dt),
                                'host_deadline_str': host_str,
                                'user_deadline_str': user_str,
                                'days_until_expiry': days_until,
                                'days_difference': diff,
                                'is_resolved': False,
                            }
                        )
                        if created:
                            alerts_created += 1
                        else:
                            alerts_updated += 1

                        warnings_found.append({
                            'type': 'EXPIRES_BEFORE_DEADLINE',
                            'severity': 'critical',
                            'doc_id': doc.id,
                            'doc_title': doc_title,
                            'expiry_date': str(expiry),
                            'scholarship_id': sch.id,
                            'scholarship_title': sch.title,
                            'deadline_label': label,
                            'host_deadline': host_str,
                            'user_deadline': user_str,
                            'days_difference': diff,
                            'user_id': user.id,
                            'username': user.username,
                            'message': msg,
                        })

        logger.info(
            f"[DocumentExpiryCheckService] Checked {total_checked} docs: "
            f"{alerts_created} created, {alerts_updated} updated, {len(warnings_found)} active warnings."
        )

        return {
            'checked_documents': total_checked,
            'alerts_created': alerts_created,
            'alerts_updated': alerts_updated,
            'total_warnings': len(warnings_found),
            'warnings': warnings_found,
            'timestamp': dj_timezone.now().isoformat(),
        }

    @classmethod
    def get_user_expiry_warnings(cls, user: User, user_tz: str = 'Africa/Casablanca') -> List[Dict[str, Any]]:
        """
        Evaluates and returns live expiry warnings for a specific student.
        Useful for on-the-fly UI rendering in Document Vault & Tracker.
        """
        now_date = dj_timezone.now().date()
        docs = StudentDocument.objects.filter(user=user, expiry_date__isnull=False)
        user_apps = ApplicationTracker.objects.filter(
            student__user=user,
            status__in=['wishlist', 'preparing_docs', 'submitted', 'interview']
        ).select_related('scholarship')

        warnings: List[Dict[str, Any]] = []

        for doc in docs:
            days_until = (doc.expiry_date - now_date).days
            doc_title = doc.get_title()

            # Rule 1: <= 30 days
            if days_until <= 30:
                is_expired = days_until < 0
                warnings.append({
                    'id': f"warn-30d-{doc.id}",
                    'rule': 'EXPIRED' if is_expired else 'EXPIRING_SOON_30D',
                    'severity': 'critical' if (is_expired or days_until <= 7) else 'warning',
                    'doc_id': doc.id,
                    'doc_title': doc_title,
                    'doc_type': doc.doc_type,
                    'doc_type_display': doc.get_doc_type_display(),
                    'expiry_date': str(doc.expiry_date),
                    'days_until_expiry': days_until,
                    'is_expired': is_expired,
                    'title': f"{'Document Expired' if is_expired else 'Expiring Soon'}: {doc_title}",
                    'message': f"Expires on {doc.expiry_date} ({days_until} days remaining). Renewal required.",
                })

            # Rule 2: Conflicts with tracked scholarships
            for app in user_apps:
                sch = app.scholarship
                deadlines = []
                if sch.embassy_deadline:
                    deadlines.append(('Embassy Deadline', sch.embassy_deadline))
                if sch.university_deadline:
                    deadlines.append(('University Deadline', sch.university_deadline))
                if not deadlines and sch.application_deadline:
                    deadlines.append(('Application Deadline', sch.application_deadline))

                for label, dead in deadlines:
                    eval_res = DeadlineTimezoneUtil.evaluate_doc_against_deadline(doc.expiry_date, dead)
                    if eval_res.get('has_conflict') and eval_res.get('severity') == 'critical':
                        tz_conv = DeadlineTimezoneUtil.convert_deadline(
                            dead,
                            host_timezone_name=sch.host_timezone or 'Asia/Shanghai',
                            user_timezone_name=user_tz
                        )
                        diff = eval_res['days_difference']
                        warnings.append({
                            'id': f"warn-conflict-{doc.id}-{sch.id}",
                            'rule': 'EXPIRES_BEFORE_DEADLINE',
                            'severity': 'critical',
                            'doc_id': doc.id,
                            'doc_title': doc_title,
                            'doc_type': doc.doc_type,
                            'doc_type_display': doc.get_doc_type_display(),
                            'expiry_date': str(doc.expiry_date),
                            'scholarship_id': sch.id,
                            'scholarship_title': sch.title,
                            'deadline_label': label,
                            'deadline_utc': tz_conv.get('utc', {}).get('formatted'),
                            'host_deadline': tz_conv.get('host', {}).get('formatted'),
                            'user_deadline': tz_conv.get('user', {}).get('formatted'),
                            'days_difference': diff,
                            'title': f"Deadline Conflict: {doc_title} expires BEFORE {sch.title}",
                            'message': f"Document expires {abs(diff)} day(s) before the {label} ({tz_conv.get('host', {}).get('formatted')}).",
                        })

        return warnings


class ChecklistService:
    """
    ChecklistService:
    - Retrieves ordered preparation & legalization checklists for (origin_country, destination_country).
    - Falls back to ('ALL', destination_country) if no specific steps exist for origin_country.
    - Annotates steps with per-student completion status, timestamp, and notes for saved scholarships.
    - Handles toggle of checkbox completion per saved scholarship.
    """

    @classmethod
    def get_ordered_checklist(
        cls,
        origin_country: str = 'Morocco',
        destination_country: str = 'China',
        user=None,
        scholarship_id: Optional[int] = None
    ) -> Dict[str, Any]:
        clean_origin = (origin_country or 'Morocco').strip()
        clean_dest = (destination_country or 'China').strip()

        # Step 1: Query specific origin -> destination
        steps_qs = CountryPairChecklist.objects.filter(
            origin_country__iexact=clean_origin,
            destination_country__iexact=clean_dest
        ).order_by('step_order', 'id')

        used_fallback = False
        # Fallback to ('ALL', destination_country) if specific origin yielded no results
        if not steps_qs.exists():
            steps_qs = CountryPairChecklist.objects.filter(
                origin_country__iexact='ALL',
                destination_country__iexact=clean_dest
            ).order_by('step_order', 'id')
            used_fallback = True

        steps_list = list(steps_qs)

        # Step 2: Fetch student progress if user is provided
        completed_step_ids = set()
        progress_by_step = {}

        if user and getattr(user, 'is_authenticated', False):
            prog_qs = StudentChecklistProgress.objects.filter(
                user=user,
                checklist_step__in=steps_list
            )
            if scholarship_id:
                prog_qs = prog_qs.filter(scholarship_id=scholarship_id)

            for prog in prog_qs:
                progress_by_step[prog.checklist_step_id] = prog
                if prog.is_completed:
                    completed_step_ids.add(prog.checklist_step_id)

        # Step 3: Serialize step items with progress annotation
        annotated_steps = []
        mandatory_total = 0
        mandatory_completed = 0

        for step in steps_list:
            prog = progress_by_step.get(step.id)
            is_done = bool(prog and prog.is_completed)
            if step.is_mandatory:
                mandatory_total += 1
                if is_done:
                    mandatory_completed += 1

            annotated_steps.append({
                'id': step.id,
                'step_order': step.step_order,
                'origin_country': step.origin_country,
                'destination_country': step.destination_country,
                'title': step.title,
                'description': step.description or '',
                'where_to_legalize': step.where_to_legalize or '',
                'template_download_url': step.template_download_url or None,
                'is_mandatory': step.is_mandatory,
                'is_completed': is_done,
                'completed_at': prog.completed_at.isoformat() if (prog and prog.completed_at) else None,
                'notes': prog.notes if prog else '',
                'progress_id': prog.id if prog else None,
            })

        total_steps = len(steps_list)
        completed_count = len(completed_step_ids)
        percentage = round((completed_count / total_steps * 100.0), 1) if total_steps > 0 else 0.0

        return {
            'origin_country': clean_origin,
            'destination_country': clean_dest,
            'used_fallback': used_fallback,
            'scholarship_id': scholarship_id,
            'total_steps': total_steps,
            'completed_steps': completed_count,
            'remaining_steps': total_steps - completed_count,
            'completion_percentage': percentage,
            'is_fully_prepared': (completed_count >= total_steps) and total_steps > 0,
            'mandatory_steps_total': mandatory_total,
            'mandatory_steps_completed': mandatory_completed,
            'steps': annotated_steps,
            'completed_step_ids': list(completed_step_ids),
        }

    @classmethod
    def toggle_step_completion(
        cls,
        user,
        checklist_step_id: int,
        scholarship_id: Optional[int] = None,
        is_completed: Optional[bool] = None,
        notes: Optional[str] = None
    ) -> Tuple[bool, str, Any, Dict[str, Any]]:
        from scholarships.models import Scholarship

        if not user or not getattr(user, 'is_authenticated', False):
            user = User.objects.filter(is_active=True).first()
            if not user:
                return False, "User authentication required to track checklist progress.", None, {}

        try:
            step = CountryPairChecklist.objects.get(id=checklist_step_id)
        except CountryPairChecklist.DoesNotExist:
            return False, f"Checklist step #{checklist_step_id} not found.", None, {}

        scholarship = None
        if scholarship_id:
            try:
                scholarship = Scholarship.objects.get(id=scholarship_id)
            except Scholarship.DoesNotExist:
                pass

        progress, created = StudentChecklistProgress.objects.get_or_create(
            user=user,
            scholarship=scholarship,
            checklist_step=step,
            defaults={'is_completed': False}
        )

        if is_completed is not None:
            if isinstance(is_completed, str):
                progress.is_completed = is_completed.lower() in ('true', '1')
            else:
                progress.is_completed = bool(is_completed)
        else:
            progress.is_completed = not progress.is_completed

        progress.completed_at = dj_timezone.now() if progress.is_completed else None

        if notes is not None:
            progress.notes = notes

        progress.save()

        # Recalculate updated summary
        summary = cls.get_ordered_checklist(
            origin_country=step.origin_country,
            destination_country=step.destination_country,
            user=user,
            scholarship_id=scholarship.id if scholarship else None
        )

        status_label = "completed" if progress.is_completed else "pending"
        return True, f"Step '{step.title}' marked as {status_label}.", progress, summary


class EmailGeneratorService:
    """
    EmailGeneratorService:
    Offline, deterministic, high-impact template generator for student outreach to professors
    requesting Pre-Admission / Acceptance Letters (导师接收函) for Chinese Government (CSC)
    and University Scholarships. No external paid APIs needed.
    """

    @classmethod
    def generate_professor_outreach(cls, data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Takes student and target professor parameters and generates:
          - subject: High-open-rate academic subject line
          - body: Polite, structured English cold email
          - chineseSummary: Concise professional Chinese cover summary
          - studyPlanOutline: Structured 4-phase research proposal outline
          - tips: Best practices for emailing Chinese academic supervisors
        """
        student_name = (data.get('studentName') or data.get('student_name') or 'Mehdi Benali').strip()
        nationality = (data.get('nationality') or 'Moroccan').strip()
        target_degree = (data.get('targetDegree') or data.get('target_degree') or "Master's Degree").strip()
        major = (data.get('major') or 'Computer Science & Artificial Intelligence').strip()
        gpa = str(data.get('gpa') or '16.5/20 (Top 5% Mention Très Bien)').strip()
        research_topic = (data.get('researchTopic') or data.get('research_topic') or 'Edge AI and Distributed Intelligent Systems').strip()
        professor_name = (data.get('professorName') or data.get('professor_name') or 'Professor Zhang').strip()
        university_name = (data.get('universityName') or data.get('university_name') or 'Tsinghua University').strip()
        include_chinese = data.get('includeChineseSummary', data.get('include_chinese_summary', True))
        if isinstance(include_chinese, str):
            include_chinese = include_chinese.lower() in ('true', '1')

        # Clean professor honorific
        clean_prof = professor_name
        if not clean_prof.startswith(('Prof.', 'Professor', 'Dr.')):
            clean_prof = f"Professor {clean_prof}"

        # 1. Subject Line
        subject = f"Prospective {target_degree} Applicant ({student_name}, {nationality}) - Research Inquiry in {research_topic}"

        # 2. English Body
        body = f"""Dear {clean_prof},

I hope this email finds you well and in good health.

My name is {student_name}, a {nationality} student holding a strong academic background in {major}. I am writing to express my profound admiration for your team's research achievements at {university_name}, particularly your groundbreaking contributions to {research_topic}.

Having studied your recent publications, I am very inspired by your laboratory's methodological rigor and innovative experimental direction. My academic background includes:
• Degree & Major: {major}
• Academic Standing / GPA: {gpa}
• Primary Research Interest: {research_topic}

I am preparing my application for the Chinese Government Scholarship (CSC High-Level Postgraduate Program / Type B) and {university_name} Presidential Scholarship for the upcoming admissions cycle to pursue my {target_degree}. 

Given the direct alignment between my academic background and your laboratory's ongoing projects, I would be deeply honored to conduct my research under your distinguished supervision. May I respectfully inquire if you will have an opening for an international graduate student in your group?

If my profile meets your expectations, I would be immensely grateful if you would consider issuing a Pre-Admission / Acceptance Letter (导师接收函) to support my scholarship application.

Attached to this email, please find:
1. My detailed Curriculum Vitae (CV)
2. Certified Academic Transcripts & Degree Certificates
3. A preliminary Research Proposal / Study Plan outline ({research_topic})
4. English/Language Proficiency Certification

Thank you very much for your precious time, consideration, and guidance. I would welcome the opportunity for a brief online interview via Zoom or Tencent Meeting (VooV) at your convenience.

With highest respect and sincere gratitude,

{student_name}
Email: [Your Email]
Phone / WhatsApp: [Your Phone]
Nationality: {nationality}"""

        # 3. Chinese Summary (中文学术自荐摘要)
        chinese_summary = ""
        if include_chinese:
            # Extract plain surname/name for Chinese greeting
            short_prof = clean_prof.replace('Professor', '').replace('Prof.', '').replace('Dr.', '').strip()
            chinese_summary = f"""【导师接收函自荐摘要 / Chinese Cover Summary】

尊敬的 {short_prof} 教授：

您好！

我叫 {student_name}，来自摩洛哥（{nationality}）。我长期关注您在 {university_name} 主持的课题组，对您在“{research_topic}”领域的杰出成果深表敬仰。

我本科/硕士主修 {major} 专业，学术成绩优异（GPA: {gpa}）。我计划申请中国政府奖学金（CSC 高水平研究生项目 / B类）或 {university_name} 全额奖学金，攻读 {target_degree} 学位。

冒昧致信，诚挚向您自荐！若您今年招收国际留学生，恳请您审阅我的学术背景，并考虑是否能为我提供一份初步的【导师接收意向函 / Acceptance Letter】，以支持我的奖学金申报。

随信附有我的个人英文学术简历（CV）、成绩单、初步研究计划大纲及语言证书。非常感谢您在百忙之中阅读此信，祝您科研顺利，桃李芬芳！

学生：{student_name}
日期：2026年"""

        # 4. Study Plan Outline (Structured 4-Phase Roadmap)
        study_plan_outline = f"""RESEARCH PROPOSAL & STUDY PLAN OUTLINE
Target Degree: {target_degree} | Discipline: {major}
Candidate: {student_name} ({nationality})
Prospective Supervisor: {clean_prof} ({university_name})
Proposed Topic: {research_topic}

I. INTRODUCTION & PROBLEM STATEMENT
• Context: Technological challenges and current frontiers in {research_topic}.
• Specific Motivation: Bridging international research capabilities between North Africa/Morocco and China.
• Key Research Question: Formulating specific computational/experimental questions aligned with {university_name}'s lab.

II. PHASE 1: LITERATURE REVIEW & ADVANCED FOUNDATIONS (Months 1–6)
• Complete required core graduate coursework in {major} at {university_name}.
• Master lab benchmark tools, high-performance computing setups, and domain-specific frameworks.
• Conduct systematic literature synthesis to identify unexplored niche opportunities.

III. PHASE 2: EXPERIMENTAL DESIGN & METHODOLOGY (Months 7–18)
• Formulate novel algorithmic models or laboratory testbed architecture.
• Collect empirical datasets, run baselines, and iteratively optimize pipeline parameters.
• Publish intermediate findings in peer-reviewed international conferences (e.g., IEEE / ACM / SCI).

IV. PHASE 3: ADVANCED VALIDATION & DISSERTATION COMPLETION (Months 19–30+)
• Conduct ablation experiments, real-world field validation, or industrial transferability testing.
• Draft, refine, and defend {target_degree} graduation dissertation under {clean_prof}'s supervision.
• Foster bilateral international academic collaboration between Moroccan institutions and {university_name}.

V. CAREER OBJECTIVES UPON GRADUATION
• Apply doctoral/master's findings to build high-level bilateral technical partnerships and academic innovation."""

        # 5. Practical Etiquette & Dispatch Tips
        tips = [
            "⏰ Best Dispatch Time: Send between 08:30 and 09:30 AM Beijing Time (Tuesday to Thursday) so your email lands on top of the professor's inbox as they arrive at their office.",
            "📎 Attachment Format: Merge your CV, Transcripts, and Research Proposal into a single consolidated PDF under 5 MB named 'CV_[YourName]_[Major].pdf'. Many professors read emails on mobile or WeChat.",
            "🎯 Subject Line Precision: Chinese professors receive dozens of spam emails daily; always specify your Name, Country, and Exact Research Topic in the subject line.",
            "⏳ Polite Follow-Up Rule: If no response after 7 to 10 working days, send exactly one polite follow-up replying to the original email thread. If no response after that, move to your next prospective supervisor.",
            "💬 Dual-Language Advantage: Including the concise Chinese summary at the bottom allows laboratory assistants and Chinese faculty to understand your request in under 15 seconds."
        ]

        return {
            'subject': subject,
            'body': body,
            'chineseSummary': chinese_summary,
            'studyPlanOutline': study_plan_outline,
            'tips': tips,
            'meta': {
                'studentName': student_name,
                'nationality': nationality,
                'targetDegree': target_degree,
                'major': major,
                'gpa': gpa,
                'researchTopic': research_topic,
                'professorName': clean_prof,
                'universityName': university_name,
                'includeChineseSummary': include_chinese,
            }
        }

