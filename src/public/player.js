/**
 * PRO MUSIC PLAYER - Core Logic (Debug Mode)
 * Autor: Dark5ds Ecosystem
 */

// --- 1. Configurações e Estado ---
let songs = [];
let currentSongIndex = 0;
let isPlaying = false;
let favorites = []; // Array para guardar os IDs de favoritos (ex: [1, 5, 12])
const audio = new Audio();

// Canal de comunicação para o Widget (OBS)
const musicChannel = new BroadcastChannel('music_player_sync');

// Elementos da UI (DOM)
const playlistElement = document.getElementById('playlist');
const btnPlay = document.getElementById('btn-play');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const progressBar = document.getElementById('progress-bar');
const nowPlayingTitle = document.getElementById('now-playing-title');
const nowPlayingArtist = document.getElementById('now-playing-artist');
const timeCurrent = document.getElementById('time-current');
const timeTotal = document.getElementById('time-total');
const themeToggle = document.getElementById('theme-toggle');

// --- 2. Lógica de Comunicação (O Coração do Widget) ---

/**
 * Envia o estado do player para o Widget (OBS)
 * @param {string} action - 'play' | 'pause' | 'stopped'
 * @param {string} title - Título da música
 * @param {string} artist - Artista da música
 */
function broadcastState(action, title, artist) {
    const payload = {
        action: action,
        title: title,
        artist: artist
    };
    console.log(`📡 [PLAYER] Enviando sinal ao Widget:`, payload);
    musicChannel.postMessage(payload);
}

// --- 3. Lógica de Música (Core) ---

// Carregar músicas da API
async function loadSongs() {
    console.log("🔍 [PLAYER] Iniciando carregamento de músicas...");
    try {
        const response = await fetch('/api/tracks.php');
        if (!response.ok) throw new Error('Erro na resposta da API');
        
        songs = await response.json();
        console.log(`✅ [PLAYER] ${songs.length} músicas carregadas.`);
        renderPlaylist();
    } catch (err) {
        console.error("❌ [PLAYER] Erro ao carregar músicas:", err);
        playlistElement.innerHTML = `<div class="text-red-500 text-center">Erro ao carregar biblioteca.</div>`;
    }
}

// Renderizar a lista de reprodução
function renderPlaylist() {
    if (songs.length === 0) {
        playlistElement.innerHTML = '<div class="text-gray-500 text-center mt-10">Nenhuma música disponível.</div>';
        return;
    }

    playlistElement.innerHTML = songs.map((song, index) => {
        const isFav = favorites.includes(song.id); // Verifica se é favorito
        return `
            <div class="song-card flex items-center gap-4 p-3 rounded-xl cursor-pointer transition mb-1 hover:bg-white/5" 
                 onclick="playSong(${index})" id="song-${index}">
                <div class="w-10 h-10 bg-slate-800 flex items-center justify-center rounded text-sky-400">
                    <i data-lucide="play" class="w-4 h-4"></i>
                </div>
                <div class="flex-1 overflow-hidden">
                    <div class="font-semibold truncate text-slate-200">${song.title}</div>
                    <div class="text-sm text-gray-400 truncate">${song.artist}</div>
                </div>
                <!-- Botão de Favorito -->
                <button onclick="event.stopPropagation(); toggleFavorite(${song.id})" class="hover:scale-110 transition">
                    <i data-lucide="${isFav ? 'heart' : 'heart'}" class="${isFav ? 'fill-red-500 text-red-500' : 'text-gray-500'} w-5 h-5"></i>
                </button>
            </div>
        `;
    }).join('');
    lucide.createIcons();
}


// Reproduzir música
function playSong(index) {
    if (songs.length === 0) return;
    
    currentSongIndex = index;
    const song = songs[index];
    
    console.log(`🎵 [PLAYER] A preparar: ${song.title} - ${song.artist}`);
    
    // Definir o caminho do ficheiro (O Alias /music/ foi configurado no Apache)
    audio.src = `/music/${song.file_path}`;
    
    const playPromise = audio.play();

    if (playPromise !== undefined) {
        playPromise.then(() => {
            isPlaying = true;
            updateUI();
            // SINAL PARA O WIDGET
            broadcastState('play', song.title, song.artist);
        }).catch(error => {
            console.error("❌ [PLAYER] Erro ao reproduzir (Autoplay bloqueado):", error);
        });
    }

    renderPlaylist(); // Destacar na lista
}

