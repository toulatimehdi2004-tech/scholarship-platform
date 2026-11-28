-- =============================================================================
-- ScholarChina Admissions Platform - MySQL Database DDL & Schema Migration
-- =============================================================================
-- Engine: MySQL 8.0+ / MariaDB 10.5+
-- Charset: utf8mb4 / Collation: utf8mb4_unicode_ci
-- =============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- -----------------------------------------------------------------------------
-- 1. Table: student_profiles (Linked to users / auth_user)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `student_profiles` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` INT NOT NULL,
    `nationality` VARCHAR(100) DEFAULT NULL COMMENT 'Candidate nationality e.g. Morocco, Algeria, France, Senegal',
    `birth_date` DATE DEFAULT NULL COMMENT 'Candidate date of birth for age limit validation',
    `current_degree` VARCHAR(100) DEFAULT NULL COMMENT 'Completed degree level e.g. High School Baccalaureate, Bachelor, Master',
    `gpa_raw` VARCHAR(50) DEFAULT NULL COMMENT 'Raw unnormalized grade/GPA as entered by student',
    `gpa_scale` ENUM('SCALE_20', 'SCALE_100', 'SCALE_4', 'UK_CLASS') NOT NULL DEFAULT 'SCALE_20' COMMENT 'Grading scale reference',
    `gpa_normalized_100` DECIMAL(5, 2) DEFAULT NULL COMMENT 'Algorithmic normalized score on 0-100 scale',
    `english_test_type` ENUM('IELTS', 'TOEFL', 'DUOLINGO', 'NONE') NOT NULL DEFAULT 'NONE' COMMENT 'Language certification',
    `english_score` DECIMAL(5, 2) DEFAULT NULL COMMENT 'Standardized test score e.g. 7.5 IELTS, 100 TOEFL, 125 DET',
    `hsk_level` TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Chinese proficiency exam level (0 to 6)',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_student_profiles_user_id` (`user_id`),
    KEY `idx_student_profiles_nationality` (`nationality`),
    KEY `idx_student_profiles_gpa_norm` (`gpa_normalized_100`),
    KEY `idx_student_profiles_hsk` (`hsk_level`),
    KEY `idx_student_profiles_degree` (`current_degree`),
    CONSTRAINT `fk_student_profiles_user`
        FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- -----------------------------------------------------------------------------
-- 2. Table: city_living_costs (City-by-City Baseline Living Expenses)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `city_living_costs` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `country` VARCHAR(100) NOT NULL DEFAULT 'China' COMMENT 'Country name',
    `city_name` VARCHAR(100) NOT NULL COMMENT 'City name in English e.g. Beijing, Shanghai, Hangzhou',
    `currency` VARCHAR(10) NOT NULL DEFAULT 'CNY' COMMENT 'Currency ISO code e.g. CNY',
    `monthly_dorm_cost` DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT 'Monthly university dormitory cost (RMB)',
    `monthly_offcampus_rent` DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT 'Monthly off-campus apartment rent (RMB)',
    `monthly_food_transport` DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT 'Monthly dining, food, and public transit (RMB)',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_city_living_costs_country_city` (`country`, `city_name`),
    KEY `idx_city_living_costs_city_name` (`city_name`),
    KEY `idx_city_living_costs_country` (`country`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- -----------------------------------------------------------------------------
-- 3. Table: student_documents (Applicant Admission & Visa Documents Vault)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `student_documents` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` INT NOT NULL,
    `doc_type` ENUM(
        'PASSPORT',
        'POLICE_CLEARANCE',
        'MEDICAL_EXAM',
        'LANGUAGE_CERT',
        'DIPLOMA',
        'TRANSCRIPT',
        'STUDY_PLAN',
        'RECOMMENDATION_LETTER',
        'OTHER'
    ) NOT NULL DEFAULT 'PASSPORT' COMMENT 'Standardized document classification',
    `issue_date` DATE DEFAULT NULL COMMENT 'Date the document was officially issued',
    `expiry_date` DATE DEFAULT NULL COMMENT 'Document expiration date (passport validity, 6-month validity for police & medical exams)',
    `notes` TEXT DEFAULT NULL COMMENT 'Issuing authority, Apostille reference, or remarks',
    `file` VARCHAR(255) DEFAULT NULL COMMENT 'Stored document file path',
    `is_verified` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Verification status by admissions desk',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_student_documents_user` (`user_id`),
    KEY `idx_student_documents_doc_type` (`doc_type`),
    KEY `idx_student_documents_expiry` (`expiry_date`),
    CONSTRAINT `fk_student_documents_user`
        FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- -----------------------------------------------------------------------------
-- 4. Alter Table: scholarships (Adding Eligibility, Financial & UTC Deadlines)
-- -----------------------------------------------------------------------------
-- Note: Applies to both Django-prefixed `scholarships_scholarship` and custom `scholarships`

