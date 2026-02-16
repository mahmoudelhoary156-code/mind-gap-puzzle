let size = 4;
let tiles = [];
let moves = 0;
let hintsLeft = 3;
let lastHintIdx = -1; // لتجنب تكرار نفس التلميح مرتين متتاليتين

const boardElement = document.getElementById('puzzle-board');
const movesDisplay = document.getElementById('moves');
const hintsDisplay = document.getElementById('hints');

function changeDifficulty(newSize) {
    size = newSize;
    document.querySelectorAll('.difficulty-modes button').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`btn-${size}`).classList.add('active');
    boardElement.className = `board size-${size}`;
    initGame();
}

function initGame() {
    moves = 0;
    hintsLeft = 3;
    lastHintIdx = -1;
    movesDisplay.innerText = moves;
    hintsDisplay.innerText = hintsLeft;
    
    do {
        tiles = [...Array(size * size - 1).keys()].map(x => x + 1);
        tiles.push(0);
        shuffle(tiles);
    } while (!isSolvable(tiles));
    
    renderBoard();
}

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

function isSolvable(puzzle) {
    let inversions = 0;
    for (let i = 0; i < puzzle.length - 1; i++) {
        for (let j = i + 1; j < puzzle.length; j++) {
            if (puzzle[i] && puzzle[j] && puzzle[i] > puzzle[j]) inversions++;
        }
    }
    if (size % 2 !== 0) return inversions % 2 === 0;
    const emptyRowFromBottom = size - Math.floor(puzzle.indexOf(0) / size);
    return (emptyRowFromBottom % 2 === 0) ? (inversions % 2 !== 0) : (inversions % 2 === 0);
}

function renderBoard() {
    boardElement.innerHTML = '';
    tiles.forEach((tile, index) => {
        const div = document.createElement('div');
        div.className = `tile ${tile === 0 ? 'empty' : ''}`;
        div.innerText = tile === 0 ? '' : tile;
        
        if (tile !== 0) {
            div.onclick = () => moveTile(index);
            div.ontouchstart = (e) => { e.preventDefault(); moveTile(index); };
        }
        boardElement.appendChild(div);
    });
}

function moveTile(index) {
    const emptyIdx = tiles.indexOf(0);
    if (getNeighbors(emptyIdx).includes(index)) {
        [tiles[index], tiles[emptyIdx]] = [tiles[emptyIdx], tiles[index]];
        moves++;
        movesDisplay.innerText = moves;
        renderBoard();
        if (checkWin()) setTimeout(() => alert("Congratulations! You solved it!"), 100);
    }
}

function getNeighbors(idx) {
    const n = [];
    const r = Math.floor(idx / size), c = idx % size;
    if (r > 0) n.push(idx - size);
    if (r < size - 1) n.push(idx + size);
    if (c > 0) n.push(idx - 1);
    if (c < size - 1) n.push(idx + 1);
    return n;
}

// متغير جديد في أعلى الملف لتخزين قيمة آخر تلميح
let lastHintedValue = -1; 

function useSmartHint() {
    if (hintsLeft <= 0) {
        alert("No hints left!");
        return;
    }

    const emptyIdx = tiles.indexOf(0);
    const neighbors = getNeighbors(emptyIdx);
    
    // 1. استخراج الأرقام الفعلية للمربعات المجاورة (وليس مجرد مكانها)
    // 2. تصفية الأرقام لاستبعاد الرقم الذي تم التلميح له في المرة السابقة
    let validMoves = neighbors.filter(idx => tiles[idx] !== lastHintedValue);

    if (validMoves.length === 0) {
        // في حالة نادرة جداً إذا كان هناك خيار واحد فقط وهو المكرر
        validMoves = neighbors; 
    }

    // اختيار أفضل حركة ذكية من القائمة المفلترة
    let bestMoveIdx = -1;
    for (let idx of validMoves) {
        // إذا كان الرقم المجاور هو الذي ينتمي أصلاً لمكان الفراغ الحالي، فهو التلميح الأفضل
        if (tiles[idx] === emptyIdx + 1) {
            bestMoveIdx = idx;
            break;
        }
    }

    // إذا لم نجد حركة مثالية، نختار حركة عشوائية من الحركات غير المكررة
    if (bestMoveIdx === -1) {
        bestMoveIdx = validMoves[Math.floor(Math.random() * validMoves.length)];
    }

    // تحديث "الذاكرة" بقيمة الرقم الحالي لمنع تكراره المرة القادمة
    lastHintedValue = tiles[bestMoveIdx];
    
    highlightTile(bestMoveIdx);
    hintsLeft--;
    hintsDisplay.innerText = hintsLeft;
}

    const emptyIdx = tiles.indexOf(0);
    const neighbors = getNeighbors(emptyIdx);
    
    // البحث عن أفضل قطعة للتحريك (التي يجب أن تكون في هذا المكان أصلاً)
    let bestMove = -1;
    for (let neighborIdx of neighbors) {
        const tileValue = tiles[neighborIdx];
        // هل هذا الرقم مكانه الصحيح هو موقع الفراغ الحالي؟
        if (tileValue === emptyIdx + 1 && neighborIdx !== lastHintIdx) {
            bestMove = neighborIdx;
            break;
        }
    }

    // إذا لم نجد حركة مثالية واضحة، نختار واحدة عشوائية لم يتم تكرارها
    if (bestMove === -1) {
        let possibleMoves = neighbors.filter(idx => idx !== lastHintIdx);
        bestMove = possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
    }

    lastHintIdx = bestMove;
    highlightTile(bestMove);
    hintsLeft--;
    hintsDisplay.innerText = hintsLeft;


function highlightTile(index) {
    const tileElements = document.querySelectorAll('.tile');
    tileElements[index].classList.add('hint-active');
    setTimeout(() => {
        tileElements[index].classList.remove('hint-active');
    }, 1500); // وميض لمدة ثانية ونصف
}

function checkWin() {
    return tiles.slice(0, -1).every((t, i) => t === i + 1);
}

initGame();