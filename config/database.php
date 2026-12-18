<?php
/**
 * Database Configuration & PDO Connection Factory (Vanilla PHP + PDO)
 * - รองรับการอ่านค่าจาก Environment Variables หรือ config/database.local.php
 * - ไม่ฝังข้อมูลลับจริงลงในไฟล์ Source Code หลัก
 * - บังคับใช้ Exception Mode, Associative Fetch และ Native Prepared Statements
 */

declare(strict_types=1);

date_default_timezone_set('Asia/Bangkok');

/**
 * โหลดค่าตั้งค่าฐานข้อมูลจาก Environment Variables และไฟล์ local config (ถ้ามี)
 *
 * @return array{host: string, port: string, dbname: string, username: string, password: string, charset: string}
 */
function load_database_config(): array
{
    $localConfigPath = __DIR__ . '/database.local.php';
    $fileConfig      = [];

    if (is_file($localConfigPath)) {
        $loaded = require $localConfigPath;
        if (is_array($loaded)) {
            $fileConfig = $loaded;
        }
    }

    $readSetting = static function (string $envKey, string $fileKey, string $default = '') use ($fileConfig): string {
        $envVal = getenv($envKey);
        if ($envVal !== false && $envVal !== '') {
            return (string) $envVal;
        }
        if (isset($_ENV[$envKey]) && $_ENV[$envKey] !== '') {
            return (string) $_ENV[$envKey];
        }
        if (array_key_exists($fileKey, $fileConfig)) {
            return (string) $fileConfig[$fileKey];
        }
        return $default;
    };

    $config = [
        'host'     => $readSetting('DB_HOST', 'host', ''),
        'port'     => $readSetting('DB_PORT', 'port', '3306'),
        'dbname'   => $readSetting('DB_NAME', 'dbname', ''),
        'username' => $readSetting('DB_USER', 'username', ''),
        'password' => $readSetting('DB_PASS', 'password', ''),
        'charset'  => $readSetting('DB_CHARSET', 'charset', 'utf8mb4'),
    ];

    if ($config['host'] === '' || $config['dbname'] === '' || $config['username'] === '') {
        throw new RuntimeException('ยังไม่ได้ตั้งค่าเชื่อมต่อฐานข้อมูล (กรุณาคัดลอก config/database.example.php เป็น config/database.local.php หรือตั้งค่า Environment Variables)');
    }

    return $config;
}

/**
 * คืนค่า PDO instance เดียวต่อ 1 HTTP Request สำหรับเชื่อมต่อ MySQL/MariaDB
 */
function get_db_connection(): PDO
{
    static $pdo = null;

    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $cfg = load_database_config();

    $dsn = sprintf(
        'mysql:host=%s;port=%s;dbname=%s;charset=%s',
        $cfg['host'],
        $cfg['port'],
        $cfg['dbname'],
        $cfg['charset']
    );

    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];

    try {
        $pdo = new PDO($dsn, $cfg['username'], $cfg['password'], $options);
        $pdo->exec("SET time_zone = '+07:00'");
        return $pdo;
    } catch (PDOException $e) {
        error_log('[community_catalog] Database connection error: ' . $e->getMessage());
        throw new RuntimeException('ไม่สามารถเชื่อมต่อฐานข้อมูลได้ในขณะนี้ กรุณาตรวจสอบบริการ MySQL/MariaDB');
    }
}
