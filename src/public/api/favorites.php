<?php
define('ROOT_PATH', realpath(__DIR__ . '/../../'));

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') exit;

require_once ROOT_PATH . '/config/Database.php';

$database = new Database();
$db = $database->getConnection();

if ($db) {
    $method = $_SERVER['REQUEST_METHOD'];
    $data = json_decode(file_get_contents("php://input"));

    switch ($method) {
        case 'GET':
            $stmt = $db->prepare("SELECT track_id FROM favorites");
            $stmt->execute();
            echo json_encode($stmt->fetchAll(PDO::FETCH_COLUMN) ?: []);
            break;

        case 'POST':
            if (isset($data->track_id)) {
                $stmt = $db->prepare("INSERT IGNORE INTO favorites (track_id) VALUES (?)");
                $stmt->execute([$data->track_id]);
                echo json_encode(["status" => "success"]);
            } else {
                http_response_code(400);
                echo json_encode(["error" => "Track ID obrigatório"]);
            }
            break;

        case 'DELETE':
            if (isset($data->track_id)) {
                $stmt = $db->prepare("DELETE FROM favorites WHERE track_id = ?");
                $stmt->execute([$data->track_id]);
                echo json_encode(["status" => "removed"]);
            } else {
                http_response_code(400);
                echo json_encode(["error" => "Track ID obrigatório"]);
            }
            break;
    }
} else {
    http_response_code(500);
    echo json_encode(["error" => "Erro de conexão"]);
}

