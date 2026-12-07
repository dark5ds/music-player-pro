<?php
// Define o caminho da raiz de forma absoluta
define('ROOT_PATH', realpath(__DIR__ . '/../../'));

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");

require_once ROOT_PATH . '/config/Database.php';

$database = new Database();
$db = $database->getConnection();

if ($db) {
    try {
        $search = isset($_GET['search']) ? trim($_GET['search']) : '';
        
        if (!empty($search)) {
            // Pesquisa por título ou artista
            $query = "SELECT id, title, artist, album, duration, file_path 
                      FROM tracks 
                      WHERE title LIKE :search OR artist LIKE :search 
                      ORDER BY artist ASC";
            $stmt = $db->prepare($query);
            $stmt->execute(['search' => '%' . $search . '%']);
        } else {
            // Lista geral
            $query = "SELECT id, title, artist, album, duration, file_path FROM tracks ORDER BY artist ASC";
            $stmt = $db->prepare($query);
            $stmt->execute();
        }

        $tracks = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($tracks ?: []);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["error" => "Erro na consulta: " . $e->getMessage()]);
    }
} else {
    http_response_code(500);
    echo json_encode(["error" => "Conexão falhou"]);
}

