# เอกสารออกแบบฐานข้อมูล: ระบบแค็ตตาล็อกสินค้าชุมชน (DATABASE.md)

> **อ้างอิง:** [Requirements (1).md](docs/%E0%B8%A3%E0%B8%B1%E0%B8%87%E0%B8%AA%E0%B8%B4%E0%B8%A1%E0%B8%B2%20%E0%B8%A3%E0%B8%B1%E0%B8%81%E0%B8%94%E0%B8%B3Requirements%20(1).md), [Design (2).md](docs/Design%20(2).md), [mock-data.js](assets/js/mock-data.js), [products-data.php](includes/products-data.php)  
> **ไฟล์สคริปต์ SQL:** [schema.sql](schema.sql)  
> **DBMS เป้าหมาย:** MySQL 5.7+ / MariaDB 10.4+ (รองรับ XAMPP) • **Engine:** `InnoDB` • **Charset:** `utf8mb4` (`utf8mb4_unicode_ci`)

---

## 1. การวิเคราะห์ข้อมูลที่ระบบจำเป็นต้องจัดเก็บ และสมมติฐานการออกแบบ

### 1.1 ขอบเขตข้อมูลที่ต้องจัดเก็บ (ตาม Requirements MVP)
ระบบเป็น **"แค็ตตาล็อกออนไลน์สินค้าชุมชน"** ให้ผู้ซื้อค้นหาและติดต่อสั่งซื้อกับผู้ผลิตโดยตรงผ่าน LINE, โทรศัพท์ หรือฟอร์มสอบถาม โดยมี Admin ตรวจสอบและอนุมัติผู้ผลิต/สินค้าก่อนเผยแพร่ ข้อมูลที่ระบบจำเป็นต้องจัดเก็บจึงแบ่งออกเป็น 5 กลุ่มหลัก ดังนี้:

1. **ข้อมูลบัญชีและสิทธิ์ผู้ใช้งาน (RBAC):** ข้อมูลผู้ดูแลระบบ (`admins`) และข้อมูลกลุ่มผู้ผลิตชุมชน (`producers`) พร้อมสถานะการอนุมัติ หลักฐานยืนยันตัวตน และการจำกัดการเข้าสู่ระบบผิดพลาด (NFR-03)
2. **ข้อมูลหลักสำหรับจัดหมวดหมู่และมาตรฐาน (Master Data):** หมวดหมู่สินค้า (`categories`) และมาตรฐานรับรอง เช่น อย., มผช., OTOP (`standards`) ที่ Admin เพิ่ม/ซ่อนได้ (FR-02, FR-08)
3. **ข้อมูลสินค้าและสื่อประกอบ (Catalog):** รายละเอียดสินค้า 2 ภาษา ไทย/อังกฤษ (`products`), รูปภาพหลายภาพพร้อมคำอธิบายภาพ Alt Text (`product_images`) และความสัมพันธ์กับมาตรฐานรับรอง (`product_standards`)
4. **ข้อมูลการติดต่อและตรวจสอบเนื้อหา (Interaction & Moderation):** ข้อความสอบถามสั่งซื้อพร้อมความยินยอม PDPA (`inquiries`) และรายงานเนื้อหาไม่เหมาะสม (`content_reports`)
5. **ข้อมูลสถิติเพื่อการวางแผนและรายงาน (Analytics):** ยอดเข้าชมและยอดคลิกติดต่อแบบรายวัน (`product_daily_stats`) เพื่อแสดงกราฟรายสัปดาห์/รายเดือนและส่งออก CSV (FR-10, US-07, US-09)

### 1.2 สมมติฐานและขอบเขตที่ตัดออก (Assumptions & Out-of-Scope)
เพื่อให้ฐานข้อมูลขนาดกะทัดรัด เหมาะกับโปรเจกต์ขนาดเล็กบน XAMPP และ **ไม่สร้างตารางเกินขอบเขต Requirements** จึงกำหนดสมมติฐานจากเอกสาร Requirements และ Design ดังนี้:

