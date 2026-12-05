
<?php
function loadEnv($path) {
    foreach (file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
        if ($line[0] === '#' || !str_contains($line, '=')) continue;
        [$k, $v] = explode('=', $line, 2);
        putenv(trim($k) . '=' . trim($v));
    }
}

loadEnv(__DIR__ . '/../.env');

$url  = "http://localhost:8080/translator-restfull-webservice-1.0-SNAPSHOT/api/translator/translate";
$auth = getenv("TR_USER") . ":" . getenv("TR_PASS");

function translate($text, $url, $auth) {
    $ch = curl_init($url);

    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_USERPWD => $auth,
        CURLOPT_HTTPHEADER => ["Content-Type: application/json"],
        CURLOPT_POSTFIELDS => json_encode([
            "text" => $text,
            "sourceLanguage" => "English",
            "targetLanguage" => "Moroccan Darija"
        ]),
    ]);

    $res = curl_exec($ch);

    if ($res === false) {
        $error = curl_error($ch);
        curl_close($ch);
        return "cURL Error: " . $error;
    }

    curl_close($ch);

    return json_decode($res, true)["translatedText"] ?? "Error: $res";
}

// Terminal mode
if (PHP_SAPI === 'cli') {
    echo "=== English to Moroccan Darija Translator ===\n";

    $text = readline("Enter English text: ");

    if (trim($text) !== '') {
        echo "\nTranslation: " . translate($text, $url, $auth) . "\n";
    }
} else {
    // Web mode
    echo isset($_POST["text"]) ? htmlspecialchars(translate($_POST["text"], $url, $auth)) : "";
}
?>

<form method="post">
    <input name="text" placeholder="English text">
    <button type="submit">Translate</button>
</form>
