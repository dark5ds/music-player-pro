<?php

require_once __DIR__ . '/../vendor/autoload.php';

// Configurações de conexão
$host = 'db';
$db   = 'music_db';
$user = 'user_music';
$pass = 'user_password';
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
    die("Erro ao conectar ao banco de dados: " . $e->getMessage() . "\n");
}

$getID3 = new getID3;
$musicFolder = '/var/www/music'; 

echo "--- Iniciando Scan de Música ---\n";

if (!is_dir($musicFolder)) {
    die("Erro: A pasta de música $musicFolder não existe no container.\n");
}

$directory = new RecursiveDirectoryIterator($musicFolder);
$iterator = new RecursiveIteratorIterator($directory);

$count = 0;

foreach ($iterator as $file) {
    if ($file->isFile() && strtolower($file->getExtension()) === 'mp3') {
        
        $fullPath = $file->getRealPath();
        $relativePath = str_replace('/var/www/music/', '', $fullPath);
        
        echo "Analisando: $relativePath ... ";

        $fileInfo = $getID3->analyze($fullPath);
        
        $title  = $fileInfo['format']['title'] ?? $file->getFilename();
        $artist = $fileInfo['format']['artist'] ?? 'Unknown Artist';
        $album  = $fileInfo['format']['album'] ?? 'Unknown Album';
        $genre  = $fileInfo['format']['genre'] ?? 'Unknown';
        
        $duration = 0;
        if (isset($fileInfo['time']['total_seconds'])) {
            $duration = (int)$fileInfo['time']['total_seconds'];
        }

        $fileSize = $file->getSize();
        $checksum = sha1_file($fullPath);

        $stmt = $pdo->prepare("SELECT id, checksum FROM tracks WHERE file_path = ?");
        $stmt->execute([$relativePath]);
        $track = $stmt->fetch();

        if ($track) {
            if ($track['checksum'] !== $checksum) {
                $update = $pdo->prepare("UPDATE tracks SET title=?, artist=?, album=?, genre=?, duration=?, file_size=?, checksum=? WHERE id=?");
                $update->execute([$title, $artist, $album, $genre, $duration, $fileSize, $checksum, $track['id']]);
                echo "[UPDATED]\n";
            } else {
                echo "[SKIPPED]\n";
            }
        } else {
            $insert = $pdo->prepare("INSERT INTO tracks (title, artist, album, genre, file_path, duration, file_size, checksum) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
            $insert->execute([$title, $artist, $album, $genre, $relativePath, $duration, $fileSize, $checksum]);
            echo "[INSERTED]\n";
        }
        $count++;
    }
}

echo "--- Scan Concluído! ($count ficheiros processados) ---\n";
