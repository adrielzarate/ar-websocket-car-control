import {
  AssetType,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SessionMode,
  SRGBColorSpace,
  World,
  CylinderGeometry,
  AssetManager
} from '@iwsdk/core';

import {
  DistanceGrabbable,
  MovementMode,
  Interactable,
  PlaybackMode,
  ScreenSpace
} from '@iwsdk/core';

import * as THREE from 'three';
import io from 'socket.io-client';

const socket = io('https://192.168.1.121:3001');
socket.on('connect', () => console.log('Conectado via HTTPS'));

const assets = {
  car: {
    url: './car.glb',
    type: AssetType.GLTF,
    priority: 'critical'
  }
};

World.create(document.getElementById('scene-container'), {
  assets,
  xr: {
    sessionMode: SessionMode.ImmersiveAR,
    offer: 'always',
    features: {
      handTracking: true,
      anchors: false,
      hitTest: { required: true },
      planeDetection: false,
      meshDetection: false,
      layers: true,
    },
  },
  features: {
    locomotion: false,
    grabbing: false,
    physics: false,
    sceneUnderstanding: false,
    environmentRaycast: true,
  },
}).then((world) => {
  const { camera } = world;
  camera.position.set(0, 1, 0.5);

  const { scene: car } = AssetManager.getGLTF('car');

  car.position.set(0, 0, -1.8);
  car.scale.setScalar(.1);
  car.rotation.y = Math.PI;

  world
    .createTransformEntity(car)
    .addComponent(Interactable)
    .addComponent(DistanceGrabbable, {
      movementMode: MovementMode.MoveFromTarget
    });

  const controls = {
    throttle: 0, // -1, 0, 1
    steer: 0     // -1 a 1 (desde giroscopio)
  };

  const maxSpeed = 0.06;
  const accel = 0.00006;
  const maxTurn = 0.001;
  const friction = 0.90;

  let velocity = 0;
  let direction = 0;


  socket.on('mensaje', (data) => {
    controls.throttle = data.throttle; // botones
    controls.steer = data.steer;       // giroscopio procesado

    if (controls.throttle !== 0) {
      velocity += controls.throttle * accel;
    } else {
      velocity *= friction;
    }

    velocity = THREE.MathUtils.clamp(velocity, -maxSpeed, maxSpeed);

    const targetDirection = controls.steer * maxTurn;

    direction += (targetDirection - direction);

    if (Math.abs(velocity) > 0) {
      const speedFactor = Math.abs(velocity) / maxSpeed;
      const reverseFactor = velocity >= 0 ? 1 : -1;

      car.rotation.y -= direction * speedFactor * reverseFactor;
    }

    const forward = new THREE.Vector3(0, 0, 1);
    forward.applyQuaternion(car.quaternion);

    car.position.add(forward.multiplyScalar(velocity));

    console.log(controls)
  });
});
