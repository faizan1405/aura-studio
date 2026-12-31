<?php
// The admin panel's server side: sign in, save, pictures, earlier versions, password.
declare(strict_types=1);
require __DIR__ . '/store.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function reply(array $data, int $code = 200): never { http_response_code($code); echo to_json($data); exit; }
function refuse(string $why, int $code = 400): never { reply(['error' => $why], $code); }

function rev(): string { $t = saved_text(); return $t === null ? '' : sha1($t); }

function auth_file(): string { return data_dir() . '/auth.json'; }
function auth(): ?array { return json_decode((string) @file_get_contents(auth_file()), true); }

/** Slows down password guessing: 8 wrong tries from one address lock it for 15 minutes. */
function tries_file(): string { return data_dir() . '/tries/' . hash('sha256', $_SERVER['REMOTE_ADDR'] ?? '') . '.json'; }
function recent_tries(): array {
    $t = json_decode((string) @file_get_contents(tries_file()), true) ?: [];
    return array_values(array_filter($t, fn($at) => $at > time() - 900));
}
function check_password(string $given): bool {
    $tries = recent_tries();
    if (count($tries) >= 8) refuse('Too many wrong tries. Wait 15 minutes and try again.', 429);
    $a = auth();
    if (!$a) refuse('No password is set on the server yet.', 503);
    if (password_verify($given, $a['hash'])) { @unlink(tries_file()); return true; }
    put_file(tries_file(), to_json([...$tries, time()]));
    return false;
}

function check_content(mixed $c): array {
    if (!is_array($c)) refuse('Nothing to save.');
    $lists = ['projects' => ['id', 'name', 'url', 'screenshot'], 'plans' => ['id', 'name', 'price', 'features'], 'posts' => ['id', 'title', 'content'], 'faqs' => ['id', 'question', 'answer'], 'terms' => ['id', 'title', 'body']];
    foreach ($lists as $key => $need) {
        if (!isset($c[$key]) || !is_array($c[$key]) || !array_is_list($c[$key])) refuse("The $key list is missing.");
        foreach ($c[$key] as $item) foreach ($need as $n) if (!is_array($item) || !array_key_exists($n, $item)) refuse("Something in $key is incomplete.");
    }
    foreach (['contact', 'home', 'samples', 'pages', 'about'] as $k) if (!is_array($c['site'][$k] ?? null)) refuse("The $k text is missing.");
    foreach ([...array_column($c['projects'], 'url'), $c['site']['contact']['instagram'] ?? ''] as $url)
        if (!preg_match('#^https?://[^\s"<>]+$#i', (string) $url)) refuse('A link must start with https://');
    $out = [];
    foreach (SECTIONS as $k) $out[$k] = $c[$k];
    if (str_contains(to_json($out), 'data:image/')) refuse('A picture did not upload. Choose it again.');
    return $out;
}

$do = (string) ($_GET['do'] ?? '');
$post = $_SERVER['REQUEST_METHOD'] === 'POST';
// Another website cannot send this header, so it cannot act in your name.
if ($post && ($_SERVER['HTTP_X_GCS'] ?? '') !== '1') refuse('Open the admin panel to do this.', 403);

$local = getenv('GCS_DATA') !== false;
session_save_path(data_dir() . '/sessions');
ini_set('session.gc_maxlifetime', '1209600');
ini_set('session.use_strict_mode', '1');
session_name('gcs_admin');
session_set_cookie_params(['lifetime' => 1209600, 'path' => '/', 'secure' => !$local, 'httponly' => true, 'samesite' => 'Strict']);
session_start();
$version = (string) (auth()['set'] ?? '');
// A changed password signs every other device out.
$in = ($_SESSION['in'] ?? null) === $version && $version !== '';

