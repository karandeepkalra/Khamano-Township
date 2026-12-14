import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import * as maplibregl from 'maplibre-gl';

/**
 * Creates a MapLibre GL JS custom 3D layer rendering /Site 3D Model.glb
 * at the specified geographic coordinates (Block F).
 */
export function createThreeModelLayer({
  id = 'site-3d-scene',
  planUrl = '/Site 3D Plan.glb',
  modelUrls = ['/Site 3D Model.glb'],
  lng = 76.34958,
  lat = 30.80744,
  altitude = 0,
  targetMeters = 505,
  rotateY = -Math.PI / 2,
} = {}) {
  const modelAsMercatorCoordinate = maplibregl.MercatorCoordinate.fromLngLat([lng, lat], altitude);

  const modelTransform = {
    translateX: modelAsMercatorCoordinate.x,
    translateY: modelAsMercatorCoordinate.y,
    translateZ: modelAsMercatorCoordinate.z,
    rotateX: Math.PI / 2,
    rotateY,
    rotateZ: 0,
    scale: modelAsMercatorCoordinate.meterInMercatorCoordinateUnits(),
  };

  const camera = new THREE.Camera();
  const scene = new THREE.Scene();
  let renderer = null;
  let mapInstance = null;

  return {
    id,
    type: 'custom',
    renderingMode: '3d',

    onAdd(map, gl) {
      mapInstance = map;

      const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
      scene.add(ambientLight);

      const dirLight = new THREE.DirectionalLight(0xffffff, 1.8);
      dirLight.position.set(50, 100, 80).normalize();
      scene.add(dirLight);

      const dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');

      const loader = new GLTFLoader();
      loader.setDRACOLoader(dracoLoader);

      const loadAndPlace = (url, scale, offset) => {
        loader.load(
          encodeURI(url),
          (gltf) => {
            const obj = gltf.scene;
            obj.scale.setScalar(scale);
            obj.position.copy(offset);
            obj.traverse((child) => {
              if (child.isMesh && child.material) {
                child.material.side = THREE.DoubleSide;
              }
            });
            scene.add(obj);
            if (mapInstance) mapInstance.triggerRepaint();
          },
          undefined,
          (err) => console.error('[threeModelLayer] Failed to load:', url, err)
        );
      };

      loader.load(
        encodeURI(planUrl),
        (gltf) => {
          const plan = gltf.scene;
          const box = new THREE.Box3().setFromObject(plan);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);

          const maxDim = Math.max(size.x, size.y, size.z) || 1;
          const sharedScale = targetMeters / maxDim;
          const sharedOffset = new THREE.Vector3(
            -center.x * sharedScale,
            -box.min.y * sharedScale,
            -center.z * sharedScale
          );

          plan.scale.setScalar(sharedScale);
          plan.position.copy(sharedOffset);
          plan.traverse((child) => {
            if (child.isMesh && child.material) {
              child.material.side = THREE.DoubleSide;
            }
          });
          scene.add(plan);

          modelUrls.forEach((url) => loadAndPlace(url, sharedScale, sharedOffset));
          if (mapInstance) mapInstance.triggerRepaint();
        },
        undefined,
        (err) => console.error('[threeModelLayer] Failed to load plan:', err)
      );

      renderer = new THREE.WebGLRenderer({
        canvas: map.getCanvas(),
        context: gl,
        antialias: true,
      });
      renderer.autoClear = false;
    },

    render(gl, matrixOrArgs) {
      if (!renderer) return;

      const rawMatrix = Array.isArray(matrixOrArgs) || ArrayBuffer.isView(matrixOrArgs)
        ? matrixOrArgs
        : matrixOrArgs?.defaultProjectionData?.mainMatrix;

      if (!rawMatrix) return;

      const rotationX = new THREE.Matrix4().makeRotationAxis(
        new THREE.Vector3(1, 0, 0),
        modelTransform.rotateX
      );
      const rotationY = new THREE.Matrix4().makeRotationAxis(
        new THREE.Vector3(0, 1, 0),
        modelTransform.rotateY
      );
      const rotationZ = new THREE.Matrix4().makeRotationAxis(
        new THREE.Vector3(0, 0, 1),
        modelTransform.rotateZ
      );

      const m = new THREE.Matrix4().fromArray(rawMatrix);
      const l = new THREE.Matrix4()
        .makeTranslation(
          modelTransform.translateX,
          modelTransform.translateY,
          modelTransform.translateZ
        )
        .scale(
          new THREE.Vector3(
            modelTransform.scale,
            -modelTransform.scale,
            modelTransform.scale
          )
        )
        .multiply(rotationX)
        .multiply(rotationY)
        .multiply(rotationZ);

      camera.projectionMatrix = m.multiply(l);
      renderer.resetState();
      renderer.render(scene, camera);
      if (mapInstance) mapInstance.triggerRepaint();
    },
  };
}
