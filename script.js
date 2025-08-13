'use strict';

// Elemente nga HTML
var cells = document.querySelectorAll('.cell');
var statusText = document.getElementById('statusText');
var btnUndo = document.getElementById('btnUndo');
var btnRestart = document.getElementById('btnRestart');
var btnResetScores = document.getElementById('btnResetScores');

var scoreXEl = document.getElementById('scoreX');
var scoreOEl = document.getElementById('scoreO');
var scoreDEl = document.getElementById('scoreD');
var nameXEl = document.getElementById('nameX');
var nameOEl = document.getElementById('nameO');

// Modal i cilësimeve
var modal = document.getElementById('settings');
var openSettings = document.getElementById('openSettings');
var closeSettings = document.getElementById('closeSettings');
var saveSettings = document.getElementById('saveSettings');

var inputP1 = document.getElementById('player1');
var inputP2 = document.getElementById('player2');
var themeSelect = document.getElementById('theme');

// Linjat fituese (8 kombinime)
var WIN_LINES = [
	[0,1,2],[3,4,5],[6,7,8],
	[0,3,6],[1,4,7],[2,5,8],
	[0,4,8],[2,4,6]
];

function getRadioValue(name) {
	var selector = 'input[name="' + name + '"]:checked';
	var el = document.querySelector(selector);
	return el ? el.value : null;
}

function createEmptyBoard() {
	return ['', '', '', '', '', '', '', '', ''];
}

// Gjendja e lojës
var state = {
	board: createEmptyBoard(),
	currentPlayer: 'X',
	nextStarter: 'X',
	gameOver: false,
	history: [],
	scores: { X: 0, O: 0, D: 0 },
	playersByMark: { X: 'Lojtari 1', O: 'Lojtari 2' },
	startingMode: 'X', // 'X' | 'O' | 'alternate'
	theme: 'light'
};


init();

function init() {
	
	for (var i = 0; i < cells.length; i++) {
		cells[i].addEventListener('click', onCellClick);
	}

	btnUndo.addEventListener('click', onUndo);
	btnRestart.addEventListener('click', onRestartRound);
	btnResetScores.addEventListener('click', onResetScores);

	openSettings.addEventListener('click', function () { modal.classList.add('open'); });
	closeSettings.addEventListener('click', function () { modal.classList.remove('open'); });
	saveSettings.addEventListener('click', onSaveSettings);

	// Vlerat fillestare të formularit
	inputP1.value = 'Lojtari 1';
	inputP2.value = 'Lojtari 2';
	themeSelect.value = 'light';

	renderAll();
}


function onCellClick(e) {
	var index = Number(e.currentTarget.getAttribute('data-index'));
	if (state.gameOver) return;
	if (state.board[index] !== '') return;

	state.board[index] = state.currentPlayer;
	state.history.push(index);

	var winInfo = checkWin(state.board, state.currentPlayer);
	if (winInfo) {
		endRound(state.currentPlayer, winInfo);
	} else if (isDraw(state.board)) {
		endRound('D', null);
	} else {
		switchTurn();
	}

	renderAll();
}

function switchTurn() {
	state.currentPlayer = state.currentPlayer === 'X' ? 'O' : 'X';
}

function isDraw(board) {
	for (var i = 0; i < board.length; i++) {
		if (board[i] === '') return false;
	}
	return true;
}

function checkWin(board, mark) {
	for (var i = 0; i < WIN_LINES.length; i++) {
		var line = WIN_LINES[i];
		var a = line[0];
		var b = line[1];
		var c = line[2];
		if (board[a] === mark && board[b] === mark && board[c] === mark) {
			return line; // indekset fitues
		}
	}
	return null;
}

function endRound(winner, winLine) {
	state.gameOver = true;
	if (winner === 'X') { state.scores.X++; }
	else if (winner === 'O') { state.scores.O++; }
	else { state.scores.D++; }

	// thekso qelizat fituese
	if (winLine) {
		for (var i = 0; i < winLine.length; i++) {
			cells[winLine[i]].classList.add('win');
		}
	}

	// përcakto kush nis tjetrën
	if (state.startingMode === 'alternate') {
		state.nextStarter = state.nextStarter === 'X' ? 'O' : 'X';
	} else {
		state.nextStarter = state.startingMode;
	}
}

function onRestartRound() {
	clearBoardForNewRound();
	renderAll();
}

function clearBoardForNewRound() {
	state.board = createEmptyBoard();
	state.history = [];
	state.gameOver = false;
	state.currentPlayer = state.nextStarter;
	for (var i = 0; i < cells.length; i++) {
		cells[i].classList.remove('win');
	}
}

function onUndo() {
	if (state.gameOver) return; // nuk lejojmë undo pas përfundimit të rrethit
	var lastIndex = state.history.pop();
	if (lastIndex === undefined) return;
	state.board[lastIndex] = '';
	switchTurn();
	renderAll();
}

function onResetScores() {
	state.scores = { X: 0, O: 0, D: 0 };
	renderScores();
}

function onSaveSettings() {
	var name1 = inputP1.value.trim() || 'Lojtari 1';
	var name2 = inputP2.value.trim() || 'Lojtari 2';
	var p1mark = getRadioValue('p1mark'); 
	var start = getRadioValue('start');   
	var theme = themeSelect.value;        

	// caktim emrash sipas shenjave
	if (p1mark === 'X') {
		state.playersByMark.X = name1;
		state.playersByMark.O = name2;
	} else {
		state.playersByMark.X = name2;
		state.playersByMark.O = name1;
	}

	
	onResetScores();

	
	state.startingMode = start;
	state.nextStarter = start === 'alternate' ? 'X' : start;

	
	state.theme = theme;
	applyTheme(theme);

	
	modal.classList.remove('open');
	clearBoardForNewRound();
	renderAll();
}

function applyTheme(theme) {
	document.body.classList.remove('theme-light');
	document.body.classList.remove('theme-dark');
	if (theme === 'dark') {
		document.body.classList.add('theme-dark');
	} else {
		document.body.classList.add('theme-light');
	}
}


function renderBoard() {
	for (var i = 0; i < state.board.length; i++) {
		cells[i].textContent = state.board[i];
	}
}

function renderStatus() {
	if (state.gameOver) {
		var last = getLastResultText();
		statusText.textContent = last;
		return;
	}
	var name = state.playersByMark[state.currentPlayer];
	statusText.textContent = 'Rradha: ' + name + ' (' + state.currentPlayer + ')';
}

function getLastResultText() {
	var xWin = checkWin(state.board, 'X');
	var oWin = checkWin(state.board, 'O');
	if (xWin) return 'Fitues: ' + state.playersByMark.X + ' (X)';
	if (oWin) return 'Fitues: ' + state.playersByMark.O + ' (O)';
	return 'Barazim';
}

function renderScores() {
	scoreXEl.textContent = String(state.scores.X);
	scoreOEl.textContent = String(state.scores.O);
	scoreDEl.textContent = String(state.scores.D);
}

function renderNames() {
	nameXEl.textContent = state.playersByMark.X;
	nameOEl.textContent = state.playersByMark.O;
}

function renderAll() {
	renderBoard();
	renderStatus();
	renderScores();
	renderNames();
} 