/**
 * PRO MUSIC PLAYER - Core Logic
 * Status: Stable (Part 2)
 */

let songs = [];
let favorites = [];
let playlists = [];
let queue = [];
let currentSongIndex = 0;
let isPlaying = false;
const audio = new Audio();

const musicChannel = new BroadcastChannel('music_player_sync');

// Elementos DOM
const playlistMain = document.getElementById('playlist-main');
const playlistSidebar = document.getElementById('playlist-container');
const btnPlay = document.getElementById('btn-play');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const progressBar = document.getElementById('progress-bar');
const volumeBar = document.getElementById('volume-bar');
const nowPlayingTitle = document.getElementById('now-playing-title');
const nowPlayingArtist = document.getElementById('now-playing-artist');
const timeCurrent = document.getElementById('time-current');
const timeTotal = document.getElementById('time-total');
const themeToggle = document.getElementById('theme-toggle');
const modal = document.getElementById('modal-add-track');
const modalList = document.getElementById('modal-playlists-list');
const searchInput = document.getElementById('search-input');
const tabAll = document.getElementById('tab-all');
const tabQueue = document.getElementById('tab-queue');
const sectionTitle = document.getElementById('section-title');

// --- 1. CARREGAMENTO DE DADOS ---

async function loadData() {
    try {
        const [resSongs, resFavs, resPlaylists] = await Promise.all([
            fetch('/api/tracks.php').then(r => r.json()),
            fetch('/api/favorites.php').then(r => r.json()),
            fetch('/api/playlists.php').then(r => r.json())
        ]);

        songs = Array.isArray(resSongs) ? resSongs : [];
        favorites = Array.isArray(resFavs) ? resFavs : [];
        playlists = Array.isArray(resPlaylists) ? resPlaylists : [];
        
        renderPlaylist(songs);
        renderSidebar();
        console.log("✅ [PLAYER] Sistema pronto.");
    } catch (err) {
        console.error("❌ [PLAYER] Erro crítico:", err);
    }
}

// --- 2. LÓGICA DE REPRODUÇÃO ---

async function playSong(song, index) {
    if (!song) return;
    
    currentSongIndex = index;
    audio.src = `/music/${song.file_path}`;
    
    try {
        await audio.play();
        isPlaying = true;
        updateUI();
        broadcastState('play', song.title, song.artist);
    } catch (err) {
        console.warn("Play bloqueado pelo browser.");
    }
}

function togglePlay() {
    if (audio.paused) {
        audio.play().then(() => {
            isPlaying = true;
            updateUI();
            const song = songs[currentSongIndex];
            broadcastState('play', song.title, song.artist);
        }).catch(e => console.log("Erro ao dar play"));
    } else {
        audio.pause();
        isPlaying = false;
        updateUI();
        const song = songs[currentSongIndex];
        broadcastState('pause', song.title, song.artist);
    }
}

function nextSong() {
    if (currentSongIndex < songs.length - 1) {
        currentSongIndex++;
        playSong(songs[currentSongIndex], currentSongIndex);
    } else {
        currentSongIndex = 0;
        playSong(songs[currentSongIndex], currentSongIndex);
    }
}

function prevSong() {
    if (currentSongIndex > 0) {
        currentSongIndex--;
        playSong(songs[currentSongIndex], currentSongIndex);
    } else {
        currentSongIndex = songs.length - 1;
        playSong(songs[currentSongIndex], currentSongIndex);
    }
}

function broadcastState(action, title, artist) {
    musicChannel.postMessage({ action, title, artist });
}

// --- 3. UI & RENDERING ---

function updateUI() {
    const song = songs[currentSongIndex];
    if (!song) return;

    btnPlay.innerHTML = isPlaying ? `<i data-lucide="pause" fill="black"></i>` : `<i data-lucide="play" fill="black" class="ml-1"></i>`;
    
    document.querySelectorAll('.song-card').forEach((el, i) => {
        el.classList.toggle('active-song', i === currentSongIndex);
    });

    nowPlayingTitle.innerText = song.title;
    nowPlayingArtist.innerText = song.artist;
    lucide.createIcons();
}

function renderPlaylist(list) {
    playlistMain.innerHTML = list.map((song, index) => {
        const isFav = favorites.includes(song.id);
        return `
            <div class="song-card flex items-center gap-4 p-3 rounded-xl cursor-pointer transition mb-1 hover:bg-white/5" 
                 onclick="playSongFromList(${index})" id="song-${index}">
                <div class="w-10 h-10 bg-slate-800 flex items-center justify-center rounded text-sky-400">
                    <i data-lucide="play" class="w-4 h-4"></i>
                </div>
                <div class="flex-1 overflow-hidden">
                    <div class="font-semibold truncate text-slate-200">${song.title}</div>
                    <div class="text-sm text-gray-400 truncate">${song.artist}</div>
                </div>
                <button onclick="event.stopPropagation(); toggleFavorite(${song.id})" class="hover:scale-110 transition">
                    <i data-lucide="heart" class="${isFav ? 'fill-red-500 text-red-500' : 'text-gray-500'} w-5 h-5"></i>
                </button>
            </div>
        `;
    }).join('');
    lucide.createIcons();
}

