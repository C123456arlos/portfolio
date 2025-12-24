// import { StrictMode } from 'react'
// import { createRoot } from 'react-dom/client'
// import './index.css'
// import App from './App.jsx'

// createRoot(document.getElementById('root')).render(
//   <StrictMode>
//     <App />
//   </StrictMode>,
// )

import './styles.scss'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import * as THREE from 'three'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
const canvas = document.querySelector("#experience-canvas")
const sizes = {
  width: window.innerWidth,
  height: window.innerHeight
}
const textureLoader = new THREE.TextureLoader()
const dracoLoader = new DRACOLoader()
dracoLoader.setDecoderPath("/draco/")
const loader = new GLTFLoader()
loader.setDRACOLoader(dracoLoader)
const environmentMap = new THREE.CubeTextureLoader()
  .setPath('textures/skybox/')
  .load([
    'px.webp',
    'nx.webp',
    'py.webp',
    'ny.webp',
    'pz.webp',
    'nz.webp',
  ])

const textureMap = {
  First: {
    day: "/textures/room/day/first_texture_set_day.webp",
    night: "/textures/room/night/first_texture_set_night.webp"
  },
  Second: {
    day: "/textures/room/day/second_texture_set_day.webp",
    night: "/textures/room/night/second_texture_set_night.webp"
  },
  Third: {
    day: "/textures/room/day/third_texture_set_day.webp",
    night: "/textures/room/night/third_texture_set_night.webp"
  },
  Fourth: {
    day: "/textures/room/day/fourth_texture_set_day.webp",
    night: "/textures/room/night/fourth_texture_set_night.webp"
  }
}
const loadedTextures = {
  day: {},
  night: {}
}
Object.entries(textureMap).forEach(([key, paths]) => {
  const dayTexture = textureLoader.load(paths.day)
  dayTexture.flipY = false
  dayTexture.colorSpace = THREE.SRGBColorSpace
  loadedTextures.day[key] = dayTexture
  const nightTexture = textureLoader.load(paths.night)
  nightTexture.flipY = false
  nightTexture.colorSpace = THREE.SRGBColorSpace
  loadedTextures.night[key] = nightTexture
})




const glassMaterial = new THREE.MeshPhysicalMaterial({
  transmission: 1,
  opacity: 1,
  metalness: 0,
  envMap: environmentMap,
  roughness: 0,
  ior: 1.5,
  thickness: 0.01,
  specularIntensity: 1,
  envMapIntensity: 1,
  depthWrite: false
})
const whiteMaterial = new THREE.MeshBasicMaterial({
  color: 0xffffff
})

const videoElement = document.createElement("video")
videoElement.src = "/textures/video/Screen.mp4"
videoElement.loop = true
videoElement.muted = true
videoElement.playsInline = true
videoElement.autoplay = true
videoElement.play()
const videoTexture = new THREE.VideoTexture(videoElement)
videoTexture.colorSpace = THREE.SRGBColorSpace
videoTexture.flipY = false
loader.load("/models/Room_Portfolio.glb", (glb) => {
  glb.scene.traverse(child => {
    if (child.isMesh) {

      if (child.name.includes("Water")) {
        child.material = new THREE.MeshBasicMaterial({
          color: 0x558bc8,
          transparent: true,
          opacity: 0.4,
          depthWrite: false

        });
      }
      else if (child.name.includes('Glass')) {
        child.material = glassMaterial
      } else if (child.name.includes('Bubble')) {
        child.material = whiteMaterial
      } else if (child.name.includes('Screen')) {
        child.material = new THREE.MeshBasicMaterial({
          map: videoTexture
        })
      } else {
        Object.keys(textureMap).forEach(key => {
          if (child.name.includes(key)) {
            const material = new THREE.MeshBasicMaterial({
              map: loadedTextures.day[key]
            })
            child.material = material
            if (child.material.map) {
              child.material.map.minFilter = THREE.LinearFilter
            }
          }
        })

      }
    }
  })
  scene.add(glb.scene)
})









const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(35, sizes.width / sizes.height, 0.1, 1000)
// camera.position.z = 5
camera.position.set(18, 8, 16)
const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true })
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
// renderer.setAnimationLoop(animate)
// document.body.appendChild(renderer.domElement)
const geometry = new THREE.BoxGeometry(1, 1, 1)
const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 })
// const cube = new THREE.Mesh(geometry, material)
// scene.add(cube)


const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true
controls.dampingFactor = 0.05
controls.update()
// camera.position.set(0, 20, 100)
window.addEventListener("resize", () => {
  sizes.width = window.innerWidth
  sizes.height = window.innerHeight
  camera.aspect = sizes.width / sizes.height
  camera.updateProjectionMatrix()
  renderer.setSize(sizes.width, sizes.height)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})
const render = () => {
  controls.update()
  controls.target.set(0, 2, -.5)
  // cube.rotation.x += 0.01
  // cube.rotation.y += 0.01
  renderer.render(scene, camera)
  window.requestAnimationFrame(render)
}
render()