-- For Django table naming: scholarships_scholarship
ALTER TABLE `scholarships_scholarship`
    ADD COLUMN IF NOT EXISTS `embassy_deadline` DATETIME DEFAULT NULL COMMENT 'Home-country dispatching agency / embassy deadline in UTC' AFTER `application_deadline`,
    ADD COLUMN IF NOT EXISTS `university_deadline` DATETIME DEFAULT NULL COMMENT 'Host university portal deadline in UTC' AFTER `embassy_deadline`,
    ADD COLUMN IF NOT EXISTS `host_timezone` VARCHAR(50) NOT NULL DEFAULT 'Asia/Shanghai' COMMENT 'Host institution timezone e.g. Asia/Shanghai (UTC+8)' AFTER `university_deadline`,
    ADD COLUMN IF NOT EXISTS `target_degree` VARCHAR(100) DEFAULT NULL COMMENT 'e.g. Bachelor, Master, PhD, Language' AFTER `required_education_level`,
    ADD COLUMN IF NOT EXISTS `max_age` INT UNSIGNED DEFAULT NULL COMMENT 'Max age limit in years' AFTER `target_degree`,
    ADD COLUMN IF NOT EXISTS `min_gpa_100` DECIMAL(5, 2) DEFAULT NULL COMMENT 'Minimum GPA normalized to 0-100' AFTER `max_age`,
    ADD COLUMN IF NOT EXISTS `min_english_score` DECIMAL(5, 2) DEFAULT NULL COMMENT 'Minimum required English proficiency score' AFTER `min_gpa_100`,
    ADD COLUMN IF NOT EXISTS `min_hsk_level` TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Minimum HSK level required (0 = none)' AFTER `min_english_score`,
    ADD COLUMN IF NOT EXISTS `eligible_countries` JSON DEFAULT NULL COMMENT 'JSON array of eligible country ISO codes e.g. ["MA", "FR", "DZ"]' AFTER `min_hsk_level`,
    ADD COLUMN IF NOT EXISTS `excluded_countries` JSON DEFAULT NULL COMMENT 'JSON array of restricted/excluded country ISO codes' AFTER `eligible_countries`,
    ADD COLUMN IF NOT EXISTS `covers_tuition` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '100% Tuition fee waiver' AFTER `application_fee`,
    ADD COLUMN IF NOT EXISTS `covers_dorm` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Free university on-campus dorm' AFTER `covers_tuition`,
    ADD COLUMN IF NOT EXISTS `covers_flight` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Round-trip airfare included' AFTER `covers_dorm`,
    ADD COLUMN IF NOT EXISTS `covers_insurance` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Comprehensive health insurance covered' AFTER `covers_flight`,
    ADD COLUMN IF NOT EXISTS `monthly_stipend` DECIMAL(10, 2) DEFAULT 0.00 COMMENT 'Monthly cash living allowance e.g. 2500, 3000, 3500' AFTER `covers_insurance`,
    ADD COLUMN IF NOT EXISTS `stipend_currency` VARCHAR(10) NOT NULL DEFAULT 'CNY' COMMENT 'Currency for stipend' AFTER `monthly_stipend`,
    ADD COLUMN IF NOT EXISTS `estimated_visa_medical_docs_cost` DECIMAL(10, 2) DEFAULT 1500.00 COMMENT 'Estimated initial out-of-pocket costs (visa, medical, documents)' AFTER `stipend_currency`;

-- Standalone table name variant (if deployed without Django app prefix)
ALTER TABLE `scholarships`
    ADD COLUMN IF NOT EXISTS `embassy_deadline` DATETIME DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS `university_deadline` DATETIME DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS `host_timezone` VARCHAR(50) NOT NULL DEFAULT 'Asia/Shanghai',
    ADD COLUMN IF NOT EXISTS `covers_tuition` TINYINT(1) NOT NULL DEFAULT 1,
    ADD COLUMN IF NOT EXISTS `covers_dorm` TINYINT(1) NOT NULL DEFAULT 1,
    ADD COLUMN IF NOT EXISTS `covers_flight` TINYINT(1) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS `covers_insurance` TINYINT(1) NOT NULL DEFAULT 1,
    ADD COLUMN IF NOT EXISTS `monthly_stipend` DECIMAL(10, 2) DEFAULT 0.00,
    ADD COLUMN IF NOT EXISTS `stipend_currency` VARCHAR(10) NOT NULL DEFAULT 'CNY',
    ADD COLUMN IF NOT EXISTS `estimated_visa_medical_docs_cost` DECIMAL(10, 2) DEFAULT 1500.00;

