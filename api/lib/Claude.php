<?php
/**
 * Claude for the chatbot and the ATS, asked through Keystone's server, which keeps the company's Claude key and adds it.
 * This site holds no Claude key: it signs in as the service account it reads Drive with (GOOGLE_SA_KEY_B64), which
 * Keystone names. aiGenerate() falls back to Gemini while that still has a key, then callers to their non-AI behaviour.
 */
require_once __DIR__ . '/Gemini.php';
require_once __DIR__ . '/GoogleDrive.php';

const CLAUDE_URL = 'https://asia-southeast1-apg-keystone.cloudfunctions.net/claudeForSystems';

function claudeEnabled(): bool {
    return (string)getenv('GOOGLE_SA_KEY_B64') !== '';
}

function aiEnabled(): bool {
    return claudeEnabled() || geminiEnabled();
}

/** Same arguments and answer as geminiGenerate(). */
function aiGenerate(string $system, array $parts, ?array $schema = null, array $history = [], int $timeout = 25) {
    return claudeGenerate($system, $parts, $schema, $history, $timeout)
        ?? geminiGenerate($system, $parts, $schema, $history, $timeout);
}

/** geminiGenerate()'s arguments, asked of Claude: the reply text, decoded JSON when $schema is given, or null on failure. */
function claudeGenerate(string $system, array $parts, ?array $schema = null, array $history = [], int $timeout = 25) {
    if (!claudeEnabled()) {
        return null;
    }
    $url = getenv('CLAUDE_URL') ?: CLAUDE_URL;
    $token = googleIdentityToken($url);
    if ($token === null) {
        return null;
    }
    $messages = [];
    foreach ($history as $turn) {
        $messages[] = ['role' => $turn['role'] === 'model' ? 'assistant' : 'user', 'content' => (string)$turn['text']];
    }
    $messages[] = ['role' => 'user', 'content' => array_map(static fn($part) => isset($part['inline_data'])
        ? ['type' => 'document', 'source' => ['type' => 'base64', 'media_type' => $part['inline_data']['mime_type'], 'data' => $part['inline_data']['data']]]
        : ['type' => 'text', 'text' => $part['text']], $parts)];

    $model = getenv('CLAUDE_MODEL') ?: 'claude-haiku-5-5';
    // The cap leaves room for the thinking, which is billed as output; low effort keeps it short.
    $body = ['model' => $model, 'max_tokens' => 4096, 'system' => $system, 'messages' => $messages, 'output_config' => ['effort' => 'low']];
    if ($schema !== null) {
        $body['output_config']['format'] = ['type' => 'json_schema', 'schema' => claudeSchema($schema)];
    }

    $ch = curl_init($url . '/v1/messages');
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'Expect:', 'anthropic-version: 2023-06-01', 'Authorization: Bearer ' . $token],
        CURLOPT_POSTFIELDS => json_encode($body, JSON_INVALID_UTF8_SUBSTITUTE),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_TIMEOUT => $timeout,
    ]);
    $raw = curl_exec($ch);
    $status = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $err = curl_error($ch);
    curl_close($ch);
    if ($raw === false || $status !== 200) {
        error_log("Claude request failed ($model): HTTP $status $err " . substr((string)$raw, 0, 300));
        return null;
    }
    $json = json_decode($raw, true);
    $text = '';
    foreach ($json['content'] ?? [] as $block) {
        $text .= ($block['type'] ?? '') === 'text' ? $block['text'] : '';
    }
    // Anything else (refusal, max_tokens, schema_enforcement_failed) is no usable answer.
    if (($json['stop_reason'] ?? '') !== 'end_turn' || $text === '') {
        error_log("Claude gave no usable answer ($model): " . ($json['stop_reason'] ?? 'unreadable reply'));
        return null;
    }
    if ($schema === null) {
        return trim($text);
    }
    $decoded = json_decode($text, true);
    return is_array($decoded) ? $decoded : null;
}

/** Gemini's schema (types in capitals) as the JSON Schema Claude takes, which wants every object closed. */
function claudeSchema(array $schema): array {
    $schema['type'] = strtolower($schema['type']);
    if (isset($schema['items'])) {
        $schema['items'] = claudeSchema($schema['items']);
    }
    if ($schema['type'] === 'object') {
        $schema['properties'] = array_map('claudeSchema', $schema['properties']);
        $schema['additionalProperties'] = false;
    }
    return $schema;
}
