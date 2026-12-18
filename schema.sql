-- ============================================================================
-- ระบบแค็ตตาล็อกสินค้าชุมชน (Community Product Catalog)
-- Database Schema & Seed Data สำหรับ MySQL 5.7+ / MariaDB 10.4+ (XAMPP)
-- Encoding: utf8mb4 (utf8mb4_unicode_ci)
-- ============================================================================

SET NAMES utf8mb4;
SET time_zone = '+07:00';

CREATE DATABASE IF NOT EXISTS `community_catalog`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `community_catalog`;

-- ลบตารางเดิมตามลำดับ Foreign Key เพื่อรองรับการรันซ้ำในสภาพแวดล้อมทดสอบ
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `product_daily_stats`;
DROP TABLE IF EXISTS `content_reports`;
DROP TABLE IF EXISTS `inquiries`;
DROP TABLE IF EXISTS `product_standards`;
DROP TABLE IF EXISTS `product_images`;
DROP TABLE IF EXISTS `products`;
DROP TABLE IF EXISTS `standards`;
DROP TABLE IF EXISTS `categories`;
DROP TABLE IF EXISTS `producers`;
DROP TABLE IF EXISTS `admins`;
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================================
-- 1. ตารางผู้ดูแลระบบ (Admins) — รองรับ FR-08, FR-10, NFR-03
-- ============================================================================
CREATE TABLE `admins` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(60) NOT NULL,
  `full_name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(120) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `failed_login_attempts` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `locked_until` DATETIME NULL DEFAULT NULL,
  `last_login_at` DATETIME NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_admins_username` (`username`),
  UNIQUE KEY `uq_admins_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 2. ตารางผู้ผลิต/กลุ่มวิสาหกิจชุมชน (Producers) — รองรับ FR-04, FR-07, FR-08, NFR-03, NFR-04
-- ============================================================================
CREATE TABLE `producers` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `phone` VARCHAR(20) NOT NULL COMMENT 'เบอร์โทรศัพท์หลัก ใช้เข้าสู่ระบบและติดต่อ (เก็บตัวเลขล้วน เช่น 0812345678)',
  `email` VARCHAR(120) NULL DEFAULT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `name_th` VARCHAR(150) NOT NULL,
  `name_en` VARCHAR(150) NULL DEFAULT NULL,
  `district` VARCHAR(80) NOT NULL DEFAULT '' COMMENT 'อำเภอ/พื้นที่ เช่น อ.สันกำแพง',
  `address_detail` VARCHAR(255) NULL DEFAULT NULL,
  `latitude` DECIMAL(9,6) NULL DEFAULT NULL,
  `longitude` DECIMAL(9,6) NULL DEFAULT NULL,
  `story_th` TEXT NULL,
  `story_en` TEXT NULL,
  `line_id` VARCHAR(60) NULL DEFAULT NULL,
  `logo_path` VARCHAR(255) NULL DEFAULT NULL,
  `cover_path` VARCHAR(255) NULL DEFAULT NULL,
  `verification_doc_path` VARCHAR(255) NULL DEFAULT NULL COMMENT 'ไฟล์หลักฐานกลุ่ม/ทะเบียนวิสาหกิจ',
  `verification_doc_name` VARCHAR(255) NULL DEFAULT NULL,
  `approval_status` ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  `reject_reason` VARCHAR(255) NULL DEFAULT NULL,
  `reviewed_by` INT UNSIGNED NULL DEFAULT NULL,
  `reviewed_at` DATETIME NULL DEFAULT NULL,
  `show_phone` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'PDPA: เปิดเผยเบอร์โทรต่อผู้ซื้อหรือไม่',
  `show_line` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'PDPA: เปิดเผย LINE ID ต่อผู้ซื้อหรือไม่',
  `show_exact_address` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'PDPA: เปิดเผยที่อยู่ละเอียดหรือไม่ (0 = แสดงเฉพาะอำเภอ)',
  `pdpa_accepted_at` DATETIME NOT NULL COMMENT 'เวลาที่ผู้ผลิตกดยอมรับนโยบาย PDPA',
  `deletion_requested_at` DATETIME NULL DEFAULT NULL COMMENT 'PDPA: เวลาที่ผู้ผลิตยื่นขอลบบัญชี',
  `last_confirmed_at` DATETIME NULL DEFAULT NULL COMMENT 'เวลาที่ยืนยันความถูกต้องข้อมูลสินค้าล่าสุด (รอบ 30 วัน)',
  `failed_login_attempts` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `locked_until` DATETIME NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_producers_phone` (`phone`),
  UNIQUE KEY `uq_producers_email` (`email`),
  KEY `idx_producers_approval` (`approval_status`),
  KEY `idx_producers_district` (`district`),
  KEY `idx_producers_reviewed_by` (`reviewed_by`),
  CONSTRAINT `fk_producers_reviewed_by`
    FOREIGN KEY (`reviewed_by`) REFERENCES `admins` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 3. ตารางหมวดหมู่สินค้า (Categories) — รองรับ FR-02, FR-08, FR-11