-- Create index on eligibility & financial fields for high-performance matching
CREATE INDEX IF NOT EXISTS `idx_scholarships_embassy_deadline` ON `scholarships_scholarship` (`embassy_deadline`);
CREATE INDEX IF NOT EXISTS `idx_scholarships_uni_deadline` ON `scholarships_scholarship` (`university_deadline`);
CREATE INDEX IF NOT EXISTS `idx_scholarships_eligibility_target_degree` ON `scholarships_scholarship` (`target_degree`);
CREATE INDEX IF NOT EXISTS `idx_scholarships_eligibility_min_gpa` ON `scholarships_scholarship` (`min_gpa_100`);
CREATE INDEX IF NOT EXISTS `idx_scholarships_eligibility_max_age` ON `scholarships_scholarship` (`max_age`);
CREATE INDEX IF NOT EXISTS `idx_scholarships_eligibility_hsk` ON `scholarships_scholarship` (`min_hsk_level`);
CREATE INDEX IF NOT EXISTS `idx_scholarships_financial_covers_tuition` ON `scholarships_scholarship` (`covers_tuition`);
CREATE INDEX IF NOT EXISTS `idx_scholarships_financial_stipend` ON `scholarships_scholarship` (`monthly_stipend`);


-- -----------------------------------------------------------------------------
-- 3. Sample Verification Queries & Demonstration Data
-- -----------------------------------------------------------------------------

-- Example 1: Inserting a Moroccan Candidate into student_profiles
-- Normalized GPA: 16.5 / 20.0 = 82.50%
INSERT INTO `student_profiles` (
    `user_id`,
    `nationality`,
    `birth_date`,
    `current_degree`,
    `gpa_raw`,
    `gpa_scale`,
    `gpa_normalized_100`,
    `english_test_type`,
    `english_score`,
    `hsk_level`
) VALUES (
    1,
    'Morocco',
    '2003-05-15',
    'Bachelor',
    '16.5',
    'SCALE_20',
    82.50,
    'IELTS',
    7.50,
    4
) ON DUPLICATE KEY UPDATE
    `nationality` = VALUES(`nationality`),
    `gpa_raw` = VALUES(`gpa_raw`),
    `gpa_scale` = VALUES(`gpa_scale`),
    `gpa_normalized_100` = VALUES(`gpa_normalized_100`),
    `english_test_type` = VALUES(`english_test_type`),
    `english_score` = VALUES(`english_score`),
    `hsk_level` = VALUES(`hsk_level`);

-- -----------------------------------------------------------------------------
-- 4. Baseline City Living Costs Seed Data (China University Hubs)
-- -----------------------------------------------------------------------------
INSERT INTO `city_living_costs` (
    `country`, `city_name`, `currency`, `monthly_dorm_cost`, `monthly_offcampus_rent`, `monthly_food_transport`
) VALUES
    ('China', 'Beijing', 'CNY', 900.00, 3500.00, 1800.00),
    ('China', 'Shanghai', 'CNY', 1000.00, 3800.00, 1900.00),
    ('China', 'Hangzhou', 'CNY', 700.00, 2400.00, 1400.00),
    ('China', 'Nanjing', 'CNY', 600.00, 2000.00, 1300.00),
    ('China', 'Wuhan', 'CNY', 500.00, 1600.00, 1100.00),
    ('China', 'Xi''an', 'CNY', 450.00, 1400.00, 1000.00),
    ('China', 'Guangzhou', 'CNY', 800.00, 2600.00, 1500.00),
    ('China', 'Shenzhen', 'CNY', 850.00, 3000.00, 1600.00),
    ('China', 'Chengdu', 'CNY', 500.00, 1500.00, 1100.00),
    ('China', 'Harbin', 'CNY', 400.00, 1200.00, 900.00),
    ('China', 'Tianjin', 'CNY', 600.00, 1900.00, 1200.00),
    ('China', 'Xiamen', 'CNY', 650.00, 2100.00, 1300.00)
ON DUPLICATE KEY UPDATE
    `monthly_dorm_cost` = VALUES(`monthly_dorm_cost`),
    `monthly_offcampus_rent` = VALUES(`monthly_offcampus_rent`),
    `monthly_food_transport` = VALUES(`monthly_food_transport`);


-- Example 2: Updating a CSC Scholarship with strict eligibility criteria & full financial coverage
UPDATE `scholarships_scholarship`
SET
    `target_degree` = 'Master',
    `max_age` = 35,
    `min_gpa_100` = 75.00,
    `min_english_score` = 6.50,
    `min_hsk_level` = 4,
    `eligible_countries` = JSON_ARRAY('Morocco', 'Algeria', 'Tunisia', 'France', 'Senegal'),
    `excluded_countries` = JSON_ARRAY(),
    `application_fee` = 0.00,
    `covers_tuition` = 1,
    `covers_dorm` = 1,
    `covers_flight` = 0,
    `covers_insurance` = 1,
    `monthly_stipend` = 3000.00,
    `stipend_currency` = 'CNY',
    `estimated_visa_medical_docs_cost` = 1500.00
WHERE `title` LIKE '%Chinese Government Scholarship%' OR `title` LIKE '%CSC%'
LIMIT 1;

