<?php
// 1. Define o caminho da raiz do projeto de forma segura
define('ROOT_PATH', dirname(dirname(__DIR__)));

// 2. Configurações de CORS (Essencial para o JavaScript conseguir falar com a API)
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control");

// Se o navegador enviar um pedido OPTIONS (pre-flight), respondemos imediatamente
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit;
}

require_once ROOT_PATH . '/config/Database.php';

$database = new Database();
$db = $database->getConnection();

if ($db) {
    $method = $_SERVER['REQUEST_METHOD'];

    if ($method === 'POST') {
        // Adicionar Favorito
        $data = json_decode(file_get_contents("php://input"));
        if (isset($data->track_id)) {
            $stmt = $db->prepare("INSERT IGNORE INTO favorites (track_id) VALUES (?)");
            $stmt->execute([$data->track_id]);
            echo json_encode(["status" => "success"]);
        } else {
            http_response_code(400);
            echo json_encode(["error" => "Track ID é obrigatório"]);
        }
    } 
    elseif ($method === 'DELETE') {
        // Remover Favorito
        $data = json_decode(file_get_contents("php://input"));
        if (isset($data->track_id)) {
            $stmt = $db->prepare("DELETE FROM favorites WHERE track_id = ?");
            $stmt->execute([$data->track_id]);
            echo json_encode(["status" => "removed"]);
        } else {
            http_response_code(400);
            echo json_encode(["error" => "Track ID é obrigatório"]);
        }
    }
    elseif ($method === 'GET') {
        // Obter lista de IDs de favoritos
        $stmt = $db->prepare("SELECT track_id FROM favorites");
        $stmt->execute();
        $favorites = $stmt->fetchAll(PDO::FETCH_COLUMN);
        echo json_encode($favorites);
    }
} else {
    http_response_code(500);
    echo json_encode(["error" => "Não foi possível conectar ao banco de dados."]);
}

