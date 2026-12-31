<?php
// Sends index.html with the saved content already inside it, so a change shows on the next page load.
declare(strict_types=1);
require __DIR__ . '/store.php';

$text = saved_text();
$content = $text === null ? null : json_decode($text, true);

if (isset($_GET['sitemap'])) {
    header('Content-Type: application/xml; charset=utf-8');
    $file = @file_get_contents($_SERVER['DOCUMENT_ROOT'] . '/sitemap.xml') ?: '';
    if (!$content) { echo $file; exit; }
    $paths = ['/', '/work', '/about', '/pricing', '/blog', '/faq', '/terms'];
    foreach ($content['posts'] as $p) $paths[] = '/blog/' . rawurlencode($p['id']);
    echo "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n";
    foreach ($paths as $p) echo "  <url><loc>https://globalcloudshift.com$p</loc></url>\n";
    echo "</urlset>\n";
    exit;
}

header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache, private');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');
$html = (string) file_get_contents($_SERVER['DOCUMENT_ROOT'] . '/index.html');
if ($content) {
    $safe = fn(string $s): string => htmlspecialchars($s, ENT_QUOTES);
    $digits = $content['site']['contact']['whatsapp'] ?? '';
    $html = preg_replace_callback('/"telephone": "[^"]*"/', fn() => '"telephone": "+' . preg_replace('/\D/', '', $digits) . '"', $html);
    if (!empty($content['plans'][0]['price'])) $html = preg_replace_callback('/₹[\d,]+/u', fn() => $safe($content['plans'][0]['price']), $html);
    $json = json_encode($content, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP);
    $html = str_replace('</head>', '<script type="application/json" id="gcs-content">' . $json . "</script>\n  </head>", $html);
}
echo $html;
