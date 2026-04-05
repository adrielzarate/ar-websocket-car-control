import io from 'socket.io-client';

const socket = io('https://192.168.1.121:3001');
socket.on('connect', () => console.log('connected'));
socket.on('connect_error', err => console.log('Error:', err));

const controls = {
  throttle: 0,
  steer: 0
};

const btnForward = document.getElementById('btnForward');
const btnBackward = document.getElementById('btnBackward');
const start = document.getElementById('resetBtn');

start.addEventListener('click', enableSensors);

btnForward.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  controls.throttle = 1;
});

btnForward.addEventListener('pointerup', () => {
  controls.throttle = 0;
});

btnBackward.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  controls.throttle = -1;
});

btnBackward.addEventListener('pointerup', () => {
  controls.throttle = 0;
});

function calcSteer(alpha) {
  if (controls.throttle === 0) {
    return 0;
  } else {
    alpha -= initialAlpha;
    const steer = (alpha > 180) ? alpha - 360 : alpha;
    return steer * -1;
  }
}

let initialAlpha = null;

function calibrate() {
  function setInitial(event) {
    initialAlpha = event.alpha;
    window.removeEventListener("deviceorientation", setInitial);
  }
  window.addEventListener("deviceorientation", setInitial);
}

function enableSensors() {
  if (typeof DeviceOrientationEvent.requestPermission === 'function') {
    DeviceOrientationEvent.requestPermission()
      .then(response => {
        if (response === 'granted') {
          calibrate();
          window.addEventListener('deviceorientation', (event) => {
            controls.steer = calcSteer(event.alpha);
          });

        } else {
          socket.emit('mensaje', 'Not allowed');
        }
      })
      .catch(console.error);
  } else {
    calibrate();
    window.addEventListener('deviceorientation', (event) => {
      controls.steer = calcSteer(event.alpha);
    });
  }
}

function sendControls() {
  socket.emit('mensaje', controls);
  requestAnimationFrame(sendControls);
}

sendControls();