-- Example 3: Calculating Monthly Net Out-of-Pocket Expense by City
-- Formula: (Dorm Cost [if not covered] + Food/Transport) - Monthly Stipend
SELECT 
    s.`title` AS scholarship,
    u.`city` AS university_city,
    s.`type`,
    s.`covers_tuition`,
    s.`covers_dorm`,
    s.`monthly_stipend`,
    c.`monthly_dorm_cost`,
    c.`monthly_food_transport`,
    -- If dorm is covered, student pays 0 for dorm. Otherwise pays monthly_dorm_cost.
    ROUND(
        (CASE WHEN s.`covers_dorm` = 1 THEN 0 ELSE c.`monthly_dorm_cost` END + c.`monthly_food_transport`)
        - COALESCE(s.`monthly_stipend`, 0), 2
    ) AS monthly_net_student_cost_cny
FROM `scholarships_scholarship` s
JOIN `scholarships_university` u ON s.`university_id` = u.`id`
LEFT JOIN `city_living_costs` c ON LOWER(u.`city`) = LOWER(c.`city_name`)
WHERE s.`is_active` = 1
LIMIT 10;

-- Example 3: Algorithmic Eligibility Matching Query (Student vs Scholarships)
SELECT 
    s.`id`,
    s.`title`,
    s.`type`,
    s.`level`,
    s.`target_degree`,
    s.`max_age`,
    s.`min_gpa_100`,
    s.`min_hsk_level`,
    sp.`nationality` AS student_country,
    sp.`gpa_normalized_100` AS student_gpa_100,
    sp.`hsk_level` AS student_hsk,
    TIMESTAMPDIFF(YEAR, sp.`birth_date`, CURDATE()) AS student_age,
    CASE 
        WHEN (s.`max_age` IS NULL OR TIMESTAMPDIFF(YEAR, sp.`birth_date`, CURDATE()) <= s.`max_age`)
         AND (s.`min_gpa_100` IS NULL OR sp.`gpa_normalized_100` >= s.`min_gpa_100`)
         AND (s.`min_hsk_level` = 0 OR sp.`hsk_level` >= s.`min_hsk_level`)
         AND (s.`eligible_countries` IS NULL OR JSON_CONTAINS(s.`eligible_countries`, JSON_QUOTE(sp.`nationality`)))
        THEN 'ELIGIBLE ✅'
        ELSE 'NOT ELIGIBLE ❌'
    END AS eligibility_status
FROM `scholarships_scholarship` s
CROSS JOIN `student_profiles` sp
WHERE sp.`user_id` = 1
LIMIT 10;

-- Example 4: Inserting Student Documents into student_documents
INSERT INTO `student_documents` (
    `user_id`,
    `doc_type`,
    `issue_date`,
    `expiry_date`,
    `notes`,
    `is_verified`
) VALUES
    (1, 'PASSPORT', '2024-01-10', '2029-01-09', 'Moroccan biometric passport, valid for 5 years', 1),
    (1, 'POLICE_CLEARANCE', '2026-10-01', '2027-04-01', 'Fiche anthropométrique issued by DGSN Morocco, apostilled (6-month validity)', 1),
    (1, 'MEDICAL_EXAM', '2026-11-15', '2027-05-15', 'Official Foreigner Physical Exam form with hospital stamp & chest X-ray', 1),
    (1, 'LANGUAGE_CERT', '2025-06-20', '2027-06-19', 'IELTS Academic overall band 7.5 (IDP Rabat)', 1),
    (1, 'DIPLOMA', '2024-07-05', NULL, 'Bachelor of Science in Software Engineering, apostilled', 1)
ON DUPLICATE KEY UPDATE
    `issue_date` = VALUES(`issue_date`),
    `expiry_date` = VALUES(`expiry_date`),
    `notes` = VALUES(`notes`);


-- Example 5: Updating Scholarship UTC Deadlines (Embassy & University Portals)
UPDATE `scholarships_scholarship`
SET
    `embassy_deadline` = '2027-02-15 15:59:00',     -- UTC (equivalent to Feb 15, 23:59 Beijing Time)
    `university_deadline` = '2027-03-31 15:59:00',  -- UTC (equivalent to March 31, 23:59 Beijing Time)
    `host_timezone` = 'Asia/Shanghai'
WHERE `title` LIKE '%Chinese Government Scholarship%' OR `title` LIKE '%CSC%'
LIMIT 1;


-- Example 6: Querying Expiring Documents vs Scholarship Deadline
SELECT 
    sd.`doc_type`,
    sd.`issue_date`,
    sd.`expiry_date`,
    DATEDIFF(sd.`expiry_date`, CURDATE()) AS days_validity_remaining,
    CASE 
        WHEN sd.`expiry_date` IS NULL THEN 'NO EXPIRY (DIPLOMA/TRANSCRIPT) ✅'
        WHEN sd.`expiry_date` < CURDATE() THEN 'EXPIRED! MUST RENEW 🚨'
        WHEN DATEDIFF(sd.`expiry_date`, CURDATE()) <= 30 THEN 'EXPIRING SOON (<= 30 DAYS) ⚠️'
        ELSE 'VALID FOR SUBMISSION ✅'
    END AS document_validity_status
