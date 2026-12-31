<?php
// Pictures uploaded in the admin panel.
declare(strict_types=1);
require __DIR__ . '/store.php';
$name = (string) ($_GET['f'] ?? '');
$types = ['webp' => 'image/webp', 'jpg' => 'image/jpeg', 'png' => 'image/png'];
$file = data_dir() . '/media/' . $name;
if (!preg_match('/^[a-z0-9]{8,40}\.(webp|jpg|png)$/', $name, $m) || !is_file($file)) { http_response_code(404); exit; }
header('Content-Type: ' . $types[$m[1]]);
header('Content-Length: ' . filesize($file));
header('Cache-Control: public, max-age=31536000, immutable');
header('X-Content-Type-Options: nosniff');
readfile($file);