try {
    $body = $post && $do !== 'image' ? (json_decode((string) file_get_contents('php://input'), true) ?? []) : [];
    if ($do === 'me') {
        $text = saved_text();
        reply($in ? ['in' => true, 'rev' => rev(), 'content' => $text === null ? null : json_decode($text), 'leaked' => (bool) (auth()['leaked'] ?? false)] : ['in' => false]);
    }
    if ($do === 'login' && $post) {
        if (!check_password((string) ($body['password'] ?? ''))) refuse('That password is not right. Check capital letters.', 401);
        session_regenerate_id(true);
        $_SESSION['in'] = $version;
        reply(['ok' => true]);
    }
    if (!$in) refuse('You are signed out. Sign in again.', 401);

    if ($do === 'logout' && $post) { $_SESSION = []; session_destroy(); reply(['ok' => true]); }

    if ($do === 'save' && $post) {
        $lock = fopen(data_dir() . '/save.lock', 'c');
        flock($lock, LOCK_EX);
        // Saved from another tab or phone meanwhile: send that back so the panel can combine both.
        if (($body['rev'] ?? '') !== rev()) reply(['conflict' => true, 'rev' => rev(), 'content' => json_decode(saved_text() ?? 'null')], 409);
        $text = to_json(check_content($body['content'] ?? null));
        if (strlen($text) > 3_000_000) refuse('That is too much text to save.');
        $old = saved_text();
        if ($old !== null) {
            put_file(data_dir() . '/versions/' . date('Ymd-His') . '-' . bin2hex(random_bytes(2)) . '.json', $old);
            foreach (array_slice(array_reverse(glob(data_dir() . '/versions/*.json') ?: []), KEEP_VERSIONS) as $f) @unlink($f);
        }
        put_file(data_dir() . '/content.json', $text);
        reply(['ok' => true, 'rev' => rev()]);
    }

    if ($do === 'image' && $post) {
        $bytes = (string) file_get_contents('php://input', false, null, 0, 8_000_001);
        if (strlen($bytes) > 8_000_000) refuse('This picture is over 8 MB. Use a smaller one.');
        $info = @getimagesizefromstring($bytes);
        $ext = [IMAGETYPE_WEBP => 'webp', IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png'][$info[2] ?? 0] ?? null;
        if (!$ext) refuse('This file is not a JPG, PNG or WebP picture.');
        $name = bin2hex(random_bytes(10)) . '.' . $ext;
        put_file(data_dir() . '/media/' . $name, $bytes);
        reply(['path' => "/media/$name"]);
    }

    if ($do === 'versions') {
        $out = [];
        foreach (array_reverse(glob(data_dir() . '/versions/*.json') ?: []) as $f) $out[] = ['id' => basename($f, '.json'), 'at' => filemtime($f) * 1000];
        reply(['versions' => $out]);
    }
    if ($do === 'version') {
        $id = (string) ($_GET['id'] ?? '');
        $f = data_dir() . "/versions/$id.json";
        if (!preg_match('/^[\d-]+-[0-9a-f]{4}$/', $id) || !is_file($f)) refuse('That version is no longer kept.', 404);
        reply(['content' => json_decode((string) file_get_contents($f))]);
    }

    if ($do === 'password' && $post) {
        if (!check_password((string) ($body['old'] ?? ''))) refuse('The current password is not right.', 401);
        $new = (string) ($body['new'] ?? '');
        if (mb_strlen($new) < 8) refuse('Use at least 8 characters.');
        if ($new === $body['old']) refuse('Choose a password you have not used here before.');
        $set = bin2hex(random_bytes(8));
        put_file(auth_file(), to_json(['hash' => password_hash($new, PASSWORD_DEFAULT), 'set' => $set, 'leaked' => false]));
        $_SESSION['in'] = $set;
        reply(['ok' => true]);
    }
    refuse('Unknown request.', 404);
} catch (Throwable $e) {
    error_log('gcs admin: ' . $e->getMessage());
    refuse($e instanceof RuntimeException ? $e->getMessage() : 'The server had a problem. Try again.', 500);
}