FROM `student_documents` sd
WHERE sd.`user_id` = 1;


-- -----------------------------------------------------------------------------
-- 7. Document Expiry Alerts Table (Scheduled Daily Validity & Deadline Watch)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `document_expiry_alerts` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `document_id` BIGINT NOT NULL,
    `scholarship_id` INT NULL,
    `alert_type` VARCHAR(40) NOT NULL DEFAULT 'EXPIRING_SOON_30D',
    `severity` VARCHAR(20) NOT NULL DEFAULT 'warning',
    `title` VARCHAR(255) NOT NULL,
    `title_fr` VARCHAR(255) NOT NULL DEFAULT '',
    `title_ar` VARCHAR(255) NOT NULL DEFAULT '',
    `message` TEXT NOT NULL,
    `message_fr` TEXT NOT NULL,
    `message_ar` TEXT NOT NULL,
    `expiry_date` DATE NULL,
    `deadline_utc` DATETIME(6) NULL,
    `host_deadline_str` VARCHAR(120) NOT NULL DEFAULT '',
    `user_deadline_str` VARCHAR(120) NOT NULL DEFAULT '',
    `days_until_expiry` INT NULL,
    `days_difference` INT NULL,
    `is_resolved` TINYINT(1) NOT NULL DEFAULT 0,
    `is_read` TINYINT(1) NOT NULL DEFAULT 0,
    `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT `fk_dea_user` FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_dea_document` FOREIGN KEY (`document_id`) REFERENCES `student_documents` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_dea_scholarship` FOREIGN KEY (`scholarship_id`) REFERENCES `scholarships_scholarship` (`id`) ON DELETE SET NULL,
    INDEX `idx_dea_user_resolved` (`user_id`, `is_resolved`),
    INDEX `idx_dea_alert_type` (`alert_type`),
    INDEX `idx_dea_severity` (`severity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Daily Check SQL Audit: Find documents expiring <= 30 days or expiring before tracked scholarship deadlines
SELECT 
    sd.`id` AS doc_id,
    sd.`user_id`,
    u.`username`,
    sd.`doc_type`,
    sd.`expiry_date`,
    DATEDIFF(sd.`expiry_date`, CURDATE()) AS days_left,
    s.`title` AS tracked_scholarship,
    s.`embassy_deadline`,
    s.`university_deadline`,
    CASE
        WHEN sd.`expiry_date` < CURDATE() THEN 'EXPIRED_CRITICAL'
        WHEN sd.`expiry_date` < DATE(COALESCE(s.`embassy_deadline`, s.`university_deadline`, s.`application_deadline`)) THEN 'EXPIRES_BEFORE_DEADLINE_CRITICAL'
        WHEN DATEDIFF(sd.`expiry_date`, CURDATE()) <= 30 THEN 'EXPIRING_SOON_30D_WARNING'
        ELSE 'VALID'
    END AS audit_status
FROM `student_documents` sd
JOIN `auth_user` u ON sd.`user_id` = u.`id`
LEFT JOIN `students_student` st ON st.`user_id` = u.`id`
LEFT JOIN `students_applicationtracker` at ON at.`student_id` = st.`id` AND at.`status` IN ('wishlist', 'preparing_docs', 'submitted', 'interview')
LEFT JOIN `scholarships_scholarship` s ON at.`scholarship_id` = s.`id`
WHERE sd.`expiry_date` IS NOT NULL
HAVING audit_status != 'VALID';

-- -----------------------------------------------------------------------------
-- 8. Trust Columns on Scholarships & Crowd-sourced Applicant Experiences
-- -----------------------------------------------------------------------------

-- Alter Scholarships Table: Add Trust, Anti-Scam Official Portal & Competition Columns
ALTER TABLE `scholarships_scholarship` 
    ADD COLUMN IF NOT EXISTS `is_zero_fee` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Whether scholarship application has 0 application/registration fee',
    ADD COLUMN IF NOT EXISTS `is_direct_official_link` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Whether application link points directly to government/university portal',
    ADD COLUMN IF NOT EXISTS `official_portal_url` VARCHAR(500) NULL COMMENT 'Official portal e.g. studyinchina.csc.edu.cn or university admission portal',
    ADD COLUMN IF NOT EXISTS `competition_level` VARCHAR(20) NOT NULL DEFAULT 'MEDIUM' COMMENT 'Admissions competitiveness: LOW, MEDIUM, HIGH';

