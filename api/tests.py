from datetime import timedelta
from unittest.mock import patch

from django.contrib.auth.models import User
from django.db import IntegrityError
from django.utils import timezone
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from ai_assistant.models import ApplicationTracker
from scholarships.models import ApplicantExperience, Scholarship, University
from students.models import Student, StudentProfile


class GroupA1SecurityTests(APITestCase):
    """Automated verification tests for Phase 1 Group A1 (V1, V3, V4)."""

    def setUp(self):
        self.university = University.objects.create(
            name='Tsinghua University',
            country='China',
            city='Beijing',
            admissions_email='admissions@tsinghua.edu.cn',
            secondary_email='tsinghua.admissions.desk@gmail.com',
            official_domain='tsinghua.edu.cn',
            is_verified=True,
        )
        self.other_university = University.objects.create(
            name='Peking University',
            country='China',
            city='Beijing',
            admissions_email='admissions@pku.edu.cn',
            official_domain='pku.edu.cn',
            is_verified=True,
        )

        self.scholarship_1 = Scholarship.objects.create(
            title='CSC Type B Full Scholarship',
            university=self.university,
            description='Full CSC scholarship',
            type='full',
            level='master',
            application_deadline=timezone.now() + timedelta(days=90),
            eligibility_criteria='Bachelor degree required',
        )
        self.scholarship_2 = Scholarship.objects.create(
            title='PKU Presidential Scholarship',
            university=self.other_university,
            description='Presidential grant',
            type='full',
            level='phd',
            application_deadline=timezone.now() + timedelta(days=90),
            eligibility_criteria='Master degree required',
        )

        # Existing student A
        self.student_a = User.objects.create_user(
            username='student_a',
            email='student_a@example.com',
            password='StrongPassword123!',
            first_name='Alice',
            last_name='Student',
        )
        Student.objects.create(user=self.student_a, country='Morocco')
        StudentProfile.objects.create(user=self.student_a, nationality='Morocco')
        self.token_a = Token.objects.create(user=self.student_a)

        # Existing student B
        self.student_b = User.objects.create_user(
            username='student_b',
            email='student_b@example.com',
            password='StrongPassword123!',
            first_name='Bob',
            last_name='Student',
        )
        Student.objects.create(user=self.student_b, country='Morocco')
        StudentProfile.objects.create(user=self.student_b, nationality='Morocco')
        self.token_b = Token.objects.create(user=self.student_b)

        # Existing staff user
        self.staff_user = User.objects.create_user(
            username='existing_staff',
            email='staff@example.com',
            password='StrongPassword123!',
            is_staff=True,
        )
        self.staff_token = Token.objects.create(user=self.staff_user)

        # Existing superuser
        self.superuser = User.objects.create_superuser(
            username='existing_super',
            email='super@example.com',
            password='StrongPassword123!',
        )

        # Existing applications for Student A and Student B
        self.app_a = ApplicationTracker.objects.create(
            student=self.student_a,
            scholarship=self.scholarship_1,
            current_step='researching',
            notes='Alice private notes',
        )
        self.app_b = ApplicationTracker.objects.create(
            student=self.student_b,
            scholarship=self.scholarship_2,
            current_step='submitted',
            notes='Bob private notes',
        )

        # Sample applicant experience for moderation privilege test
        self.experience = ApplicantExperience.objects.create(
            scholarship=self.scholarship_1,
            user=self.student_a,
            application_year=2026,
            applicant_country='Morocco',
            major='Computer Science',
            outcome='ACCEPTED',
            moderation_status='PENDING',
        )

    def _auth(self, token):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token.key}')

    def _anon(self):
        self.client.credentials()

    # ── V1: Registration Security ────────────────────────────────────────

    def test_v1_student_registration_succeeds_without_staff_privileges(self):
        self._anon()
        resp = self.client.post('/api/auth/register/', {
            'username': 'new_student',
            'email': 'New.Student@Example.com',
            'password': 'StrongPassword123!',
            'first_name': 'Nadia',
            'last_name': 'Bennani',
            'role': 'student',
        }, format='json')
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        self.assertEqual(resp.data['role'], 'student')
        self.assertFalse(resp.data['pending_verification'])
        user = User.objects.get(username='new_student')
        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)
        self.assertEqual(user.email, 'new.student@example.com')

    def test_v1_university_self_registration_does_not_grant_staff_or_institutional_permissions(self):
        self._anon()
        resp = self.client.post('/api/auth/register/', {
            'username': 'fake_uni_officer',
            'email': 'admissions@tsinghua.edu.cn',
            'password': 'StrongPassword123!',
            'role': 'university',
            'university_id': self.university.id,
        }, format='json')
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        self.assertEqual(resp.data['role'], 'university_pending')
        self.assertTrue(resp.data['pending_verification'])

        user = User.objects.get(username='fake_uni_officer')
        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)

        # Verify pending account has NO institutional/staff permissions
        pending_token = Token.objects.get(user=user)
        self._auth(pending_token)

        # Cannot read other students' academic profiles
        profiles_resp = self.client.get('/api/student-profiles/')
        self.assertEqual(profiles_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(profiles_resp.data), 0)

        # Cannot moderate experiences
        mod_resp = self.client.patch(
            f'/api/admin/experiences/{self.experience.id}/moderate/',
            {'status': 'APPROVED'},
            format='json',
        )
        self.assertEqual(mod_resp.status_code, status.HTTP_403_FORBIDDEN)

        # Cannot modify universities
        uni_resp = self.client.patch(
            f'/api/universities/{self.university.id}/',
            {'name': 'Hijacked University'},
            format='json',
        )
        self.assertEqual(uni_resp.status_code, status.HTTP_403_FORBIDDEN)

        # Cannot view all student applications
        apps_resp = self.client.get('/api/applications/?all=true')
        self.assertEqual(apps_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(apps_resp.data), 0)

    def test_v1_duplicate_email_rejected_case_insensitively(self):
        self._anon()
        resp = self.client.post('/api/auth/register/', {
            'username': 'dup_email_user',
            'email': 'STUDENT_A@EXAMPLE.COM',
            'password': 'StrongPassword123!',
        }, format='json')
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('email', resp.data)
        self.assertFalse(User.objects.filter(username='dup_email_user').exists())

    def test_v1_blank_and_missing_email_rejected(self):
        self._anon()
        for payload in [
            {'username': 'blank_email_u', 'email': '', 'password': 'StrongPassword123!'},
            {'username': 'space_email_u', 'email': '   ', 'password': 'StrongPassword123!'},
            {'username': 'missing_email_u', 'password': 'StrongPassword123!'},
        ]:
            resp = self.client.post('/api/auth/register/', payload, format='json')
            self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
            self.assertIn('email', resp.data)

    def test_v1_existing_staff_and_superuser_preserved(self):
        self.staff_user.refresh_from_db()
        self.superuser.refresh_from_db()
        self.assertTrue(self.staff_user.is_staff)
        self.assertTrue(self.superuser.is_staff)
        self.assertTrue(self.superuser.is_superuser)

    # ── V3: University Permissions ───────────────────────────────────────

    def test_v3_anonymous_can_read_universities_but_cannot_write(self):
        self._anon()
        list_resp = self.client.get('/api/universities/')
        self.assertEqual(list_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_resp.data), 2)

        detail_resp = self.client.get(f'/api/universities/{self.university.id}/')
        self.assertEqual(detail_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(detail_resp.data['name'], 'Tsinghua University')

        for method, url, payload in [
            ('post', '/api/universities/', {'name': 'Rogue Uni', 'country': 'China'}),
            ('put', f'/api/universities/{self.university.id}/', {'name': 'Hacked'}),
            ('patch', f'/api/universities/{self.university.id}/', {'name': 'Hacked'}),
            ('delete', f'/api/universities/{self.university.id}/', None),
        ]:
            resp = getattr(self.client, method)(url, payload, format='json')
            self.assertEqual(resp.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_v3_student_cannot_write_universities(self):
        self._auth(self.token_a)
        for method, url, payload in [
            ('post', '/api/universities/', {'name': 'Student Uni', 'country': 'China'}),
            ('put', f'/api/universities/{self.university.id}/', {'name': 'Hacked'}),
            ('patch', f'/api/universities/{self.university.id}/', {'name': 'Hacked'}),
            ('delete', f'/api/universities/{self.university.id}/', None),
        ]:
            resp = getattr(self.client, method)(url, payload, format='json')
            self.assertEqual(resp.status_code, status.HTTP_403_FORBIDDEN)

    def test_v3_staff_can_create_update_and_delete_universities(self):
        self._auth(self.staff_token)
        create_resp = self.client.post('/api/universities/', {
            'name': 'Fudan University',
            'country': 'China',
            'city': 'Shanghai',
        }, format='json')
        self.assertEqual(create_resp.status_code, status.HTTP_201_CREATED)
        new_id = create_resp.data['id']

        patch_resp = self.client.patch(
            f'/api/universities/{new_id}/',
            {'tagline': 'Premier University in Shanghai'},
            format='json',
        )
        self.assertEqual(patch_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_resp.data['tagline'], 'Premier University in Shanghai')

        del_resp = self.client.delete(f'/api/universities/{new_id}/')
        self.assertEqual(del_resp.status_code, status.HTTP_204_NO_CONTENT)

    # ── V4: Application Tracker Permissions & Ownership ──────────────────

    def test_v4_anonymous_cannot_access_applications(self):
        self._anon()
        for method, url, payload in [
            ('get', '/api/applications/', None),
            ('get', '/api/applications/?all=true', None),
            ('get', f'/api/applications/?university={self.university.id}', None),
            ('get', f'/api/applications/{self.app_a.id}/', None),
            ('post', '/api/applications/', {'scholarship': self.scholarship_1.id}),
            ('patch', f'/api/applications/{self.app_a.id}/', {'notes': 'tampered'}),
            ('delete', f'/api/applications/{self.app_a.id}/', None),
        ]:
            resp = getattr(self.client, method)(url, payload, format='json')
            self.assertEqual(resp.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_v4_student_isolated_to_own_applications_and_cannot_access_others(self):
        self._auth(self.token_a)

        # Own list only
        for url in [
            '/api/applications/',
            '/api/applications/?all=true',
            f'/api/applications/?university={self.other_university.id}',
        ]:
            resp = self.client.get(url)
            self.assertEqual(resp.status_code, status.HTTP_200_OK)
            ids = [row['id'] for row in resp.data]
            self.assertEqual(ids, [self.app_a.id])

        # Cannot read, modify, or delete Student B's record
        self.assertEqual(
            self.client.get(f'/api/applications/{self.app_b.id}/').status_code,
            status.HTTP_404_NOT_FOUND,
        )
        self.assertEqual(
            self.client.patch(
                f'/api/applications/{self.app_b.id}/',
                {'notes': 'hijacked'},
                format='json',
            ).status_code,
            status.HTTP_404_NOT_FOUND,
        )
        self.assertEqual(
            self.client.delete(f'/api/applications/{self.app_b.id}/').status_code,
            status.HTTP_404_NOT_FOUND,
        )
        self.app_b.refresh_from_db()
        self.assertEqual(self.app_b.notes, 'Bob private notes')

    def test_v4_create_assigns_authenticated_user_and_ignores_spoofed_student(self):
        self._auth(self.token_a)
        resp = self.client.post('/api/applications/', {
            'scholarship': self.scholarship_2.id,
            'student': self.student_b.id,  # Attempt to assign to another student
            'current_step': 'discovered',
            'notes': 'Alice tracking PKU',
        }, format='json')
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        created = ApplicationTracker.objects.get(id=resp.data['id'])
        self.assertEqual(created.student_id, self.student_a.id)

    def test_v4_duplicate_application_returns_400_not_500(self):
        self._auth(self.token_a)
        # Sequential duplicate caught by pre-save existence check
        resp = self.client.post('/api/applications/', {
            'scholarship': self.scholarship_1.id,
            'current_step': 'discovered',
        }, format='json')
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('scholarship', resp.data)

        # Mocked IntegrityError verifies the exception handler returns HTTP 400
        # (unit test of error handling, not a genuine multi-threaded DB race)
        with patch(
            'api.serializers.ApplicationTrackerSerializer.save',
            side_effect=IntegrityError('UNIQUE constraint failed'),
        ):
            integrity_resp = self.client.post('/api/applications/', {
                'scholarship': self.scholarship_2.id,
                'current_step': 'discovered',
            }, format='json')
        self.assertEqual(integrity_resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('scholarship', integrity_resp.data)

    def test_v4_existing_staff_retains_platform_and_university_application_access(self):
        self._auth(self.staff_token)

        all_resp = self.client.get('/api/applications/?all=true')
        self.assertEqual(all_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(all_resp.data), 2)

        uni_resp = self.client.get(f'/api/applications/?university={self.other_university.id}')
        self.assertEqual(uni_resp.status_code, status.HTTP_200_OK)
        self.assertEqual([row['id'] for row in uni_resp.data], [self.app_b.id])
