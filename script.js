// Import Firebase
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.3.1/firebase-app.js";
import { getDatabase, ref, set, onValue, update, remove } from "https://www.gstatic.com/firebasejs/10.3.1/firebase-database.js";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyASt_Nj1D2MJXM1rcLgOryqmBlYbEVfBSE",
  authDomain: "card-deception-game.firebaseapp.com",
  databaseURL: "https://card-deception-game-default-rtdb.firebaseio.com/",
  projectId: "card-deception-game",
  storageBucket: "card-deception-game.appspot.com",
  messagingSenderId: "1001422673339",
  appId: "1:1001422673339:web:4742dd0aeb7e00feb8609e"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// DOM Elements
const lobby = document.getElementById('lobby');
const gameDiv = document.getElementById('game');
const playerNameInput = document.getElementById('playerName');
const createRoomBtn = document.getElementById('createRoom');
const joinRoomBtn = document.getElementById('joinRoom');
const roomIdInput = document.getElementById('roomIdInput');
const roomTitle = document.getElementById('roomTitle');
const playerScoreSpan = document.getElementById('playerScore');
const opponentScoreSpan = document.getElementById('opponentScore');
const standBtn = document.getElementById('stand');
const replace1Btn = document.getElementById('replace1');
const replace2Btn = document.getElementById('replace2');
const returnLobbyBtn = document.getElementById('returnLobby');

let playerName, roomId, role, playerScore = 0, opponentScore = 0, actionCount = 0;

// Utility: generate room ID
function generateRoomId() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// Show game UI
function showGameUI() {
  lobby.style.display = 'none';
  gameDiv.style.display = 'block';
  roomTitle.textContent = `Room: ${roomId} (${role})`;
}

// Return to lobby
function returnToLobby() {
  if(roomId) remove(ref(db, 'rooms/' + roomId + '/players/' + playerName));
  lobby.style.display = 'block';
  gameDiv.style.display = 'none';
  playerScore = 0;
  opponentScore = 0;
  actionCount = 0;
  roomId = null;
}
returnLobbyBtn.addEventListener('click', returnToLobby);

// Create room
createRoomBtn.addEventListener('click', () => {
  playerName = playerNameInput.value || 'Player';
  roomId = generateRoomId();
  role = 'Card Holder';
  set(ref(db, 'rooms/' + roomId), {players: {[playerName]: {role: role, score: 0}}});
  showGameUI();
});

// Join room
joinRoomBtn.addEventListener('click', () => {
  playerName = playerNameInput.value || 'Player';
  roomId = roomIdInput.value.toUpperCase();
  role = 'Convinver';
  const playerRef = ref(db, 'rooms/' + roomId + '/players/' + playerName);
  set(playerRef, {role: role, score: 0});
  showGameUI();
});

// Card actions
function handleAction(action) {
  if(actionCount >= 2) return alert("Max 2 actions per turn");
  actionCount++;
  update(ref(db, 'rooms/' + roomId + '/players/' + playerName), {lastAction: action});
  if(actionCount >= 2) {
    // Switch roles
    alert('Turn ended. Roles switching!');
    actionCount = 0;
  }
}

standBtn.addEventListener('click', () => handleAction('stand'));
replace1Btn.addEventListener('click', () => handleAction('replace1'));
replace2Btn.addEventListener('click', () => handleAction('replace2'));

// Listen for score updates
onValue(ref(db, 'rooms/' + roomId), (snapshot) => {
  const data = snapshot.val();
  if(!data) return;
  const players = data.players;
  for(let name in players){
    if(name === playerName) playerScore = players[name].score;
    else opponentScore = players[name].score;
  }
  playerScoreSpan.textContent = playerScore;
  opponentScoreSpan.textContent = opponentScore;
  if(playerScore >= 3 || opponentScore >= 3){
    alert((playerScore>=3?playerName:'Opponent') + ' wins!');
    returnToLobby();
  }
});