-- Create Applicant Experiences Table
CREATE TABLE IF NOT EXISTS `applicant_experiences` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `scholarship_id` INT NOT NULL COMMENT 'Target scholarship applied for',
    `user_id` INT NULL COMMENT 'Registered user author (null if deleted or anonymous guest)',
    `application_year` INT NOT NULL DEFAULT 2026 COMMENT 'Admissions intake cycle year',
    `applicant_country` VARCHAR(100) NOT NULL DEFAULT 'Morocco' COMMENT 'Home country of the applicant',
    `major` VARCHAR(200) NOT NULL COMMENT 'Applied major or research direction',
    `gpa_display` VARCHAR(50) NULL COMMENT 'Raw GPA string e.g. 16.5/20, 3.8/4.0, 92%',
    `gpa_normalized_100` DECIMAL(5, 2) NULL COMMENT 'Standardized GPA on standard 0-100 scale',
    `language_level` VARCHAR(100) NULL COMMENT 'Language test level e.g. IELTS 7.5, TOEFL 100, HSK 5',
    `outcome` VARCHAR(20) NOT NULL DEFAULT 'ACCEPTED' COMMENT 'ACCEPTED, WAITLISTED, REJECTED',
    `interview_questions` TEXT NULL COMMENT 'Faculty / Embassy interview questions asked',
    `advice_tip` TEXT NULL COMMENT 'Application tips, SOP advice, supervisor outreach strategy',
    `is_anonymous` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1 = mask student name/username in public feeds',
    `moderation_status` VARCHAR(20) NOT NULL DEFAULT 'PENDING' COMMENT 'PENDING, APPROVED, REJECTED',
    `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT `fk_ae_scholarship` FOREIGN KEY (`scholarship_id`) REFERENCES `scholarships_scholarship` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_ae_user` FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`) ON DELETE SET NULL,
    UNIQUE KEY `unique_user_scholarship_year_experience` (`user_id`, `scholarship_id`, `application_year`),
    INDEX `idx_ae_scholarship_mod` (`scholarship_id`, `moderation_status`),
    INDEX `idx_ae_outcome_mod` (`outcome`, `moderation_status`),
    INDEX `idx_ae_country` (`applicant_country`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sample Seed Experiences from Moroccan Candidates (Tsinghua, Zhejiang, BLCU)
INSERT INTO `applicant_experiences` (
    `scholarship_id`, `user_id`, `application_year`, `applicant_country`, `major`, 
    `gpa_display`, `gpa_normalized_100`, `language_level`, `outcome`, 
    `interview_questions`, 
    `advice_tip`, 
    `is_anonymous`, `moderation_status`
)
SELECT 
    s.`id`, 
    1, 
    2025, 
    'Morocco', 
    'Computer Science & Artificial Intelligence', 
    '16.8/20 (Mention Très Bien)', 
    84.00, 
    'IELTS 7.5 & HSK 3', 
    'ACCEPTED', 
    '1. Explain your undergraduate capstone project in computer vision.\n2. Why study in China rather than France or Canada?\n3. How do you plan to handle research publications in your first 2 years?\n4. Can you adapt to an international laboratory environment?', 
    'Contact prospective supervisors early (October-November) with a tailored 2-page research proposal and CV. Getting a pre-admission letter makes CSC Type B almost guaranteed! Ensure your police certificate is issued within 3 months of deadline.', 
    1, 
    'APPROVED'
FROM `scholarships_scholarship` s
WHERE s.`is_active` = 1
ORDER BY s.`id` ASC
LIMIT 1;

INSERT INTO `applicant_experiences` (
    `scholarship_id`, `user_id`, `application_year`, `applicant_country`, `major`, 
    `gpa_display`, `gpa_normalized_100`, `language_level`, `outcome`, 
    `interview_questions`, 
    `advice_tip`, 
    `is_anonymous`, `moderation_status`
)
SELECT 
    s.`id`, 
    1, 
    2025, 
    'Morocco', 
    'International Business & Trade', 
    '14.5/20 (Bien)', 
    72.50, 
    'Duolingo 125 & HSK 4', 
    'ACCEPTED', 
    '1. What are the key trade dynamics between Morocco, Africa, and China under the Belt and Road Initiative?\n2. What will you do if your scholarship covers tuition and dorm but provides no flight ticket?', 
    'Highlight intercultural adaptability and trilingual capability (Arabic, French, English). Emphasize how your background bridges bilateral commerce between North Africa and China.', 
    0, 
    'APPROVED'
FROM `scholarships_scholarship` s
WHERE s.`is_active` = 1
ORDER BY s.`id` DESC
LIMIT 1;

-- -----------------------------------------------------------------------------
-- Analytical Queries: Transparency & Crowd-sourced Admission Insights
-- -----------------------------------------------------------------------------

-- Query 1: Zero-Fee Trust Watchdog - Direct Official Scholarships Filter
SELECT 
    s.`id`,
    s.`title`,
    s.`is_zero_fee`,
    s.`competition_level`,
    s.`official_portal_url`,
    s.`application_fee`,
    s.`monthly_stipend`,
    s.`stipend_currency`
FROM `scholarships_scholarship` s
WHERE s.`is_active` = 1 AND s.`is_zero_fee` = 1
ORDER BY s.`competition_level` ASC, s.`monthly_stipend` DESC;

-- Query 2: Crowd-sourced Admission Benchmarks (Average Normalized GPA & Outcome by Scholarship)
SELECT 
    s.`title` AS scholarship_title,
    ae.`applicant_country`,
    COUNT(ae.`id`) AS total_reports,
    SUM(CASE WHEN ae.`outcome` = 'ACCEPTED' THEN 1 ELSE 0 END) AS admitted_count,
    ROUND(AVG(ae.`gpa_normalized_100`), 2) AS avg_admitted_gpa_normalized_100,
    GROUP_CONCAT(DISTINCT ae.`language_level` SEPARATOR ' | ') AS typical_languages
FROM `applicant_experiences` ae
JOIN `scholarships_scholarship` s ON ae.`scholarship_id` = s.`id`
WHERE ae.`moderation_status` = 'APPROVED'
GROUP BY s.`title`, ae.`applicant_country`;

-- Query 3: ExperienceService Statistics Simulator (Per-Scholarship Aggregate Stats)
SELECT 
    s.`id` AS scholarship_id,
    s.`title` AS scholarship_title,
    COUNT(ae.`id`) AS totalReports,
    ROUND(
        (SUM(CASE WHEN ae.`outcome` = 'ACCEPTED' THEN 1 ELSE 0 END) / COUNT(ae.`id`)) * 100.0, 
        1
    ) AS acceptanceRate,
    ROUND(
        AVG(CASE WHEN ae.`outcome` = 'ACCEPTED' THEN ae.`gpa_normalized_100` ELSE NULL END), 
        1
    ) AS averageAcceptedGpa,
    SUM(CASE WHEN ae.`outcome` = 'ACCEPTED' THEN 1 ELSE 0 END) AS acceptedCount,
    SUM(CASE WHEN ae.`outcome` = 'WAITLISTED' THEN 1 ELSE 0 END) AS waitlistedCount,
    SUM(CASE WHEN ae.`outcome` = 'REJECTED' THEN 1 ELSE 0 END) AS rejectedCount
FROM `scholarships_scholarship` s
LEFT JOIN `applicant_experiences` ae 
    ON s.`id` = ae.`scholarship_id` AND ae.`moderation_status` = 'APPROVED'
WHERE s.`is_active` = 1
GROUP BY s.`id`, s.`title`
HAVING totalReports > 0
ORDER BY totalReports DESC;

-- -----------------------------------------------------------------------------
-- 9. Country Pair Checklists & Student Legalization Progress
-- -----------------------------------------------------------------------------

-- Create Country Pair Checklists Table
CREATE TABLE IF NOT EXISTS `country_pair_checklists` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `origin_country` VARCHAR(100) NOT NULL DEFAULT 'Morocco' COMMENT 'Student origin/home country (e.g. Morocco, Algeria, ALL)',
    `destination_country` VARCHAR(100) NOT NULL DEFAULT 'China' COMMENT 'Destination country of study (e.g. China)',
    `step_order` INT UNSIGNED NOT NULL DEFAULT 1 COMMENT 'Sequential roadmap step order',
    `title` VARCHAR(255) NOT NULL COMMENT 'Document or procedure title',
    `description` TEXT NULL COMMENT 'Detailed instructions, validity duration, medical checks',
    `where_to_legalize` TEXT NULL COMMENT 'Exact government offices, courts, Apostille portal, or Embassy',
    `template_download_url` VARCHAR(500) NULL COMMENT 'Official blank form template download link',
    `is_mandatory` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1 = strictly required for visa/CSC admission',
    `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    INDEX `idx_cpc_pair_order` (`origin_country`, `destination_country`, `step_order`),
    INDEX `idx_cpc_destination` (`destination_country`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create Student Checklist Progress Table
CREATE TABLE IF NOT EXISTS `student_checklist_progress` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL COMMENT 'Student user',
    `scholarship_id` INT NULL COMMENT 'Tracked scholarship application context',
    `checklist_step_id` BIGINT NOT NULL COMMENT 'Target checklist step',
    `is_completed` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '1 = marked as completed by student',
    `completed_at` DATETIME(6) NULL COMMENT 'Completion timestamp',
    `notes` TEXT NULL COMMENT 'Student notes, appointment dates, or reference numbers',
    `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT `fk_scp_user` FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_scp_scholarship` FOREIGN KEY (`scholarship_id`) REFERENCES `scholarships_scholarship` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_scp_step` FOREIGN KEY (`checklist_step_id`) REFERENCES `country_pair_checklists` (`id`) ON DELETE CASCADE,
    UNIQUE KEY `unique_user_scholarship_step_progress` (`user_id`, `scholarship_id`, `checklist_step_id`),
    INDEX `idx_scp_user_sch_comp` (`user_id`, `scholarship_id`, `is_completed`),
    INDEX `idx_scp_user_comp` (`user_id`, `is_completed`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sample Seed Steps: Morocco -> China Official Document Preparation
INSERT INTO `country_pair_checklists` (
    `origin_country`, `destination_country`, `step_order`, `title`, 
    `description`, `where_to_legalize`, `template_download_url`, `is_mandatory`
) VALUES
(
    'Morocco', 'China', 1, 
    'Formulaire d\'Examen Médical pour Étrangers (Foreigner Physical Exam)',
    'Formulaire bilingue (Anglais/Chinois) officiel de 2 pages requis par le CSC et les universités chinoises. Exige : photo d\'identité avec cachet humide à cheval, ECG, radio des poumons, sérologie (VIH, Syphilis, Hépatite B) et mention finale Fit to Study. Validité : 6 mois.',
    'Hôpital Public ou Clinique / Médecin Généraliste agréé au Maroc + Laboratoire d\'analyses. Cachet et signature obligatoires sur chaque page.',
    'https://www.campuschina.org/upload/file/20190520/20190520141938_5247.pdf',
    1
),
(
    'Morocco', 'China', 2, 
    'Casier Judiciaire & Fiche Anthropométrique (Non-Criminal Record)',
    'Attestation de casier judiciaire vierge délivrée par la DGSN ou le Ministère de la Justice, traduite en anglais par traducteur assermenté. Validité maximale : 6 mois au jour du dépôt.',
    'Commissariat Central de Police (DGSN) / Tribunal de Première Instance, puis Apostille sur le portail officiel apostille.ma ou au Tribunal.',
    'https://casierjudiciaire.justice.gov.ma/',
    1
),
(
    'Morocco', 'China', 3, 
    'Diplôme & Relevés de Notes Certifiés (Apostille Maroc)',
    'Copies certifiées conformes du Baccalauréat, Licence ou Master, accompagnées de l\'ensemble des relevés de notes semestriels traduits en anglais par un traducteur assermenté.',
    'Traducteur assermenté agréé près la Cour d\'Appel, puis légalisation par Apostille (Convention de La Haye) au Tribunal de Première Instance.',
    'https://www.apostille.ma/',
    1
),
(
    'Morocco', 'China', 4, 
    'Deux Lettres de Recommandation Académiques (Professeurs)',
    'Rédigées en anglais sur papier à en-tête officiel de l\'université marocaine d\'origine par deux Professeurs Habilités ou Professeurs de l\'Enseignement Supérieur (PES).',
    'Signées et tamponnées par les professeurs avec coordonnées académiques institutionnelles (.ac.ma ou .ma).',
    NULL,
    1
),
(
    'Morocco', 'China', 5, 
    'Projet de Recherche / Study Plan (Plan d\'Études)',
    'Projet de recherche académique dactylographié en anglais (minimum 800 mots pour Master, 1500 mots pour Doctorat) exposant le contexte, problématique, méthodologie et laboratoire ciblé.',
    'Document académique personnel signé par l\'étudiant (validation préalable recommandée par un enseignant-chercheur).',
    NULL,
    1
)
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`);

