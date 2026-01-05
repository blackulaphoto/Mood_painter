/**
 * Orb Setup
 * Three.js scene, camera, orb mesh utilities
 */

import * as THREE from 'three'

export interface OrbConfig {
  radius?: number
  segments?: number
  color?: number
  opacity?: number
}

const DEFAULT_ORB_CONFIG: Required<OrbConfig> = {
  radius: 2.5,
  segments: 64,
  color: 0x6699ff,
  opacity: 0.42
}

/**
 * Create Three.js scene with dark atmospheric background
 */
export function createScene(): THREE.Scene {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x0a0a0f) // Dark background
  scene.fog = new THREE.Fog(0x0a0a0f, 15, 50)
  return scene
}

/**
 * Create perspective camera
 */
export function createCamera(width: number, height: number): THREE.PerspectiveCamera {
  const camera = new THREE.PerspectiveCamera(
    60, // FOV - slightly tighter for more intimate view
    width / height, // Aspect ratio
    0.1, // Near
    1000 // Far
  )
  camera.position.z = 10
  return camera
}

/**
 * Create WebGL renderer
 */
export function createRenderer(canvas: HTMLCanvasElement, width: number, height: number): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false
  })
  renderer.setSize(width, height)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  return renderer
}

/**
 * Create central glowing bubble/orb
 */
export function createOrb(config: OrbConfig = {}): THREE.Mesh {
  const finalConfig = { ...DEFAULT_ORB_CONFIG, ...config }

  const geometry = new THREE.SphereGeometry(
    finalConfig.radius,
    finalConfig.segments,
    finalConfig.segments
  )

  const texture = createOrbTexture()

  // Glowing, ethereal material
  const material = new THREE.MeshPhysicalMaterial({
    color: finalConfig.color,
    emissive: new THREE.Color(0x4c7dff),
    emissiveIntensity: 1.6,
    map: texture,
    emissiveMap: texture,
    transparent: true,
    opacity: finalConfig.opacity,
    metalness: 0.6,
    roughness: 0.05,
    transmission: 0.95,
    thickness: 1.2,
    envMapIntensity: 2.5,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    ior: 1.4,
    reflectivity: 1.0
  })

  const orb = new THREE.Mesh(geometry, material)
  return orb
}

function createOrbTexture(): THREE.Texture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')

  if (!context) {
    return new THREE.Texture()
  }

  const gradient = context.createRadialGradient(
    size * 0.4,
    size * 0.35,
    size * 0.1,
    size * 0.5,
    size * 0.5,
    size * 0.7
  )

  gradient.addColorStop(0, 'rgba(255, 255, 255, 0.55)')
  gradient.addColorStop(0.4, 'rgba(120, 160, 255, 0.25)')
  gradient.addColorStop(1, 'rgba(20, 30, 60, 0.08)')

  context.fillStyle = gradient
  context.fillRect(0, 0, size, size)

  context.strokeStyle = 'rgba(120, 160, 255, 0.08)'
  context.lineWidth = 1
  for (let i = 0; i < 20; i++) {
    const y = (i / 20) * size
    context.beginPath()
    context.moveTo(0, y)
    context.lineTo(size, y + (Math.random() - 0.5) * 10)
    context.stroke()
  }

  for (let i = 0; i < 2000; i++) {
    const x = Math.random() * size
    const y = Math.random() * size
    const alpha = Math.random() * 0.08
    context.fillStyle = `rgba(255, 255, 255, ${alpha})`
    context.fillRect(x, y, 1, 1)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(2, 1.2)
  texture.needsUpdate = true

  return texture
}

/**
 * Create atmospheric lighting
 */
export function createLights(): THREE.Light[] {
  // Soft ambient light
  const ambient = new THREE.AmbientLight(0x4466aa, 2.4)
  ambient.name = 'orb-ambient'

  // Subtle directional light
  const directional = new THREE.DirectionalLight(0x8899ff, 4.2)
  directional.position.set(5, 5, 5)
  directional.name = 'orb-directional'

  // Colored rim lights for atmosphere
  const rimLight1 = new THREE.PointLight(0x6688ff, 8, 24)
  rimLight1.position.set(-5, 0, 0)
  rimLight1.name = 'orb-rim-1'

  const rimLight2 = new THREE.PointLight(0xff6688, 6, 24)
  rimLight2.position.set(5, 3, -3)
  rimLight2.name = 'orb-rim-2'

  const specular = new THREE.PointLight(0xffffff, 9, 36)
  specular.position.set(0, 3, 6)
  specular.name = 'orb-specular'

  return [ambient, directional, rimLight1, rimLight2, specular]
}

/**
 * Resize camera and renderer
 */
export function handleResize(
  camera: THREE.PerspectiveCamera,
  renderer: THREE.WebGLRenderer,
  width: number,
  height: number
): void {
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
}