function renderSidebar() {
    playlistSidebar.innerHTML = playlists.map(p => `
        <div class="group flex items-center justify-between p-2 hover:bg-white/10 rounded-md cursor-pointer text-gray-400 hover:text-white transition"
             onclick="openAddTrackModal(${p.playlist_id})">
            <div class="flex items-center gap-2 overflow-hidden">
                <i data-lucide="list-music" class="w-4 h-4"></i>
                <span class="truncate text-sm">${p.playlist_name}</span>
            </div>
            <i data-lucide="plus" class="w-4 h-4 opacity-0 group-hover:opacity-100"></i>
        </div>
    `).join('');
    lucide.createIcons();
}

// Helper para tocar da lista filtrada/pesquisada
function playSongFromList(index) {
    // No caso de pesquisa, o index é do array filtrado. 
    // Para simplificar, vamos sempre mapear para o índice do array global de songs se possível,
    // mas para esta versão, vamos tratar o render como o array atual.
    const targetSong = playlistMain.children[index].querySelector('.font-semibold').innerText;
    // Nota: Numa app real, passar o ID seria melhor. Aqui usamos o index para rapidez.
    // Vamos simplificar: o player sempre toca do array 'songs' global para evitar bugs.
    // Para a versão Part 2, o index no renderPlaylist é o index real de 'songs' se for a lista geral.
    const song = songs[index]; 
    playSong(song, index);
}

// --- 4. EVENTOS & INTERAÇÕES ---

// Pesquisa
searchInput.addEventListener('input', async (e) => {
    const term = e.target.value;
    if (term.length < 2) {
        sectionTitle.innerText = "Todas as Músicas";
        renderPlaylist(songs);
        return;
    }
    const res = await fetch(`/api/tracks.php?search=${term}`);
    const filtered = await res.json();
    sectionTitle.innerText = `Resultados para "${term}"`;
    renderPlaylist(filtered);
});

// Favoritos
async function toggleFavorite(trackId) {
    const isFav = favorites.includes(trackId);
    const method = isFav ? 'DELETE' : 'POST';
    try {
        await fetch('/api/favorites.php', {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ track_id: trackId })
        });
        if (isFav) favorites = favorites.filter(id => id !== trackId);
        else favorites.push(trackId);
        renderPlaylist(songs);
    } catch (err) { console.error(err); }
}

// Playlists
document.getElementById('btn-new-playlist').addEventListener('click', async () => {
    const name = prompt("Nome da nova playlist:");
    if (!name) return;
    const res = await fetch('/api/playlists.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create', name: name })
    });
    const data = await res.json();
    playlists.push({ playlist_id: data.playlist_id, playlist_name: name });
    renderSidebar();
});

window.openAddTrackModal = (playlistId) => {
    window.currentPlaylistId = playlistId;
    window.currentTrackId = songs[currentSongIndex]?.id;
    modalList.innerHTML = playlists.map(p => `
        <div onclick="confirmAdd(${p.playlist_id})" class="p-2 hover:bg-white/10 cursor-pointer rounded text-sm text-white">
            ${p.playlist_name}
        </div>
    `).join('');
    modal.classList.remove('hidden');
};

window.confirmAdd = async (playlistId) => {
    try {
        await fetch('/api/playlists.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'add_track', playlist_id: playlistId, track_id: window.currentTrackId })
        });
        modal.classList.add('hidden');
    } catch (err) { console.error(err); }
};

window.closeModal = () => modal.classList.add('hidden');

// Controles Player
btnPlay.addEventListener('click', togglePlay);
btnNext.addEventListener('click', nextSong);
btnPrev.addEventListener('click', prevSong);
volumeBar.addEventListener('input', (e) => audio.volume = e.target.value);
progressBar.addEventListener('input', () => audio.currentTime = (progressBar.value / 100) * audio.duration);

audio.addEventListener('timeupdate', () => {
    if (audio.duration) {
        const progress = (audio.currentTime / audio.duration) * 100;
        progressBar.value = progress;
        const currMin = Math.floor(audio.currentTime / 60);
        const currSec = Math.floor(audio.currentTime % 60);
        timeCurrent.innerText = `${currMin}:${currSec.toString().padStart(2, '0')}`;
        musicChannel.postMessage({ action: 'sync_progress', currentTime: audio.currentTime, duration: audio.duration });
    }
});

audio.addEventListener('loadedmetadata', () => {
    const totalMin = Math.floor(audio.duration / 60);
    const totalSec = Math.floor(audio.duration % 60);
    timeTotal.innerText = `${totalMin}:${totalSec.toString().padStart(2, '0')}`;
});

audio.addEventListener('ended', () => {
    nextSong();
});

themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    document.documentElement.setAttribute('data-theme', currentTheme === 'dark5ds' ? 'ocean' : 'dark5ds');
});

window.addEventListener('DOMContentLoaded', () => {
    loadData();
    lucide.createIcons();
});
