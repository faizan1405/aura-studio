<?php
// Shared by the page and the admin API. Saved content lives outside the website folder,
// so visitors cannot reach it directly and a new deploy never touches it.
declare(strict_types=1);

const SECTIONS = ['projects', 'plans', 'posts', 'faqs', 'site', 'terms'];
const KEEP_VERSIONS = 40;

function data_dir(): string {
    static $dir = null;
    if ($dir === null) {
        $dir = getenv('GCS_DATA') ?: dirname($_SERVER['DOCUMENT_ROOT'], 3) . '/gcs-data';
        foreach (['', '/media', '/versions', '/sessions', '/tries'] as $d) if (!is_dir($dir . $d)) @mkdir($dir . $d, 0700, true);
    }
    return $dir;
}

/** The saved content as JSON text, or null while nothing has been saved yet. */
function saved_text(): ?string {
    $text = @file_get_contents(data_dir() . '/content.json');
    return $text === false || $text === '' ? null : $text;
}

/** Writes to a temporary file first, so nobody ever reads half a file. */
function put_file(string $path, string $text): void {
    $tmp = $path . '.' . bin2hex(random_bytes(4));
    if (@file_put_contents($tmp, $text) !== strlen($text) || !@rename($tmp, $path)) {
        @unlink($tmp);
        throw new RuntimeException('The server could not save. Check free space in Hostinger.');
    }
}

function to_json(mixed $value): string {
    return json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
}