-- ============================================================================
CREATE TABLE `categories` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(60) NOT NULL,
  `name_th` VARCHAR(100) NOT NULL,
  `name_en` VARCHAR(100) NULL DEFAULT NULL,
  `icon` VARCHAR(50) NULL DEFAULT NULL,
  `is_visible` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_categories_slug` (`slug`),
  KEY `idx_categories_visible_sort` (`is_visible`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 4. ตารางมาตรฐานรับรอง (Standards) — รองรับ FR-02, FR-03, FR-08, FR-11
-- ============================================================================
CREATE TABLE `standards` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `code` VARCHAR(50) NOT NULL,
  `name_th` VARCHAR(100) NOT NULL,
  `name_en` VARCHAR(100) NULL DEFAULT NULL,
  `is_visible` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_standards_code` (`code`),
  KEY `idx_standards_visible` (`is_visible`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 5. ตารางสินค้า (Products) — รองรับ FR-01, FR-02, FR-03, FR-06, FR-08, FR-11, NFR-08
-- ============================================================================
CREATE TABLE `products` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `producer_id` INT UNSIGNED NOT NULL,
  `category_id` INT UNSIGNED NOT NULL,
  `slug` VARCHAR(180) NULL DEFAULT NULL COMMENT 'URL เฉพาะของสินค้าสำหรับ SEO (NFR-08)',
  `name_th` VARCHAR(180) NOT NULL,
  `name_en` VARCHAR(180) NULL DEFAULT NULL,
  `price` DECIMAL(10,2) NOT NULL,
  `original_price` DECIMAL(10,2) NULL DEFAULT NULL,
  `size_weight` VARCHAR(100) NULL DEFAULT NULL,
  `story_th` TEXT NULL,
  `story_en` TEXT NULL,
  `ingredients_th` TEXT NULL,
  `ingredients_en` TEXT NULL,
  `storage_th` TEXT NULL,
  `storage_en` TEXT NULL,
  `stock_status` ENUM('in_stock', 'out_of_stock', 'preorder') NOT NULL DEFAULT 'in_stock',
  `preorder_days` VARCHAR(60) NULL DEFAULT NULL,
  `approval_status` ENUM('draft', 'pending', 'approved', 'rejected') NOT NULL DEFAULT 'draft',
  `is_hidden` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '1 = ผู้ผลิตหรือ Admin ซ่อนชั่วคราวโดยไม่เสียสิทธิ์การอนุมัติเดิม',
  `is_best_seller` TINYINT(1) NOT NULL DEFAULT 0,
  `reject_reason` VARCHAR(255) NULL DEFAULT NULL,
  `reviewed_by` INT UNSIGNED NULL DEFAULT NULL,
  `reviewed_at` DATETIME NULL DEFAULT NULL,
  `view_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `contact_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_products_slug` (`slug`),
  KEY `idx_products_producer` (`producer_id`),
  KEY `idx_products_category` (`category_id`),
  KEY `idx_products_catalog` (`approval_status`, `is_hidden`, `created_at`),
  KEY `idx_products_price` (`price`),
  KEY `idx_products_name_th` (`name_th`),
  KEY `idx_products_reviewed_by` (`reviewed_by`),
  CONSTRAINT `chk_products_price` CHECK (`price` >= 0),
  CONSTRAINT `chk_products_original_price` CHECK (`original_price` IS NULL OR `original_price` >= 0),
  CONSTRAINT `fk_products_producer`
    FOREIGN KEY (`producer_id`) REFERENCES `producers` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_products_category`
    FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_products_reviewed_by`
    FOREIGN KEY (`reviewed_by`) REFERENCES `admins` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 6. ตารางรูปภาพสินค้า (Product Images) — รองรับ FR-03, FR-06, NFR-06
-- ============================================================================
CREATE TABLE `product_images` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `product_id` INT UNSIGNED NOT NULL,
  `image_path` VARCHAR(255) NOT NULL,
  `alt_text_th` VARCHAR(255) NOT NULL COMMENT 'NFR-06: ข้อความทดแทนภาพสำหรับผู้พิการทางสายตาและ SEO',
  `alt_text_en` VARCHAR(255) NULL DEFAULT NULL,
  `is_cover` TINYINT(1) NOT NULL DEFAULT 0,
  `sort_order` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_product_images_product` (`product_id`, `is_cover`, `sort_order`),
  CONSTRAINT `fk_product_images_product`
    FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 7. ตารางเชื่อมสินค้ากับมาตรฐานรับรอง (Product Standards M:N) — รองรับ FR-02, FR-03
-- ============================================================================
CREATE TABLE `product_standards` (
  `product_id` INT UNSIGNED NOT NULL,
  `standard_id` INT UNSIGNED NOT NULL,
  PRIMARY KEY (`product_id`, `standard_id`),
  KEY `idx_product_standards_std` (`standard_id`),
  CONSTRAINT `fk_ps_product`
    FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_ps_standard`
    FOREIGN KEY (`standard_id`) REFERENCES `standards` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 8. ตารางข้อความสอบถามสั่งซื้อ (Inquiries) — รองรับ FR-05, US-04, NFR-04
-- ============================================================================
CREATE TABLE `inquiries` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `product_id` INT UNSIGNED NOT NULL,
  `buyer_name` VARCHAR(100) NOT NULL,
  `buyer_contact` VARCHAR(100) NOT NULL COMMENT 'เบอร์โทรศัพท์หรือ LINE ID ของผู้ซื้อ',
  `quantity` SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  `target_date` DATE NULL DEFAULT NULL COMMENT 'US-04: วันที่ต้องการรับสินค้า (ไม่บังคับ)',
  `message` TEXT NULL,
  `status` ENUM('unread', 'read', 'replied') NOT NULL DEFAULT 'unread',
  `pdpa_accepted_at` DATETIME NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_inquiries_product_status` (`product_id`, `status`, `created_at`),
  CONSTRAINT `chk_inquiries_quantity` CHECK (`quantity` >= 1),
  CONSTRAINT `fk_inquiries_product`
    FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 9. ตารางรายงานเนื้อหาไม่เหมาะสม (Content Reports) — รองรับ FR-08, ความเสี่ยงข้อ 3
-- ============================================================================
CREATE TABLE `content_reports` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `product_id` INT UNSIGNED NOT NULL,
  `reason` ENUM('inaccurate_info', 'inappropriate_or_copyright', 'other') NOT NULL,
  `detail` TEXT NULL,
  `status` ENUM('open', 'hidden_product', 'dismissed') NOT NULL DEFAULT 'open',
  `resolved_by` INT UNSIGNED NULL DEFAULT NULL,
  `resolved_at` DATETIME NULL DEFAULT NULL,
  `admin_note` VARCHAR(255) NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_reports_status` (`status`, `created_at`),
  KEY `idx_reports_product` (`product_id`),
  KEY `idx_reports_resolved_by` (`resolved_by`),
  CONSTRAINT `fk_reports_product`
    FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_reports_resolved_by`
    FOREIGN KEY (`resolved_by`) REFERENCES `admins` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 10. ตารางสถิติสินค้าแบบรายวัน (Product Daily Stats) — รองรับ FR-10, US-07
-- ============================================================================
CREATE TABLE `product_daily_stats` (
  `product_id` INT UNSIGNED NOT NULL,
  `stat_date` DATE NOT NULL,
  `view_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `contact_count` INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (`product_id`, `stat_date`),
  KEY `idx_daily_stats_date` (`stat_date`),
  CONSTRAINT `fk_daily_stats_product`
    FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- ข้อมูลจำลองสำหรับทดสอบ (Seed Data)
-- สอดคล้องกับ assets/js/mock-data.js และ includes/products-data.php
-- ============================================================================

-- ผู้ดูแลระบบ (รหัสผ่านตัวอย่างแบบ bcrypt hash สำหรับ 'admin1234' เพื่อใช้ทดสอบเท่านั้น)
INSERT INTO `admins` (`id`, `username`, `full_name`, `email`, `password_hash`, `is_active`, `last_login_at`) VALUES
(1, 'admin_cdd', 'เจ้าหน้าที่พัฒนาชุมชน อำเภอตัวอย่าง', 'admin@community.local', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 1, '2026-12-02 09:00:00');

-- หมวดหมู่สินค้า 4 หมวดหลัก
INSERT INTO `categories` (`id`, `slug`, `name_th`, `name_en`, `icon`, `is_visible`, `sort_order`) VALUES
(1, 'food', 'อาหารแปรรูป', 'Processed Food', 'food', 1, 1),
(2, 'agri', 'ผลผลิตเกษตร', 'Agriculture', 'agri', 1, 2),
(3, 'craft', 'งานหัตถกรรม', 'Handicrafts', 'craft', 1, 3),
(4, 'fabric', 'ผ้าทอ', 'Woven Textiles', 'fabric', 1, 4);

-- มาตรฐานรับรอง 3 รายการเริ่มต้น
INSERT INTO `standards` (`id`, `code`, `name_th`, `name_en`, `is_visible`) VALUES
(1, 'FDA', 'อย.', 'Thai FDA', 1),
(2, 'CPS', 'มผช.', 'CPS Standard', 1),
(3, 'OTOP', 'OTOP', 'OTOP', 1);

-- กลุ่มผู้ผลิต (4 กลุ่มที่อนุมัติแล้ว + 2 กลุ่มรออนุมัติ)
-- รหัสผ่านตัวอย่างแบบ bcrypt hash สำหรับ 'demo1234' (ใช้ทดสอบเท่านั้น)
INSERT INTO `producers` (
  `id`, `phone`, `email`, `password_hash`, `name_th`, `name_en`, `district`, `address_detail`,
  `latitude`, `longitude`, `story_th`, `story_en`, `line_id`, `logo_path`, `cover_path`,
  `verification_doc_path`, `verification_doc_name`, `approval_status`, `reviewed_by`, `reviewed_at`,
  `show_phone`, `show_line`, `show_exact_address`, `pdpa_accepted_at`, `last_confirmed_at`
) VALUES
(1, '0812345678', 'bandon@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
 'กลุ่มแม่บ้านทอผ้าลายขิดบ้านดอน', 'Ban Don Khit Weaving Group', 'อ.สันกำแพง', '142 หมู่ 4 ต.ออนใต้ อ.สันกำแพง',
 18.745000, 99.124000,
 'สืบสานภูมิปัญญาการทอผ้าฝ้ายย้อมสีธรรมชาติมากว่า 30 ปี โดยแม่บ้านในชุมชน 28 ครัวเรือน ใช้เส้นใยฝ้ายเข็นมือและสีจากเปลือกไม้ท้องถิ่น',
 'Preserving natural-dyed handwoven cotton traditions for over 30 years across 28 local households.',
 '@bandoncloth', 'assets/images/producer-logo.svg', 'assets/images/prod-fabric.jpg',
 'uploads/docs/doc_pr1.jpg', 'ทะเบียนวิสาหกิจชุมชน_บ้านดอน.jpg', 'approved', 1, '2026-11-10 10:00:00',
 1, 1, 0, '2026-11-09 14:20:00', '2026-11-07 09:00:00'),

(2, '0898765432', 'baansuan@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
 'วิสาหกิจชุมชนครัวบ้านสวน', 'Baan Suan Community Kitchen', 'อ.แม่ริม', '88 หมู่ 2 ต.ริมใต้ อ.แม่ริม',
 18.913000, 98.944000,
 'แปรรูปพริกแกง น้ำพริกสมุนไพร และผลไม้อบแห้งจากผลผลิตเกษตรอินทรีย์ของสมาชิกในตำบล ไม่ใส่วัตถุกันเสีย',
 'Artisanal chili pastes and dried fruits made from local organic harvests with zero preservatives.',
 '@baansuankitchen', 'assets/images/producer-logo.svg', 'assets/images/prod-mango.jpg',
 'uploads/docs/doc_pr2.jpg', 'ทะเบียนวิสาหกิจชุมชน_ครัวบ้านสวน.jpg', 'approved', 1, '2026-11-12 11:30:00',
 1, 1, 1, '2026-11-11 09:15:00', '2026-11-28 10:00:00'),

(3, '0825551919', 'bamboo@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
 'กลุ่มจักสานไม้ไผ่หางดง', 'Hang Dong Bamboo Craft Group', 'อ.หางดง', '55 หมู่ 7 ต.น้ำแพร่ อ.หางดง',
 18.685000, 98.918000,
 'งานจักสานไม้ไผ่รมควันกันมอด ออกแบบร่วมสมัยสำหรับใช้งานในบ้านและเป็นของฝากองค์กร',
 'Smoke-cured bamboo basketry designed for modern living and corporate gifts.',
 '@hangdongbamboo', 'assets/images/producer-logo.svg', 'assets/images/prod-basket.jpg',
 'uploads/docs/doc_pr3.jpg', 'หนังสือรับรองกลุ่ม_หางดง.jpg', 'approved', 1, '2026-11-14 15:00:00',
 1, 1, 0, '2026-11-13 16:40:00', '2026-11-25 12:00:00'),

(4, '0864447788', 'thungluang@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
 'กลุ่มเกษตรอินทรีย์ทุ่งหลวง', 'Thung Luang Organic Farmers', 'อ.เมือง', '19 หมู่ 1 ต.แม่เหียะ อ.เมือง',
 18.758000, 98.938000,
 'ข้าวกล้องหอมมะลิอินทรีย์ ชาสมุนไพร และน้ำมันไพลสกัดเย็นจากเกษตรกรรุ่นใหม่ในพื้นที่',
 'Organic jasmine brown rice, herbal teas, and cold-infused plai oil from local young farmers.',
 '@thungluangfarm', 'assets/images/producer-logo.svg', 'assets/images/prod-agri.jpg',
 'uploads/docs/doc_pr4.pdf', 'ทะเบียนกลุ่มเกษตร_ทุ่งหลวง.pdf', 'approved', 1, '2026-11-15 09:45:00',
 1, 1, 0, '2026-11-14 10:10:00', '2026-12-01 08:30:00'),

(5, '0843219988', 'palan@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
 'กลุ่มวิสาหกิจขนมไทยบ้านป่าลาน', 'Ban Pa Lan Thai Desserts Group', 'อ.สันกำแพง', NULL,
 NULL, NULL,
 NULL, NULL, NULL, NULL, NULL,
 'assets/images/prod-mango.jpg', 'ทะเบียนวิสาหกิจชุมชน_บ้านป่าลาน.jpg', 'pending', NULL, NULL,
 1, 1, 0, '2026-11-30 11:00:00', NULL),

(6, '0876543321', 'maerimcotton@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
 'กลุ่มสตรีทอผ้าฝ้ายแม่ริม', 'Mae Rim Women Cotton Weaving', 'อ.แม่ริม', NULL,
 NULL, NULL,
 NULL, NULL, NULL, NULL, NULL,
 'assets/images/prod-fabric.jpg', 'หนังสือรับรองกลุ่ม_แม่ริม.png', 'pending', NULL, NULL,
 1, 0, 0, '2026-12-01 14:25:00', NULL);

-- สินค้า 9 รายการ (7 อนุมัติ, 1 รอตรวจ, 1 ไม่ผ่าน)
INSERT INTO `products` (
  `id`, `producer_id`, `category_id`, `slug`, `name_th`, `name_en`, `price`, `original_price`,
  `size_weight`, `story_th`, `story_en`, `ingredients_th`, `storage_th`,
  `stock_status`, `preorder_days`, `approval_status`, `is_hidden`, `is_best_seller`,
  `reject_reason`, `reviewed_by`, `reviewed_at`, `view_count`, `contact_count`, `created_at`
) VALUES
(1, 1, 4, 'natural-indigo-khit-cloth',
 'ผ้าทอมือลายขิดย้อมครามธรรมชาติ', 'Natural Indigo Handwoven Khit Cloth', 350.00, 420.00,
 'กว้าง 80 × ยาว 180 ซม.',
 'ทอด้วยกี่พื้นเมืองทีละเส้น ใช้ครามหมักธรรมชาติและเปลือกประดู่ ให้สัมผัสนุ่มระบายอากาศดี สืบสานลวดลายขิดดั้งเดิมจากรุ่นสู่รุ่นของแม่บ้านชุมชนบ้านดอน',
 'Handwoven on traditional looms using natural indigo dye. Soft, breathable, ideal as a shawl or gift.',
 'ฝ้ายเข็นมือ 100%, สีย้อมครามธรรมชาติ', 'ซักมือด้วยน้ำยาอ่อน ๆ ตากในที่ร่ม หลีกเลี่ยงแสงแดดจัด',
 'in_stock', NULL, 'approved', 0, 1, NULL, 1, '2026-11-28 11:00:00', 210, 18, '2026-11-28 09:00:00'),

(2, 2, 1, 'traditional-red-curry-paste',
 'น้ำพริกแกงเผ็ดสูตรโบราณ (กระปุกแก้ว)', 'Traditional Red Curry Paste (Glass Jar)', 120.00, 145.00,
 '250 กรัม',
 'โขลกด้วยครกหินสดใหม่จากพริกแห้ง ตะไคร้ ข่า และผิวมะกรูดอินทรีย์จากสวนในตำบล ไม่ใส่ผงชูรสและวัตถุกันเสีย คงความหอมเข้มข้นแบบรสมือแม่',
 'Freshly pounded organic herbs and dried chilies with no MSG or preservatives.',
 'พริกแห้ง, กระเทียม, หอมแดง, ตะไคร้, ข่า, ผิวมะกรูด, กะปิเคยแท้', 'แช่ตู้เย็นเก็บได้นาน 3 เดือน หลังเปิดควรใช้ช้อนสะอาดตัก',
 'in_stock', NULL, 'approved', 0, 1, NULL, 1, '2026-11-30 10:30:00', 165, 14, '2026-11-30 08:30:00'),

(3, 3, 3, 'bamboo-woven-handbag-cotton-lining',
 'กระเป๋าถือจักสานไม้ไผ่บุผ้าฝ้าย', 'Bamboo Woven Handbag with Cotton Lining', 490.00, 560.00,
 '28 × 22 × 12 ซม.',
 'สานละเอียดด้วยตอกไผ่สีสุกรมควันภูมิปัญญาพื้นบ้าน ป้องกันมอดและเชื้อรา บุด้านในด้วยผ้าฝ้ายทอมือพร้อมซิป ออกแบบให้ใช้งานได้จริงในชีวิตประจำวัน',
 'Finely woven smoked bamboo lined with handwoven cotton and zipper closure.',
 'ไม้ไผ่สีสุกรมควัน, ผ้าฝ้ายทอมือ, หูหิ้วถักเชือกฝ้าย', 'เก็บในที่แห้ง อากาศถ่ายเท ใช้ผ้าแห้งเช็ดทำความสะอาด',
 'preorder', 'ผลิตตามสั่ง 5–7 วัน', 'approved', 0, 1, NULL, 1, '2026-11-26 14:00:00', 152, 12, '2026-11-26 10:00:00'),

(4, 4, 2, 'organic-jasmine-brown-rice',
 'ข้าวกล้องหอมมะลิอินทรีย์แพ็คสุญญากาศ', 'Organic Jasmine Brown Rice (Vacuum Pack)', 95.00, 115.00,
 '1 กิโลกรัม',
 'ปลูกแบบเกษตรอินทรีย์ไร้สารเคมี สีใหม่ทุกสัปดาห์ด้วยโรงสีชุมชน คงคุณค่าวิตามินบีและจมูกข้าวครบถ้วน หุงนุ่มหอมกรุ่น',
 'Chemical-free organic rice freshly milled weekly to retain natural nutrients.',
 'ข้าวกล้องหอมมะลิอินทรีย์ 100%', 'เก็บในที่แห้งและพ้นแสงแดด หลังเปิดถุงควรปิดให้สนิท',
 'in_stock', NULL, 'approved', 0, 1, NULL, 1, '2026-11-25 16:00:00', 138, 9, '2026-11-25 11:00:00'),

(5, 2, 1, 'low-sugar-dehydrated-mango',
 'มะม่วงอบแห้งสูตรหวานน้อย', 'Low-Sugar Dehydrated Mango', 85.00, 100.00,
 '150 กรัม',
 'คัดมะม่วงน้ำดอกไม้สุกจากสวนในอำเภอแม่ริม อบด้วยลมร้อนอุณหภูมิต่ำ หอมหวานธรรมชาติ เนื้อนุ่มหนึบไม่แข็งกระด้าง',
 'Made from ripe Nam Dok Mai mangoes, slowly dehydrated with minimal added sugar.',
 'เนื้อมะม่วงน้ำดอกไม้ 95%, น้ำตาลทรายอ้อย 5%', 'เก็บในที่เย็นและแห้ง ปิดซิปล็อกให้สนิทหลังเปิดทาน',
 'in_stock', NULL, 'approved', 0, 0, NULL, 1, '2026-11-20 15:20:00', 140, 11, '2026-11-20 13:00:00'),

(6, 4, 2, 'herbal-phlai-balm-oil',
 'น้ำมันเหลืองสมุนไพรไพลสด', 'Herbal Phlai Balm Oil', 110.00, 130.00,
 '50 มิลลิลิตร',
 'เคี่ยวสกัดจากหัวไพลสด ขมิ้นชัน และเกล็ดสะระแหน่ตามตำรับหมอพื้นบ้าน ช่วยบรรเทาอาการปวดเมื่อยกล้ามเนื้อและวิงเวียน',
 'Infused with fresh Phlai root, turmeric, and menthol for muscle relief.',
 'ไพลสด, ขมิ้นชัน, พิมเสน, การบูร, เกล็ดสะระแหน่', 'ปิดฝาให้สนิท เก็บให้พ้นความร้อนและแสงแดด',
 'in_stock', NULL, 'approved', 0, 0, NULL, 1, '2026-11-29 13:00:00', 86, 6, '2026-11-29 09:40:00'),

(7, 1, 4, 'mangosteen-dye-cotton-scarf',
 'ผ้าพันคอฝ้ายทอมือสีเปลือกมังคุด', 'Handwoven Cotton Scarf (Mangosteen Dye)', 260.00, 310.00,
 '40 × 170 ซม.',
 'ย้อมสีธรรมชาติจากเปลือกมังคุด ได้โทนสีน้ำตาลอมม่วงอ่อนโยน ปราศจากสารเคมีอันตราย เหมาะเป็นของฝากประจำท้องถิ่น',
 'Naturally dyed with mangosteen peel for a gentle earthy tone.',
 'ผ้าฝ้ายธรรมชาติ 100%', 'ซักมือเบา ๆ และตากในที่ร่ม',
 'in_stock', NULL, 'approved', 0, 0, NULL, 1, '2026-12-01 11:15:00', 74, 5, '2026-12-01 08:20:00'),

(8, 1, 4, 'hand-embroidered-cotton-tote',
 'กระเป๋าผ้าฝ้ายปักมือลายดอกแก้ว', 'Hand-Embroidered Cotton Tote Bag', 220.00, 250.00,
 '34 × 38 ซม.',
 'กระเป๋าผ้าฝ้ายทอมือหนาพิเศษ ปักลายดอกแก้วด้วยมือ',
 'Heavyweight handwoven cotton tote with floral hand embroidery.',
 'ผ้าฝ้ายทอมือ, ด้ายปัก', 'ซักมือและรีดด้วยไฟอ่อน',
 'in_stock', NULL, 'pending', 0, 0, NULL, NULL, NULL, 15, 0, '2026-12-02 09:10:00'),

(9, 1, 3, 'woven-coaster-set-4pcs',
 'ชุดรองแก้วผ้าทอ (แพ็ค 4 ชิ้น)', 'Woven Coaster Set (4 pcs)', 150.00, 180.00,
 '10 × 10 ซม. (4 ชิ้น)',
 'ผ้าทอเศษฝ้ายนำมาเย็บเป็นแผ่นรองแก้วลายพื้นเมือง',
 'Upcycled handwoven cotton scraps crafted into coasters.',
 'ผ้าฝ้ายทอมือ', 'ซักมือได้',
 'out_of_stock', NULL, 'rejected', 0, 0,
 'รูปภาพสินค้ายังไม่ชัดเจน กรุณาถ่ายในที่สว่างเห็นลายผ้าชัดเจนขึ้น', 1, '2026-11-19 10:00:00', 0, 0, '2026-11-18 15:00:00');

-- รูปภาพสินค้า (พร้อม alt text ตาม NFR-06)
INSERT INTO `product_images` (`product_id`, `image_path`, `alt_text_th`, `alt_text_en`, `is_cover`, `sort_order`) VALUES
(1, 'assets/images/prod-fabric.jpg', 'ผ้าทอมือลายขิดย้อมครามธรรมชาติ มุมเต็มผืน', 'Full view of natural indigo handwoven Khit cloth', 1, 1),
(1, 'assets/images/prod-scarf.jpg', 'รายละเอียดเนื้อผ้าฝ้ายทอมือสีธรรมชาติ', 'Close-up texture of handwoven cotton fabric', 0, 2),
(1, 'assets/images/banner-community.jpg', 'งานหัตถกรรมและผ้าทอชุมชน', 'Community handicraft and woven textiles', 0, 3),
(2, 'assets/images/prod-food.svg', 'น้ำพริกแกงเผ็ดสูตรโบราณ บรรจุกระปุกแก้ว 250 กรัม', 'Traditional red curry paste in 250g glass jar', 1, 1),
(2, 'assets/images/banner-community.jpg', 'วัตถุดิบสมุนไพรสดจากชุมชน', 'Fresh local organic herbs', 0, 2),
(3, 'assets/images/prod-basket.jpg', 'กระเป๋าถือจักสานไม้ไผ่บุผ้าฝ้าย', 'Bamboo woven handbag with cotton lining', 1, 1),
(3, 'assets/images/prod-fabric.jpg', 'ผ้าฝ้ายทอมือสำหรับบุซับในกระเป๋า', 'Handwoven cotton lining fabric', 0, 2),
(4, 'assets/images/prod-agri.jpg', 'ข้าวกล้องหอมมะลิอินทรีย์แพ็คสุญญากาศ 1 กิโลกรัม', '1kg vacuum-packed organic jasmine brown rice', 1, 1),
(4, 'assets/images/banner-community.jpg', 'ผลผลิตเกษตรอินทรีย์กลุ่มทุ่งหลวง', 'Thung Luang organic farm produce', 0, 2),
(5, 'assets/images/prod-mango.jpg', 'มะม่วงอบแห้งสูตรหวานน้อย 150 กรัม', '150g low-sugar dehydrated mango', 1, 1),
(6, 'assets/images/prod-herb.svg', 'น้ำมันเหลืองสมุนไพรไพลสด ขวด 50 มล.', '50ml herbal Phlai balm oil bottle', 1, 1),
(7, 'assets/images/prod-scarf.jpg', 'ผ้าพันคอฝ้ายทอมือสีเปลือกมังคุด', 'Mangosteen-dyed handwoven cotton scarf', 1, 1),
(7, 'assets/images/prod-fabric.jpg', 'ลวดลายการทอฝ้ายพื้นเมือง', 'Traditional cotton weaving pattern', 0, 2),
(8, 'assets/images/prod-fabric.jpg', 'กระเป๋าผ้าฝ้ายปักมือลายดอกแก้ว', 'Hand-embroidered cotton tote bag', 1, 1),
(9, 'assets/images/prod-scarf.jpg', 'ชุดรองแก้วผ้าทอ 4 ชิ้น', '4-piece woven coaster set', 1, 1);

-- การเชื่อมสินค้ากับมาตรฐานรับรอง (1=อย., 2=มผช., 3=OTOP)
INSERT INTO `product_standards` (`product_id`, `standard_id`) VALUES
(1, 2), (1, 3),
(2, 1), (2, 3),
(3, 2), (3, 3),
(4, 1), (4, 3),
(5, 1), (5, 2),
(6, 1), (6, 3),
(7, 3),
(8, 3);

-- ข้อความสอบถามสั่งซื้อตัวอย่าง
INSERT INTO `inquiries` (`id`, `product_id`, `buyer_name`, `buyer_contact`, `quantity`, `target_date`, `message`, `status`, `pdpa_accepted_at`, `created_at`) VALUES
(1, 1, 'คุณสมชาย ใจดี', '089-111-2233', 20, '2026-12-25', 'สนใจสั่งเป็นของที่ระลึกงานสัมมนาบริษัท ต้องการห่อของขวัญด้วยครับ', 'unread', '2026-12-02 10:30:00', '2026-12-02 10:30:00'),
(2, 7, 'คุณมาลี สวยงาม', '@malee_shop', 5, '2026-12-15', 'ขอสอบถามราคาส่งสำหรับร้านของฝากค่ะ', 'replied', '2026-11-30 14:15:00', '2026-11-30 14:15:00');

-- รายงานเนื้อหาไม่เหมาะสมตัวอย่าง
INSERT INTO `content_reports` (`id`, `product_id`, `reason`, `detail`, `status`, `created_at`) VALUES
(1, 4, 'inaccurate_info', 'ผู้แจ้งระบุว่าขนาดถุงในรูปดูเหมือน 500 กรัม แต่รายละเอียดเขียน 1 กิโลกรัม', 'open', '2026-12-01 13:20:00'),
(2, 6, 'other', 'ขอให้ตรวจสอบเลขจดแจ้ง อย. ให้ชัดเจนในหน้ารายละเอียด', 'open', '2026-12-02 09:45:00');

-- สถิติรายวันตัวอย่าง (สำหรับทดสอบกราฟรายสัปดาห์/รายเดือนใน P08)
INSERT INTO `product_daily_stats` (`product_id`, `stat_date`, `view_count`, `contact_count`) VALUES
(1, '2026-11-26', 25, 2),
(1, '2026-11-27', 31, 3),
(1, '2026-11-28', 42, 4),
(1, '2026-11-29', 28, 2),
(1, '2026-11-30', 36, 3),
(1, '2026-12-01', 26, 2),
(1, '2026-12-02', 22, 2),
(7, '2026-12-01', 39, 3),
(7, '2026-12-02', 35, 2);
