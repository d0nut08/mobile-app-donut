<?php
/**
 * ตัวอย่างไฟล์ตั้งค่าการเชื่อมต่อฐานข้อมูลสำหรับสภาพแวดล้อม Local (XAMPP)
 * คัดลอกไฟล์นี้เป็น config/database.local.php แล้วปรับค่าตามเครื่องของคุณ
 * หมายเหตุ: config/database.local.php ถูกระบุใน .gitignore เพื่อไม่ให้เผยแพร่ข้อมูลเชื่อมต่อ
 */

declare(strict_types=1);

return [
    'host'     => '127.0.0.1',
    'port'     => '3306',
    'dbname'   => 'community_catalog',
    'username' => 'YOUR_DB_USERNAME',
    'password' => 'YOUR_DB_PASSWORD',
    'charset'  => 'utf8mb4',
];