| ประเด็น | สมมติฐาน / การตัดสินใจออกแบบ | อ้างอิง |
|---|---|---|
| **ไม่มีตะกร้าและการชำระเงิน** | ไม่สร้างตาราง `carts`, `orders`, `payments` หรือ `shipments` เพราะ MVP เป็นแค็ตตาล็อกและติดต่อซื้อโดยตรง | Requirements หัวข้อ 1, 6 |
| **ผู้ซื้อไม่ต้องสมัครสมาชิก** | ไม่สร้างตาราง `buyers` หรือ `favorites` โดยรายการโปรด (FR-09) เก็บใน `localStorage` ของเบราว์เซอร์ผู้ซื้อตามที่กำหนดใน `Design (2).md` (ข้อ 1.5 #1) และ `assets/js/state.js` | Design 1.5 #1, `state.js` |
| **การล็อกอินของผู้ผลิต** | ใช้ `phone` + `password_hash` (และรองรับ `email` เป็นทางเลือก) ตามหน้า P01/P02 ในต้นแบบ หากภายหลังต้องการระบบ OTP/รีเซ็ตรหัสผ่าน สามารถใช้ Session/OTP ชั่วคราวหรือเพิ่มคอลัมน์ Token ได้โดยไม่กระทบโครงสร้างหลัก | Design 1.5 #6, `views-producer.js` |
| **การแจ้งเตือนยืนยันข้อมูลทุก 30 วัน** | ใช้คอลัมน์ `producers.last_confirmed_at` แทนการสร้างตารางแจ้งเตือนแยก เพื่อลดจำนวนตารางและ Query หาผู้ผลิตที่ครบกำหนด 30 วันได้ทันที | Requirements หัวข้อ 8, Design P04 |
| **Charset สำหรับ XAMPP** | ใช้ `utf8mb4_unicode_ci` แทน `utf8mb4_0900_ai_ci` เพื่อให้รันได้ทั้งบน MariaDB 10.4 (XAMPP) และ MySQL 8.0 โดยไม่เกิด Error | XAMPP Compatibility |

---

## 2. Entity และ Attribute ของระบบ (ทั้งหมด 10 ตาราง)

| # | Entity (Table) | หน้าที่หลักในระบบ | Attributes สำคัญ |
|---|---|---|---|
| 1 | `admins` | เก็บข้อมูลผู้ดูแลระบบ (เจ้าหน้าที่พัฒนาชุมชน) | `id`, `username`, `full_name`, `email`, `password_hash`, `is_active`, `failed_login_attempts`, `locked_until`, `last_login_at`, `created_at`, `updated_at` |
| 2 | `producers` | เก็บข้อมูลผู้ผลิต/วิสาหกิจชุมชน เอกสารยืนยัน และสิทธิ์ PDPA | `id`, `phone`, `email`, `password_hash`, `name_th`, `name_en`, `district`, `address_detail`, `latitude`, `longitude`, `story_th`, `story_en`, `line_id`, `logo_path`, `cover_path`, `verification_doc_path`, `verification_doc_name`, `approval_status`, `reject_reason`, `reviewed_by`, `reviewed_at`, `show_phone`, `show_line`, `show_exact_address`, `pdpa_accepted_at`, `deletion_requested_at`, `last_confirmed_at`, `failed_login_attempts`, `locked_until`, `created_at`, `updated_at` |
| 3 | `categories` | เก็บหมวดหมู่สินค้า (อาหาร เกษตร หัตถกรรม ผ้าทอ ฯลฯ) | `id`, `slug`, `name_th`, `name_en`, `icon`, `is_visible`, `sort_order`, `created_at` |
| 4 | `standards` | เก็บมาตรฐานรับรองสินค้า (อย., มผช., OTOP ฯลฯ) | `id`, `code`, `name_th`, `name_en`, `is_visible`, `created_at` |
| 5 | `products` | เก็บรายละเอียดสินค้าชุมชน ราคา สถานะ และยอดรวม | `id`, `producer_id`, `category_id`, `slug`, `name_th`, `name_en`, `price`, `original_price`, `size_weight`, `story_th`, `story_en`, `ingredients_th`, `ingredients_en`, `storage_th`, `storage_en`, `stock_status`, `preorder_days`, `approval_status`, `is_hidden`, `is_best_seller`, `reject_reason`, `reviewed_by`, `reviewed_at`, `view_count`, `contact_count`, `created_at`, `updated_at` |
| 6 | `product_images` | เก็บภาพสินค้าหลายภาพต่อ 1 สินค้า พร้อม Alt Text | `id`, `product_id`, `image_path`, `alt_text_th`, `alt_text_en`, `is_cover`, `sort_order`, `created_at` |
| 7 | `product_standards` | ตารางเชื่อมความสัมพันธ์ M:N ระหว่างสินค้ากับมาตรฐาน | `product_id`, `standard_id` |
| 8 | `inquiries` | เก็บข้อความสอบถามสั่งซื้อจากผู้ซื้อถึงผู้ผลิต | `id`, `product_id`, `buyer_name`, `buyer_contact`, `quantity`, `target_date`, `message`, `status`, `pdpa_accepted_at`, `created_at`, `updated_at` |
| 9 | `content_reports` | เก็บรายงานเนื้อหาไม่เหมาะสมจากผู้ซื้อให้ Admin ตรวจ | `id`, `product_id`, `reason`, `detail`, `status`, `resolved_by`, `resolved_at`, `admin_note`, `created_at` |
| 10 | `product_daily_stats` | สรุปยอดเข้าชมและยอดคลิกติดต่อแบบรายวัน | `product_id`, `stat_date`, `view_count`, `contact_count` |

---

## 3. ER Diagram

```mermaid
erDiagram
    admins ||--o{ producers : "reviews (reviewed_by)"
    admins ||--o{ products : "reviews (reviewed_by)"
    admins ||--o{ content_reports : "resolves (resolved_by)"

    producers ||--o{ products : "owns (producer_id)"
    categories ||--o{ products : "classifies (category_id)"

    products ||--o{ product_images : "has (product_id)"
    products ||--o{ product_standards : "tagged_with"
    standards ||--o{ product_standards : "applied_to"

    products ||--o{ inquiries : "receives (product_id)"
    products ||--o{ content_reports : "reported_in (product_id)"
    products ||--o{ product_daily_stats : "tracks_daily (product_id)"

    admins {
        int id PK
        varchar username UK
        varchar full_name
        varchar email UK
        varchar password_hash
        tinyint is_active
        tinyint failed_login_attempts
        datetime locked_until
        datetime last_login_at
    }

    producers {
        int id PK
        varchar phone UK
        varchar email UK
        varchar password_hash
        varchar name_th
        varchar name_en
        varchar district
        decimal latitude
        decimal longitude
        enum approval_status
        int reviewed_by FK
        tinyint show_phone
        tinyint show_line
        tinyint show_exact_address
        datetime pdpa_accepted_at
        datetime last_confirmed_at
    }

    categories {
        int id PK
        varchar slug UK
        varchar name_th
        varchar name_en
        varchar icon
        tinyint is_visible
        smallint sort_order
    }

    standards {
        int id PK
        varchar code UK
        varchar name_th
        varchar name_en
        tinyint is_visible
    }

    products {
        int id PK
        int producer_id FK
        int category_id FK
        varchar slug UK
        varchar name_th
        varchar name_en
        decimal price
        decimal original_price
        enum stock_status
        enum approval_status
        tinyint is_hidden
        tinyint is_best_seller
        int reviewed_by FK
        int view_count
        int contact_count
    }

    product_images {
        int id PK
        int product_id FK
        varchar image_path
        varchar alt_text_th
        varchar alt_text_en
        tinyint is_cover
        tinyint sort_order
    }

    product_standards {
        int product_id PK,FK
        int standard_id PK,FK
    }

    inquiries {
        int id PK
        int product_id FK
        varchar buyer_name
        varchar buyer_contact
        smallint quantity
        date target_date
        text message
        enum status
        datetime pdpa_accepted_at
    }

    content_reports {
        int id PK
        int product_id FK
        enum reason
        text detail
        enum status
        int resolved_by FK
        datetime resolved_at
    }

    product_daily_stats {
        int product_id PK,FK
        date stat_date PK
        int view_count
        int contact_count
    }
```

---

## 4. Database Schema, Data Type, Primary Key และ Foreign Key

### 4.1 รายละเอียดตารางทั้งหมด

#### 1) `admins`
| คอลัมน์ | Data Type | Null | Default / Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `INT UNSIGNED` | NO | `PK, AUTO_INCREMENT` | รหัสผู้ดูแลระบบ |
| `username` | `VARCHAR(60)` | NO | `UNIQUE` | ชื่อผู้ใช้สำหรับเข้าสู่ระบบ |
| `full_name` | `VARCHAR(120)` | NO | — | ชื่อ-นามสกุลเจ้าหน้าที่ |
| `email` | `VARCHAR(120)` | NO | `UNIQUE` | อีเมลติดต่อ |
| `password_hash` | `VARCHAR(255)` | NO | — | รหัสผ่านแบบ Hash (NFR-03) |
| `is_active` | `TINYINT(1)` | NO | `1` | สถานะเปิดใช้งานบัญชี (`1=ใช้งาน, 0=ระงับ`) |
| `failed_login_attempts` | `TINYINT UNSIGNED` | NO | `0` | นับครั้งที่ล็อกอินผิด (NFR-03) |
| `locked_until` | `DATETIME` | YES | `NULL` | เวลาปลดล็อกบัญชีชั่วคราว |
| `last_login_at` | `DATETIME` | YES | `NULL` | เวลาเข้าสู่ระบบล่าสุด |
| `created_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | วันที่สร้างบัญชี |
| `updated_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP ON UPDATE` | วันที่แก้ไขล่าสุด |

#### 2) `producers`
| คอลัมน์ | Data Type | Null | Default / Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `INT UNSIGNED` | NO | `PK, AUTO_INCREMENT` | รหัสผู้ผลิต/กลุ่มชุมชน |
| `phone` | `VARCHAR(20)` | NO | `UNIQUE` | เบอร์โทรศัพท์หลัก (ใช้ล็อกอินและติดต่อ) |
| `email` | `VARCHAR(120)` | YES | `UNIQUE` | อีเมล (ไม่บังคับตอนสมัคร) |
| `password_hash` | `VARCHAR(255)` | NO | — | รหัสผ่านแบบ Hash |
| `name_th` | `VARCHAR(150)` | NO | — | ชื่อกลุ่ม/ร้านค้า (ภาษาไทย) |
| `name_en` | `VARCHAR(150)` | YES | `NULL` | ชื่อกลุ่ม/ร้านค้า (ภาษาอังกฤษ) |
| `district` | `VARCHAR(80)` | NO | `''` / `INDEX` | อำเภอ/พื้นที่สำหรับกรอง (FR-02) และรายงาน (A06) |
| `address_detail` | `VARCHAR(255)` | YES | `NULL` | ที่อยู่ละเอียด (แสดงเมื่อ `show_exact_address = 1`) |
| `latitude` | `DECIMAL(9,6)` | YES | `NULL` | พิกัดละติจูดสำหรับแผนที่ (FR-04) |
| `longitude` | `DECIMAL(9,6)` | YES | `NULL` | พิกัดลองจิจูดสำหรับแผนที่ (FR-04) |
| `story_th` | `TEXT` | YES | `NULL` | เรื่องราวกลุ่มผู้ผลิต (ภาษาไทย) |
| `story_en` | `TEXT` | YES | `NULL` | เรื่องราวกลุ่มผู้ผลิต (ภาษาอังกฤษ) |
| `line_id` | `VARCHAR(60)` | YES | `NULL` | LINE ID สำหรับติดต่อซื้อ |
| `logo_path` | `VARCHAR(255)` | YES | `NULL` | พาธไฟล์รูปโลโก้กลุ่ม |
| `cover_path` | `VARCHAR(255)` | YES | `NULL` | พาธไฟล์รูปภาพปกกลุ่ม |
| `verification_doc_path` | `VARCHAR(255)` | YES | `NULL` | พาธไฟล์เอกสารยืนยันกลุ่ม/ทะเบียน (FR-07) |
| `verification_doc_name` | `VARCHAR(255)` | YES | `NULL` | ชื่อไฟล์ต้นฉบับสำหรับแสดงในหน้า A03 |
| `approval_status` | `ENUM('pending','approved','rejected')` | NO | `'pending'` / `INDEX` | สถานะการอนุมัติบัญชีผู้ผลิต |
| `reject_reason` | `VARCHAR(255)` | YES | `NULL` | เหตุผลเมื่อ Admin ปฏิเสธ (FR-08) |
| `reviewed_by` | `INT UNSIGNED` | YES | `FK -> admins.id` | ผู้ดูแลที่ตรวจสอบล่าสุด |
| `reviewed_at` | `DATETIME` | YES | `NULL` | เวลาที่ตรวจสอบล่าสุด |
| `show_phone` | `TINYINT(1)` | NO | `1` | PDPA: เปิดเผยเบอร์โทรหรือไม่ |
| `show_line` | `TINYINT(1)` | NO | `1` | PDPA: เปิดเผย LINE ID หรือไม่ |
| `show_exact_address` | `TINYINT(1)` | NO | `0` | PDPA: เปิดเผยที่อยู่ละเอียดหรือไม่ |
| `pdpa_accepted_at` | `DATETIME` | NO | — | เวลาที่ยินยอมนโยบาย PDPA |
| `deletion_requested_at` | `DATETIME` | YES | `NULL` | เวลาที่ยื่นขอลบบัญชี (NFR-04) |
| `last_confirmed_at` | `DATETIME` | YES | `NULL` | เวลายืนยันความถูกต้องข้อมูลรอบ 30 วัน |
| `failed_login_attempts` | `TINYINT UNSIGNED` | NO | `0` | นับครั้งที่ล็อกอินผิด |
| `locked_until` | `DATETIME` | YES | `NULL` | เวลาปลดล็อกบัญชีชั่วคราว |
| `created_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | วันที่สมัคร |
| `updated_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP ON UPDATE` | วันที่อัปเดตล่าสุด |

#### 3) `categories`
| คอลัมน์ | Data Type | Null | Default / Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `INT UNSIGNED` | NO | `PK, AUTO_INCREMENT` | รหัสหมวดหมู่ |
| `slug` | `VARCHAR(60)` | NO | `UNIQUE` | รหัสอ้างอิงใน URL (เช่น `food`, `fabric`) |
| `name_th` | `VARCHAR(100)` | NO | — | ชื่อหมวดหมู่ (ไทย) |
| `name_en` | `VARCHAR(100)` | YES | `NULL` | ชื่อหมวดหมู่ (อังกฤษ) |
| `icon` | `VARCHAR(50)` | YES | `NULL` | ชื่อไอคอนหรือสัญลักษณ์ |
| `is_visible` | `TINYINT(1)` | NO | `1` | แสดง/ซ่อนหมวดหมู่ (A05) |
| `sort_order` | `SMALLINT UNSIGNED` | NO | `0` | ลำดับการแสดงผล |
| `created_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | วันที่สร้าง |

#### 4) `standards`
| คอลัมน์ | Data Type | Null | Default / Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `INT UNSIGNED` | NO | `PK, AUTO_INCREMENT` | รหัสมาตรฐาน |
| `code` | `VARCHAR(50)` | NO | `UNIQUE` | โค้ดมาตรฐาน (เช่น `FDA`, `CPS`, `OTOP`) |
| `name_th` | `VARCHAR(100)` | NO | — | ชื่อมาตรฐาน (ไทย) เช่น `อย.`, `มผช.` |
| `name_en` | `VARCHAR(100)` | YES | `NULL` | ชื่อมาตรฐาน (อังกฤษ) |
| `is_visible` | `TINYINT(1)` | NO | `1` | แสดง/ซ่อนตัวเลือกมาตรฐาน (A05) |
| `created_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | วันที่สร้าง |

#### 5) `products`
| คอลัมน์ | Data Type | Null | Default / Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `INT UNSIGNED` | NO | `PK, AUTO_INCREMENT` | รหัสสินค้า |
| `producer_id` | `INT UNSIGNED` | NO | `FK -> producers.id` | รหัสผู้ผลิตเจ้าของสินค้า |
| `category_id` | `INT UNSIGNED` | NO | `FK -> categories.id` | รหัสหมวดหมู่สินค้า |
| `slug` | `VARCHAR(180)` | YES | `UNIQUE` | URL เฉพาะของสินค้าสำหรับ SEO (NFR-08) |
| `name_th` | `VARCHAR(180)` | NO | `INDEX` | ชื่อสินค้า (ไทย) |
| `name_en` | `VARCHAR(180)` | YES | `NULL` | ชื่อสินค้า (อังกฤษ) |
| `price` | `DECIMAL(10,2)` | NO | `INDEX` | ราคาขาย (บาท) ต้อง >= 0 |
| `original_price` | `DECIMAL(10,2)` | YES | `NULL` | ราคาปกติก่อนลด (ถ้ามี) |
| `size_weight` | `VARCHAR(100)` | YES | `NULL` | ขนาด/น้ำหนัก/ปริมาณสุทธิ |
| `story_th` | `TEXT` | YES | `NULL` | เรื่องราว/คำอธิบายสินค้า (ไทย) |
| `story_en` | `TEXT` | YES | `NULL` | เรื่องราว/คำอธิบายสินค้า (อังกฤษ) |
| `ingredients_th` | `TEXT` | YES | `NULL` | ส่วนประกอบ/วัสดุ (ไทย) |
| `ingredients_en` | `TEXT` | YES | `NULL` | ส่วนประกอบ/วัสดุ (อังกฤษ) |
| `storage_th` | `TEXT` | YES | `NULL` | วิธีเก็บรักษา/ดูแลรักษา (ไทย) |
| `storage_en` | `TEXT` | YES | `NULL` | วิธีเก็บรักษา/ดูแลรักษา (อังกฤษ) |
| `stock_status` | `ENUM('in_stock','out_of_stock','preorder')` | NO | `'in_stock'` | สถานะสต็อก (เปลี่ยนใน 1 กดตาม US-06) |
| `preorder_days` | `VARCHAR(60)` | YES | `NULL` | ระยะเวลาผลิตกรณีพรีออเดอร์ |
| `approval_status` | `ENUM('draft','pending','approved','rejected')` | NO | `'draft'` | สถานะฉบับร่าง/การอนุมัติ |
| `is_hidden` | `TINYINT(1)` | NO | `0` | ซ่อนชั่วคราวโดยผู้ผลิตหรือ Admin |
| `is_best_seller` | `TINYINT(1)` | NO | `0` | แสดงเป็นสินค้าแนะนำ/ขายดีหน้าแรก |
| `reject_reason` | `VARCHAR(255)` | YES | `NULL` | เหตุผลที่ไม่ผ่านการอนุมัติ |
| `reviewed_by` | `INT UNSIGNED` | YES | `FK -> admins.id` | Admin ที่ตรวจสอบล่าสุด |
| `reviewed_at` | `DATETIME` | YES | `NULL` | เวลาที่ตรวจสอบล่าสุด |
| `view_count` | `INT UNSIGNED` | NO | `0` | ยอดเข้าชมสะสม |
| `contact_count` | `INT UNSIGNED` | NO | `0` | ยอดติดต่อสะสม |
| `created_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | วันที่เพิ่มสินค้า |
| `updated_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP ON UPDATE` | วันที่แก้ไขล่าสุด |

#### 6) `product_images`
| คอลัมน์ | Data Type | Null | Default / Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `INT UNSIGNED` | NO | `PK, AUTO_INCREMENT` | รหัสรูปภาพ |
| `product_id` | `INT UNSIGNED` | NO | `FK -> products.id` | รหัสสินค้า |
| `image_path` | `VARCHAR(255)` | NO | — | พาธไฟล์ภาพที่บีบอัดแล้ว |
| `alt_text_th` | `VARCHAR(255)` | NO | — | ข้อความทดแทนภาพ (ไทย) ตาม NFR-06 |
| `alt_text_en` | `VARCHAR(255)` | YES | `NULL` | ข้อความทดแทนภาพ (อังกฤษ) |
| `is_cover` | `TINYINT(1)` | NO | `0` | `1 = รูปหน้าปกสินค้า` |
| `sort_order` | `TINYINT UNSIGNED` | NO | `0` | ลำดับรูป (1–5 รูปตาม P06) |
| `created_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | วันที่อัปโหลด |

#### 7) `product_standards`
| คอลัมน์ | Data Type | Null | Default / Key | คำอธิบาย |
|---|---|---|---|---|
| `product_id` | `INT UNSIGNED` | NO | `PK, FK -> products.id` | รหัสสินค้า |
| `standard_id` | `INT UNSIGNED` | NO | `PK, FK -> standards.id` | รหัสมาตรฐานรับรอง |

#### 8) `inquiries`
| คอลัมน์ | Data Type | Null | Default / Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `INT UNSIGNED` | NO | `PK, AUTO_INCREMENT` | รหัสข้อความสอบถาม |
| `product_id` | `INT UNSIGNED` | NO | `FK -> products.id` | สินค้าที่สอบถาม (เชื่อมถึงผู้ผลิตผ่าน `products.producer_id`) |
| `buyer_name` | `VARCHAR(100)` | NO | — | ชื่อผู้สอบถาม/ผู้ซื้อ |
| `buyer_contact` | `VARCHAR(100)` | NO | — | เบอร์โทรหรือ LINE ID |
| `quantity` | `SMALLINT UNSIGNED` | NO | `1` | จำนวนที่ต้องการสั่ง (ต้อง >= 1) |
| `target_date` | `DATE` | YES | `NULL` | วันที่ต้องการรับสินค้า (ไม่บังคับ) |
| `message` | `TEXT` | YES | `NULL` | ข้อความเพิ่มเติมถึงผู้ผลิต |
| `status` | `ENUM('unread','read','replied')` | NO | `'unread'` | สถานะการอ่าน/ตอบกลับของผู้ผลิต (P07) |
| `pdpa_accepted_at` | `DATETIME` | NO | — | เวลาที่ผู้ซื้อติ๊กยินยอม PDPA (NFR-04) |
| `created_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | เวลาที่ส่งข้อความ |
| `updated_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP ON UPDATE` | เวลาที่เปลี่ยนสถานะล่าสุด |

#### 9) `content_reports`
| คอลัมน์ | Data Type | Null | Default / Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `INT UNSIGNED` | NO | `PK, AUTO_INCREMENT` | รหัสรายงานเนื้อหา |
| `product_id` | `INT UNSIGNED` | NO | `FK -> products.id` | สินค้าที่ถูกรายงาน |
| `reason` | `ENUM('inaccurate_info','inappropriate_or_copyright','other')` | NO | — | เหตุผลหลักที่รายงาน (B07) |
| `detail` | `TEXT` | YES | `NULL` | รายละเอียดเพิ่มเติมจากผู้แจ้ง |
| `status` | `ENUM('open','hidden_product','dismissed')` | NO | `'open'` | สถานะการจัดการโดย Admin (A04) |
| `resolved_by` | `INT UNSIGNED` | YES | `FK -> admins.id` | Admin ที่ปิดเรื่อง |
| `resolved_at` | `DATETIME` | YES | `NULL` | เวลาที่ปิดเรื่อง |
| `admin_note` | `VARCHAR(255)` | YES | `NULL` | บันทึกเพิ่มเติมของ Admin |
| `created_at` | `DATETIME` | NO | `CURRENT_TIMESTAMP` | เวลาที่แจ้งรายงาน |

#### 10) `product_daily_stats`
| คอลัมน์ | Data Type | Null | Default / Key | คำอธิบาย |
|---|---|---|---|---|
| `product_id` | `INT UNSIGNED` | NO | `PK, FK -> products.id` | รหัสสินค้า |
| `stat_date` | `DATE` | NO | `PK` | วันที่เก็บสถิติ |
| `view_count` | `INT UNSIGNED` | NO | `0` | จำนวนเข้าชมในวันนั้น |
| `contact_count` | `INT UNSIGNED` | NO | `0` | จำนวนกดติดต่อ/ส่งฟอร์มในวันนั้น |

---

## 5. เหตุผลของการออกแบบ (Design Rationale)

1. **แยกตาราง `admins` กับ `producers` แทนการรวมเป็น `users` ตารางเดียว**  
   - ผู้ดูแลระบบมีคอลัมน์เฉพาะไม่กี่คอลัมน์ ขณะที่ผู้ผลิตมีข้อมูลโปรไฟล์ชุมชน เอกสารยืนยัน และค่า PDPA กว่า 15 คอลัมน์ การแยกตารางทำให้ไม่มีค่า `NULL` ฟุ่มเฟือย และทำให้ Foreign Key (`reviewed_by`, `resolved_by`) ชี้ไปที่ `admins` ได้อย่างปลอดภัยโดยไม่ต้องเขียนเงื่อนไขตรวจ Role เพิ่ม
2. **แยก `approval_status` ออกจาก `is_hidden` ในตาราง `products`**  
   - สินค้าที่ผ่านการอนุมัติแล้ว (`approved`) เมื่อผู้ผลิตกดซ่อนชั่วคราวหรือ Admin สั่งซ่อนจากรายงาน หากนำไปเขียนทับ `approval_status = 'hidden'` จะทำให้เสียประวัติว่าสินค้าเคยผ่านอนุมัติแล้ว การใช้ `is_hidden TINYINT(1)` แยกต่างหากทำให้สามารถกดแสดงกลับได้ทันทีโดยไม่ต้องส่งตรวจซ้ำ
3. **Normalized ถึงระดับ 3NF (Third Normal Form)**  
   - **รูปภาพ (`product_images`)** แยกเป็น 1:N เพื่อรองรับสูงสุด 5 รูปและบังคับให้ทุกรูปมี `alt_text_th` (NFR-06) ไม่เก็บเป็น CSV หรือ JSON array ที่ค้นหา/แก้ไขลำดับยาก  
   - **มาตรฐาน (`standards` + `product_standards`)** แยกเป็น M:N เพื่อรองรับการเพิ่มมาตรฐานใหม่ในหน้า A05 และการกรองแบบหลายตัวเลือกในหน้า B03 ได้รวดเร็วด้วย JOIN + Index  
   - **สอบถาม (`inquiries`)** ไม่เก็บ `producer_id` ซ้ำซ้อน เพราะ `product_id` ระบุตัว `producer_id` ผ่าน `products` อยู่แล้ว ป้องกันข้อมูลผู้ผลิตไม่ตรงกัน (Transitive Dependency)
4. **เลือกใช้ `product_daily_stats` แบบสรุปรายวันแทนการเก็บ Raw Hit Log**  
   - US-07 ต้องการกราฟสถิติรายสัปดาห์และรายเดือน หากเก็บเป็น Log ทุกการเปิดหน้าเว็บ ฐานข้อมูลจะโตเร็วมากบนโฮสติ้งขนาดเล็ก การใช้ตารางสรุปรายวันด้วย PK `(product_id, stat_date)` และอัปเดตแบบ `INSERT ... ON DUPLICATE KEY UPDATE` ช่วยให้ข้อมูลมีขนาดเล็กมากและ Query สร้างกราฟใน P08 ได้ทันที
5. **การกำหนดกฎ Referential Integrity (`ON DELETE`)**  
   - `products.producer_id -> producers.id` ใช้ `ON DELETE CASCADE` เพื่อรองรับสิทธิ์การขอลบบัญชีและข้อมูลทั้งหมดตาม PDPA (NFR-04)  
   - `products.category_id -> categories.id` ใช้ `ON DELETE RESTRICT` เพื่อป้องกันการลบหมวดหมู่ที่ยังมีสินค้าใช้งานอยู่ (ให้ Admin ใช้การซ่อน `is_visible = 0` แทน)  
   - คอลัมน์อ้างอิง Admin (`reviewed_by`, `resolved_by`) ใช้ `ON DELETE SET NULL` เพื่อรักษาประวัติสินค้า/ผู้ผลิต/รายงานไว้แม้ลบบัญชีเจ้าหน้าที่เดิมออก
6. **Index ที่ออกแบบไว้รองรับการใช้งานจริง**  
   - Composite Index `idx_products_catalog (approval_status, is_hidden, created_at)` ช่วย Query หน้าแรกและหน้าค้นหา (B01, B02) ที่ต้องดึงเฉพาะ `approval_status = 'approved' AND is_hidden = 0` เรียงจากใหม่ไปเก่าได้เร็วตามเกณฑ์ NFR-05 (โหลด ≤ 3 วินาที)

---

## 6. การติดตั้งและทดสอบบน XAMPP (MySQL / MariaDB)

1. เปิด **XAMPP Control Panel** แล้วกด **Start** ที่โมดูล **Apache** และ **MySQL**
2. นำเข้าไฟล์ [schema.sql](schema.sql) ด้วยวิธีใดวิธีหนึ่ง:
   - **ผ่าน phpMyAdmin:** เข้า `http://localhost/phpmyadmin` → แท็บ **Import** → เลือกไฟล์ `schema.sql` → กด **Import**
   - **ผ่าน Command Line (PowerShell / CMD):**
     ```powershell
     C:\xampp\mysql\bin\mysql.exe -u root < C:\xampp\htdocs\rangsima-mba\schema.sql
     ```
3. ตัวอย่าง Query ทดสอบหลังนำเข้าข้อมูลจำลอง:
   - **ดึงสินค้าที่เผยแพร่พร้อมชื่อผู้ผลิตและหมวดหมู่ (B02):**
     ```sql
     SELECT p.id, p.name_th, p.price, p.stock_status, c.name_th AS category_name, pr.name_th AS producer_name, pr.district
     FROM products p
     JOIN categories c ON p.category_id = c.id
     JOIN producers pr ON p.producer_id = pr.id
     WHERE p.approval_status = 'approved' AND p.is_hidden = 0 AND pr.approval_status = 'approved'
     ORDER BY p.created_at DESC;
     ```
   - **ดึงข้อความสอบถามของผู้ผลิตรายที่ 1 (P07):**
     ```sql
     SELECT i.id, i.buyer_name, i.buyer_contact, i.quantity, i.target_date, i.status, p.name_th AS product_name
     FROM inquiries i
     JOIN products p ON i.product_id = p.id
     WHERE p.producer_id = 1
     ORDER BY i.created_at DESC;
     ```

---

## 7. ข้อมูลจำลองสำหรับทดสอบ (Seed Data Summary)

ไฟล์ [schema.sql](schema.sql) ได้เตรียมข้อมูลจำลองที่สอดคล้องกับหน้าจอ Prototype (`assets/js/mock-data.js`) ไว้ครบถ้วน ดังนี้:

- **`admins`:** 1 บัญชี (`admin_cdd`)
- **`categories`:** 4 หมวดหมู่ (`อาหารแปรรูป`, `ผลผลิตเกษตร`, `งานหัตถกรรม`, `ผ้าทอ`)
- **`standards`:** 3 มาตรฐาน (`อย.`, `มผช.`, `OTOP`)
- **`producers`:** 6 กลุ่ม (อนุมัติแล้ว 4 กลุ่ม, รออนุมัติ 2 กลุ่ม พร้อมค่าทดสอบ PDPA ทั้งเปิดและปิดที่อยู่ละเอียด)
- **`products`:** 9 รายการ (เผยแพร่ 7 รายการ มีทั้ง `in_stock` และ `preorder`, รอตรวจสอบ 1 รายการ, ไม่ผ่านพร้อมเหตุผล 1 รายการ)
- **`product_images`:** 15 ภาพ พร้อม `alt_text_th` / `alt_text_en` และธง `is_cover`
- **`product_standards`:** 14 ความสัมพันธ์
- **`inquiries`:** 2 รายการ (`unread` 1, `replied` 1)
- **`content_reports`:** 2 รายการ (`open`)
- **`product_daily_stats`:** 9 แถว สำหรับทดสอบการรวมผลรายสัปดาห์/รายเดือน

---

## 8. ตรวจสอบความสอดคล้องกับ Requirements (Traceability Matrix)

### 8.1 Functional Requirements (FR-01 – FR-11)

| รหัส | ความสามารถ | ตารางและคอลัมน์ที่รองรับ | สถานะ |
|---|---|---|---|
| **FR-01** | แสดงรายการและค้นหาสินค้า | `products` (`name_th`, `name_en`, `story_th`, `approval_status`, `is_hidden`) + Index `idx_products_name_th` | ✅ ครบถ้วน |
| **FR-02** | กรองตามหมวด ราคา พื้นที่ มาตรฐาน และเรียงลำดับ | `products` (`category_id`, `price`, `created_at`), `categories`, `producers` (`district`), `standards`, `product_standards` | ✅ ครบถ้วน |
| **FR-03** | หน้ารายละเอียดสินค้า (หลายภาพ ราคา ขนาด เรื่องราว มาตรฐาน วิธีเก็บ สถานะ) | `products` (`price`, `original_price`, `size_weight`, `story_*`, `ingredients_*`, `storage_*`, `stock_status`, `preorder_days`), `product_images`, `product_standards` | ✅ ครบถ้วน |
| **FR-04** | โปรไฟล์ผู้ผลิตและชุมชน (ที่ตั้ง แผนที่ เรื่องราว สินค้า) | `producers` (`name_*`, `district`, `address_detail`, `latitude`, `longitude`, `story_*`, `logo_path`, `cover_path`), `products` (`producer_id`) | ✅ ครบถ้วน |
| **FR-05** | ช่องทางติดต่อ (LINE/โทร) และบันทึกฟอร์มสอบถาม | `producers` (`phone`, `line_id`, `show_phone`, `show_line`), `inquiries` (`buyer_name`, `buyer_contact`, `quantity`, `target_date`, `message`, `status`) | ✅ ครบถ้วน |
| **FR-06** | จัดการสินค้าโดยผู้ผลิต (เพิ่ม/แก้ไข/ซ่อน/ลบ/อัปโหลดรูป/สถานะ) | `products` (`approval_status`, `is_hidden`, `stock_status`), `product_images`, `product_standards` | ✅ ครบถ้วน |
| **FR-07** | สมัครสมาชิกและยืนยันตัวตนผู้ผลิต พร้อมหลักฐาน | `producers` (`phone`, `email`, `password_hash`, `verification_doc_path`, `verification_doc_name`, `approval_status`) | ✅ ครบถ้วน |
| **FR-08** | Admin อนุมัติ/ปฏิเสธผู้ผลิตและสินค้า จัดการรายงานและหมวดหมู่ | `admins`, `producers` / `products` (`approval_status`, `reject_reason`, `reviewed_by`, `reviewed_at`), `content_reports`, `categories`, `standards` | ✅ ครบถ้วน |
| **FR-09** | รายการโปรด / แชร์ลิงก์สินค้า | รายการโปรดเก็บใน `localStorage` ของผู้ซื้อ (ไม่ต้องมีบัญชีผู้ซื้อตาม Design 1.5 #1); การแชร์ใช้ `products.id` / `products.slug` | ✅ ครบถ้วน |
| **FR-10** | แดชบอร์ดและรายงาน (ผู้ผลิต + Admin ส่งออก CSV) | `products` (`view_count`, `contact_count`), `product_daily_stats` (`stat_date`, `view_count`, `contact_count`), `producers` (`district`), `categories` | ✅ ครบถ้วน |
| **FR-11** | รองรับ 2 ภาษา (ไทย/อังกฤษ) | คอลัมน์ `_th` และ `_en` ใน `producers`, `categories`, `standards`, `products`, `product_images` | ✅ ครบถ้วน |

### 8.2 Non-Functional Requirements & User Stories ที่เกี่ยวข้องกับฐานข้อมูล

| รหัส | ข้อกำหนด | การรองรับในระดับฐานข้อมูล |
|---|---|---|
| **NFR-03** | ความปลอดภัย (Hash, RBAC, จำกัดล็อกอินผิด) | `password_hash` ขนาด 255 ตัวอักษร, แยก `admins` กับ `producers`, มี `failed_login_attempts` และ `locked_until` (รองรับ Prepared Statements ป้องกัน SQL Injection เมื่อเขียน PHP) |
| **NFR-04** | ความเป็นส่วนตัว (PDPA) | `pdpa_accepted_at` ใน `producers` และ `inquiries`, สิทธิ์เปิดเผยข้อมูล `show_phone`, `show_line`, `show_exact_address`, คอลัมน์ `deletion_requested_at` พร้อม `ON DELETE CASCADE` |
| **NFR-05** | ประสิทธิภาพ (โหลดไว ≤ 3 วิ) | ออกแบบ Index สำหรับคิวรีหลักของหน้า B01/B02 และใช้ตารางสรุป `product_daily_stats` ลดภาระ Aggregate |
| **NFR-06** | การเข้าถึง (Accessibility) | บังคับ `product_images.alt_text_th NOT NULL` เพื่อให้ภาพทุกภาพมีข้อความทดแทน |
| **NFR-08** | SEO และ URL เฉพาะ | มี `products.slug` (`UNIQUE`) สำหรับสร้าง URL เฉพาะของแต่ละสินค้า |
| **US-04 / US-07 / US-08 / US-09** | สั่งซื้อจำนวนมาก / สถิติรายสัปดาห์-เดือน / เหตุผลปฏิเสธ / ส่งออก CSV | รองรับครบด้วย `inquiries.quantity`, `inquiries.target_date`, `product_daily_stats`, `reject_reason` และ `producers.district` |
