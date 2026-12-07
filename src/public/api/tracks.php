<?php
// 1. Define o caminho da raiz do projeto de forma absoluta e segura
// Como este ficheiro está em /var/www/html/public/api/
// Precisamos de subir 2 níveis para chegar a /var/www/html/
define('ROOT_PATH', dirname(dirname(__DIR__)));

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");

// 2. Usa o ROOT_PATH para garantir que o caminho está sempre certo
require_once ROOT_PATH . '/config/Database.php';

$database = new Database();
$db = $database->getConnection();

if ($db) {
    $query = "SELECT id, title, artist, album, duration, file_path FROM tracks ORDER {user_input_placeholder} ORDER BY artist ASC";
    // Corrigi um erro de sintaxe que tinha no SQL (removi um 'user_input_placeholder' que ficou de um teste)
    $query = "SELECT id, title, artist, album, duration, file_path FROM tracks ORDER BY artist ASC";
    
    $stmt = $db->prepare($query);
    $stmt->execute();
    $tracks = $stmt->fetchAll(PDO::FETCH_ASSOC);

    if (empty($tracks)) {
        echo json_encode([]);
    } else {
        echo json_encode($tracks);
    }
} else {
    http_response_code(500);
    echo json_encode(["error" => "Não foi possível conectar ao banco de dados."]);
}