// Controlos de Play/Pause
function togglePlay() {
    if (audio.paused) {
        audio.play().then(() => {
            isPlaying = true;
            updateUI();
            const song = songs[currentSongIndex];
            broadcastState('play', song.title, song.artist);
        }).catch(err => console.error("❌ Erro no Play:", err));
    } else {
        audio.pause();
        isPlaying = false;
        updateUI();
        const song = songs[currentSongIndex];
        broadcastState('pause', song.title, song.artist);
    }
}

function nextSong() {
    if (songs.length === 0) return;
    currentSongIndex = (currentSongIndex + 1) % songs.length;
    playSong(currentSongIndex);
}

function prevSong() {
    if (songs.length === 0) return;
    currentSongIndex = (currentSongIndex - 1 + songs.length) % songs.length;
    playSong(currentSongIndex);
}

function updateUI() {
    // Ícone de Play/Pause
    btnPlay.innerHTML = isPlaying 
        ? `<i data-lucide="pause" fill="black"></i>` 
        : `<i data-lucide="play" fill="black"></i>`;
    
    // Destaque da música na lista
    document.querySelectorAll('.song-card').forEach((el, i) => {
        el.classList.toggle('active-song', i === currentSongIndex);
    });

    lucide.createIcons();
}

// --- 4. Eventos de Interface (DOM) ---

btnPlay.addEventListener('click', togglePlay);
btnNext.addEventListener('click', nextSong);
btnPrev.addEventListener('click', prevSong);

// Barra de Progresso
audio.addEventListener('timeupdate', () => {
    if (audio.duration) {
        const progress = (audio.currentTime / audio.duration) * 100;
        progressBar.value = progress;
        
        // Formatar tempo (0:00)
        const currMin = Math.floor(audio.currentTime / 60);
        const currSec = Math.floor(audio.currentTime % 60);
        timeCurrent.innerText = `${currMin}:${currSec.toString().padStart(2, '0')}`;
    }
});

audio.addEventListener('loadedmetadata', () => {
    const totalMin = Math.floor(audio.duration / 60);
    const totalSec = Math.floor(audio.duration % 60);
    timeTotal.innerText = `${totalMin}:${totalSec.toString().padStart(2, '0')}`;
});

audio.addEventListener('input', () => {
    progressBar.addEventListener('input', () => {
        const time = (progressBar.value / 100) * audio.duration;
        audio.currentTime = time;
    });
});

// Quando a música termina
audio.addEventListener('ended', () => {
    isPlaying = false;
    updateUI();
    broadcastState('stopped', '', '');
    nextSong(); // Próxima automaticamente
});

// --- 5. Temas ---
themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const nextTheme = currentTheme === 'dark5ds' ? 'ocean' : 'dark5ds';
    document.documentElement.setAttribute('data-theme', nextTheme);
    console.log(`🎨 [PLAYER] Tema alterado para: ${nextTheme}`);
});

// Barra de Progresso Manual (Input)
progressBar.addEventListener('input', () => {
    const time = (progressBar.value / 100) * audio.duration;
    audio.currentTime = time;
});

// Carregar favoritos da API
async function loadFavorites() {
    try {
        const response = await fetch('/api/favorites.php');
        favorites = await response.json();
        renderPlaylist(); // Re-renderizar para mostrar os corações preenchidos
    } catch (err) {
        console.error("Erro ao carregar favoritos:", err);
    }
}

// Alternar favorito (Toggle)
async function toggleFavorite(trackId) {
    const isFavorite = favorites.includes(trackId);
    const method = isFavorite ? 'DELETE' : 'POST';
    
    try {
        const response = await fetch('/api/favorites.php', {
            method: method,
            body: JSON.stringify({ track_id: trackId }),
            headers: { 'Content-Type': 'application/json' }
        });
        const result = await response.json();

        if (result.status === 'success' || result.status === 'removed') {
            if (isFavorite) {
                favorites = favorites.filter(id => id !== trackId);
            } else {
                favorites.push(trackId);
            }
            renderPlaylist(); // Atualiza a UI
        }
    } catch (err) {
        console.error("Erro ao atualizar favorito:", err);
    }
}


// --- INICIALIZAÇÃO ---
window.addEventListener('DOMContentLoaded', () => {
    loadSongs();
    loadFavorites(); // <-- ADICIONAR ISTO
    lucide.createIcons();
    console.log("🚀 [PLAYER] Sistema Iniciado e Pronto.");
});



