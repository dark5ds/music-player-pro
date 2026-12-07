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

if (!$db) {
    http_response_code(500);
    echo json_encode(["error" => "Conexão falhou"]);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];
$data = json_decode(file_get_contents("php://input"));

if ($method === 'GET') {
    // Query profissional: Uma única query para trazer Playlists e suas Músicas usando JSON
    $query = "
        SELECT p.id as playlist_id, p.name as playlist_name, 
               JSON_ARRAYAGG(JSON_OBJECT('id', t.id, 'title', t.title, 'artist', t.artist)) as tracks
        FROM playlists p
        LEFT JOIN playlist_tracks pt ON p.id = pt.playlist_id
        LEFT JOIN tracks t ON pt.track_id = t.id
        GROUP BY p.id
    ";
    $stmt = $db->prepare($query);
    $stmt->execute();
    $result = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Limpeza: Se a playlist estiver vazia, o JSON_ARRAYAGG pode retornar [null], vamos tratar isso.
    foreach ($result as &$row) {
        if ($row['tracks'] === '[null]') $row['tracks'] = [];
    }
    echo json_encode($result);

} elseif ($method === 'POST' && isset($data->action)) {
    if ($data->action === 'create') {
        $stmt = $db->prepare("INSERT INTO playlists (name) VALUES (?)");
        $stmt->execute([$data->name]);
        echo json_encode(["status" => "success", "playlist_id" => $db->lastInsertId()]);
    } 
    elseif ($data->action === 'add_track') {
        if (!isset($data->playlist_id) || !isset($data->track_id)) {
            http_response_code(400);
            echo json_encode(["error" => "Faltam dados"]);
            exit;
        }
        $stmt = $db->prepare("INSERT IGNORE INTO playlist_tracks (playlist_id, track_id, position) VALUES (?, ?, ?)");
        $stmt->execute([$data->playlist_id, $data->track_id, $data->position ?? 0]);
        echo json_encode(["status" => "track_added"]);
    }
} elseif ($method === 'DELETE' && isset($data->playlist_id) && isset($data->track_id)) {
    // Remove uma música específica de uma playlist
    $stmt = $db->prepare("DELETE FROM playlist_tracks WHERE playlist_id = ? AND track_id = ?");
    $stmt->execute([$data->playlist_id, $data->track_id]);
    echo json_encode(["status" => "removed"]);
} else {
    http_response_code(400);
    echo json_encode(["error" => "Operação inválida"]);
}