-- Sample Student Checklist Progress Seed (User ID 1)
INSERT INTO `student_checklist_progress` (`user_id`, `scholarship_id`, `checklist_step_id`, `is_completed`, `completed_at`, `notes`)
SELECT 1, s.`id`, c.`id`, 1, CURRENT_TIMESTAMP(6), 'Apostille obtenue au Tribunal de Première Instance de Casablanca'
FROM `country_pair_checklists` c
CROSS JOIN `scholarships_scholarship` s
WHERE c.`origin_country` = 'Morocco' AND c.`step_order` = 2 AND s.`is_active` = 1
LIMIT 1
ON DUPLICATE KEY UPDATE `is_completed` = VALUES(`is_completed`);

-- Analytical Query: Student Preparation Readiness by Scholarship
SELECT 
    u.`username`,
    s.`title` AS scholarship_title,
    COUNT(c.`id`) AS total_required_steps,
    SUM(CASE WHEN scp.`is_completed` = 1 THEN 1 ELSE 0 END) AS completed_steps,
    ROUND((SUM(CASE WHEN scp.`is_completed` = 1 THEN 1 ELSE 0 END) / COUNT(c.`id`)) * 100.0, 1) AS preparation_readiness_percentage,
    GROUP_CONCAT(CASE WHEN scp.`is_completed` = 0 OR scp.`is_completed` IS NULL THEN c.`title` ELSE NULL END SEPARATOR ' | ') AS pending_legalizations
FROM `country_pair_checklists` c
CROSS JOIN `auth_user` u
LEFT JOIN `scholarships_scholarship` s ON s.`is_active` = 1
LEFT JOIN `student_checklist_progress` scp 
    ON scp.`checklist_step_id` = c.`id` 
    AND scp.`user_id` = u.`id` 
    AND (scp.`scholarship_id` = s.`id` OR scp.`scholarship_id` IS NULL)
WHERE c.`origin_country` = 'Morocco' AND c.`destination_country` = 'China' AND u.`id` = 1
GROUP BY u.`username`, s.`id`, s.`title`
LIMIT 5;

SET FOREIGN_KEY_CHECKS = 1;

