
<?php

// Load the correct database configuration locally or on HostPeppy.
$hostingConfig = dirname(__DIR__, 2) . '/private/db.php';

if (file_exists($hostingConfig)) {
    require_once $hostingConfig;
} else {
    require_once __DIR__ . '/config/config.php';
}

header('Content-Type: application/json; charset=utf-8');

$allowedOrigins = [
    'http://localhost:5175',
    'http://127.0.0.1:5175',
    'http://localhost:5176',
    'http://127.0.0.1:5176',
    'https://skillswap.eu.org'
];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

if (in_array($origin, $allowedOrigins, true)) {
    header("Access-Control-Allow-Origin: $origin");
    header('Vary: Origin');
}

header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Access-Token');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

try {
    $db = getDBConnection();

    $path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    $method = $_SERVER['REQUEST_METHOD'];

    if ($path === '/api/skills' && $method === 'GET') {

        $stmt = $db->query(
            "SELECT id, name, category, description
             FROM skills ORDER BY id"
        );

        echo json_encode($stmt->fetchAll());

    } elseif ($path === '/api/submissions' && $method === 'GET') {

        $stmt = $db->query(
            "SELECT id, name, teach, learn
             FROM submissions ORDER BY id DESC"
        );

        echo json_encode($stmt->fetchAll());

    } elseif ($path === '/api/submissions' && $method === 'POST') {

        $data = json_decode(file_get_contents('php://input'), true);

        if (!is_array($data)) {
            http_response_code(400);
            echo json_encode(['message' => 'Invalid request data.']);
            exit;
        }

        $name = trim($data['name'] ?? '');
        $teach = trim($data['teach'] ?? '');
        $learn = trim($data['learn'] ?? '');

        if ($name === '' || $teach === '' || $learn === '') {
            http_response_code(400);
            echo json_encode(['message' => 'All fields are required.']);
            exit;
        }

        $stmt = $db->prepare(
            "INSERT INTO submissions (name, teach, learn)
             VALUES (:name, :teach, :learn)"
        );

        $stmt->execute([
            ':name' => $name,
            ':teach' => $teach,
            ':learn' => $learn
        ]);

        http_response_code(201);
        echo json_encode(['id' => (int) $db->lastInsertId()]);

    } elseif ($path === '/api/connections' && $method === 'POST') {

        $data = json_decode(file_get_contents('php://input'), true);

        if (!is_array($data)) {
            http_response_code(400);
            echo json_encode(['message' => 'Invalid request data.']);
            exit;
        }

        $name = trim($data['requesterName'] ?? '');
        $email = strtolower(trim($data['requesterEmail'] ?? ''));
        $submissionId = filter_var(
            $data['submissionId'] ?? null,
            FILTER_VALIDATE_INT
        );

        if (
            $name === '' ||
            strlen($name) > 100 ||
            !filter_var($email, FILTER_VALIDATE_EMAIL) ||
            strlen($email) > 150 ||
            !$submissionId
        ) {
            http_response_code(400);
            echo json_encode([
                'message' => 'Invalid connection request details.'
            ]);
            exit;
        }

        $check = $db->prepare(
            "SELECT id FROM submissions WHERE id = :id"
        );
        $check->execute([':id' => $submissionId]);

        if (!$check->fetch()) {
            http_response_code(404);
            echo json_encode(['message' => 'Community member not found.']);
            exit;
        }

        $check = $db->prepare(
            "SELECT id FROM connection_requests
             WHERE requester_email = :email
             AND submission_id = :submission_id"
        );

        $check->execute([
            ':email' => $email,
            ':submission_id' => $submissionId
        ]);

        if ($check->fetch()) {
            http_response_code(409);
            echo json_encode([
                'message' => 'You have already requested to connect.'
            ]);
            exit;
        }

        $accessToken = bin2hex(random_bytes(32));
        $tokenHash = hash('sha256', $accessToken);

        $stmt = $db->prepare(
            "INSERT INTO connection_requests
             (requester_name, requester_email, submission_id, access_token_hash)
             VALUES (:name, :email, :submission_id, :token_hash)"
        );

        $stmt->execute([
            ':name' => $name,
            ':email' => $email,
            ':submission_id' => $submissionId,
            ':token_hash' => $tokenHash
        ]);

        http_response_code(201);
        echo json_encode([
            'id' => (int) $db->lastInsertId(),
            'accessToken' => $accessToken
        ]);

    } elseif ($path === '/api/connections' && $method === 'GET') {

        $accessToken = $_SERVER['HTTP_X_ACCESS_TOKEN'] ?? '';

        if (!preg_match('/^[a-f0-9]{64}$/', $accessToken)) {
            http_response_code(401);
            echo json_encode(['message' => 'Invalid access token.']);
            exit;
        }

        $tokenHash = hash('sha256', $accessToken);

        $stmt = $db->prepare(
            "SELECT
                cr.id,
                cr.status,
                cr.created_at,
                s.name AS member_name,
                s.teach,
                s.learn
             FROM connection_requests cr
             INNER JOIN submissions s ON s.id = cr.submission_id
             WHERE cr.access_token_hash = :token_hash
             ORDER BY cr.created_at DESC"
        );

        $stmt->execute([':token_hash' => $tokenHash]);

        echo json_encode($stmt->fetchAll());

    } else {

        http_response_code(404);
        echo json_encode(['message' => 'API endpoint not found.']);
    }

} catch (Throwable $e) {

    http_response_code(500);
    echo json_encode(['message' => 'Server error.']);
}
