const socket = io();
const role = localStorage.getItem('role');
const username = localStorage.getItem('username');

socket.emit('join', username);

if (role === 'admin') {
  document.getElementById('adminPanel').style.display = 'block';
}

function sendVideo() {
  const link = document.getElementById('videoLink').value;
  socket.emit('setVideo', link);
}

socket.on('startCountdown', link => {
  document.getElementById('countdown').innerText = 'Starting in 30 seconds...';
});

socket.on('playVideo', link => {
  const player = document.getElementById('player');
  player.src = link;
  player.style.display = 'block';
  player.play();
  document.getElementById('countdown').innerText = '';
});

socket.on('syncVideo', ({ link, offset }) => {
  const player = document.getElementById('player');
  player.src = link;
  player.style.display = 'block';
  player.currentTime = offset;
  player.play();
});

function sendMsg() {
  const msg = document.getElementById('msg').value;
  socket.emit('chat', msg);
  document.getElementById('msg').value = '';
}

socket.on('chat', msg => {
  const box = document.getElementById('chatBox');
  box.innerHTML += `<div>${msg}</div>`;
});

socket.on('updateUsers', users => {
  const list = document.getElementById('userList');
  list.innerHTML = '';
  users.forEach(u => {
    list.innerHTML += `<li>${u}</li>`;
  });
});