// Variables de las pantallas
const puzzleScreen = document.getElementById('puzzle-screen');
const envelopeScreen = document.getElementById('envelope-screen');
const questionScreen = document.getElementById('question-screen');

// Variables del sobre y pregunta
const envelope = document.getElementById('envelope');
const btnNo = document.getElementById('btn-no');
const btnSi = document.getElementById('btn-si');
const pregunta = document.getElementById('pregunta');
const botonesDiv = document.querySelector('.botones');
const mensajeFinal = document.getElementById('mensaje-final');
const catGif = document.getElementById('cat-gif');

// Lógica del Rompecabezas
const puzzle = document.getElementById('puzzle');
let order = [];

function isAdjacent(i, j) {
    const rowI = Math.floor(i / 3);
    const colI = i % 3;
    const rowJ = Math.floor(j / 3);
    const colJ = j % 3;
    const dr = Math.abs(rowI - rowJ);
    const dc = Math.abs(colI - colJ);
    return (dr + dc) === 1;
}

function swapTiles(i, j) {
    [order[i], order[j]] = [order[j], order[i]];
    renderPuzzle();
}

function checkSolved() {
    for (let k = 0; k < 9; k++) {
        if (order[k] !== k) return false;
    }
    return true;
}

function renderPuzzle() {
    puzzle.innerHTML = '';
    order.forEach((val, idx) => {
        const div = document.createElement('div');
        div.classList.add('puzzle-piece');
        
        if (val === 8) {
            div.classList.add('puzzle-empty');
        } else {
            const row = Math.floor(val / 3);
            const col = val % 3;
            div.style.backgroundPosition = `-${col * 100}px -${row * 100}px`;
        }
        
        // Añadir clase movible si está junto al hueco
        const emptyIdx = order.indexOf(8);
        if (isAdjacent(idx, emptyIdx)) {
            div.classList.add('movable');
        }

        const handleClick = () => {
            const currentEmptyIdx = order.indexOf(8);
            if (isAdjacent(idx, currentEmptyIdx)) {
                swapTiles(idx, currentEmptyIdx);
                if (checkSolved()) {
                    setTimeout(() => { showCelebration(); }, 200);
                }
            } else {
                div.classList.add('shake');
                setTimeout(() => div.classList.remove('shake'), 300);
            }
        };

        div.addEventListener('click', handleClick);
        div.addEventListener('touchstart', (e) => { e.preventDefault(); handleClick(); }, {passive: false});
        puzzle.appendChild(div);
    });
}

function shufflePuzzle() {
    do {
        order = [...Array(9).keys()];
        for (let i = order.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [order[i], order[j]] = [order[j], order[i]];
        }
    } while (checkSolved());
}

function initPuzzle() {
    shufflePuzzle();
    renderPuzzle();
}

// Lógica de Celebración
function spawnConfetti() {
    const container = document.getElementById('confetti-container');
    const colors = ['#f39c12','#e74c3c','#2ecc71','#3498db','#9b59b6'];
    for (let i = 0; i < 50; i++) {
        const piece = document.createElement('div');
        piece.classList.add('confetti');
        piece.style.backgroundColor = colors[Math.floor(Math.random()*colors.length)];
        piece.style.left = Math.random() * 100 + 'vw';
        piece.style.animationDelay = Math.random() * 2 + 's';
        piece.style.opacity = Math.random() * 0.5 + 0.5;
        container.appendChild(piece);
        setTimeout(() => piece.remove(), 4000);
    }
}

function showCelebration() {
    const cele = document.getElementById('celebration');
    cele.classList.remove('oculto');
    void cele.offsetWidth; // Forzar renderizado
    cele.classList.add('active');
    spawnConfetti();
    
    // Después de 3 segundos de confeti, pasamos a la pantalla del sobre
    setTimeout(() => {
        cele.classList.remove('active');
        cele.classList.add('oculto');
        showEnvelopeScreen();
    }, 3000);
}

// Lógica de transición al sobre
function showEnvelopeScreen() {
    puzzleScreen.classList.add('oculto');
    envelopeScreen.classList.remove('oculto');
}

// Lógica para abrir el sobre
envelope.addEventListener('click', () => {
    envelope.classList.add('open');
    // Esperamos a que termine la animación para mostrar la pregunta
    setTimeout(() => {
        envelopeScreen.classList.add('oculto');
        questionScreen.classList.remove('oculto');
    }, 1500); 
});

// Lógica del botón que escapa
function escapar(e) {
    if(e) e.preventDefault(); 
    const maxX = window.innerWidth - btnNo.clientWidth - 20;
    const maxY = window.innerHeight - btnNo.clientHeight - 20;
    const randomX = Math.floor(Math.random() * maxX);
    const randomY = Math.floor(Math.random() * maxY);

    btnNo.style.position = 'fixed';
    btnNo.style.left = randomX + 'px';
    btnNo.style.top = randomY + 'px';
}

btnNo.addEventListener('mouseover', escapar);
btnNo.addEventListener('touchstart', escapar, {passive: false});

// Lógica al elegir "Sí"
btnSi.addEventListener('click', () => {
    pregunta.style.display = 'none';
    botonesDiv.style.display = 'none';
    btnNo.style.display = 'none';
    mensajeFinal.classList.remove('oculto');
    catGif.src = "https://ih1.redbubble.net/image.5148552854.2417/pp,504x498-pad,600x600,f8f8f8.jpg"; 
});

// ==========================================
// TRUCO SECRETO (Solo tú lo sabes)
// Tocar el título 5 veces rápido para saltar el puzzle
// ==========================================
const tituloSecreto = document.getElementById('titulo-secreto');
let clicsSecretos = 0;
let tiempoReset;

tituloSecreto.addEventListener('click', () => {
    clicsSecretos++;
    
    // Si llega a 5 clics, ejecutamos la celebración directamente
    if (clicsSecretos === 5) {
        // Marcamos el puzzle como resuelto visualmente (opcional pero se ve mejor)
        puzzle.style.pointerEvents = 'none'; 
        
        // Lanzamos la celebración que lleva al sobre
        showCelebration(); 
        clicsSecretos = 0; // Reiniciamos el contador por si acaso
    }

    // Reiniciamos el contador si se tarda más de 2 segundos entre clics
    clearTimeout(tiempoReset);
    tiempoReset = setTimeout(() => {
        clicsSecretos = 0;
    }, 2000);
});

// Iniciar juego al cargar
window.addEventListener('load', initPuzzle);

