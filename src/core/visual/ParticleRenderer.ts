/**
 * Particle Renderer
 * Connects ParticleSystem to Three.js for GPU rendering
 */

import * as THREE from 'three'
import { ParticleSystem } from './ParticleSystem'

export class ParticleRenderer {
  private particleSystem: ParticleSystem
  private points: THREE.Points | null = null
  private geometry: THREE.BufferGeometry | null = null
  private material: THREE.ShaderMaterial | null = null
  private texture: THREE.Texture | null = null

  constructor(particleSystem: ParticleSystem) {
    this.particleSystem = particleSystem
    this.initializePoints()
  }

  /**
   * Initialize Three.js Points object for rendering
   */
  private initializePoints(): void {
    // Create geometry
    this.geometry = new THREE.BufferGeometry()
    
    // Create material
    this.texture = this.createParticleTexture()
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        pointTexture: { value: this.texture }
      },
      vertexShader: `
        attribute float size;
        attribute float opacity;
        varying vec3 vColor;
        varying float vOpacity;

        void main() {
          vColor = color;
          vOpacity = opacity;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = size * (200.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform sampler2D pointTexture;
        varying vec3 vColor;
        varying float vOpacity;

        void main() {
          vec4 tex = texture2D(pointTexture, gl_PointCoord);
          gl_FragColor = vec4(vColor, vOpacity) * tex;
        }
      `,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true
    })
    
    // Create points
    this.points = new THREE.Points(this.geometry, this.material)
  }

  /**
   * Update particle rendering
   * Call this every frame
   */
  update(): void {
    if (!this.geometry || !this.points) {
      return
    }

    // Get data from particle system
    const { positions, colors, opacities, sizes, count } = this.particleSystem.getBufferGeometryData()

    if (count === 0) {
      // No particles, hide points
      this.points.visible = false
      return
    }

    this.points.visible = true

    // Update position attribute
    this.geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(positions, 3)
    )

    // Update color attribute
    this.geometry.setAttribute(
      'color',
      new THREE.BufferAttribute(colors, 3)
    )

    // Update opacity (custom attribute)
    this.geometry.setAttribute(
      'opacity',
      new THREE.BufferAttribute(opacities, 1)
    )

    // Update size attribute
    this.geometry.setAttribute(
      'size',
      new THREE.BufferAttribute(sizes, 1)
    )

    // Tell Three.js to update
    this.geometry.attributes.position.needsUpdate = true
    this.geometry.attributes.color.needsUpdate = true
    
    if (this.geometry.attributes.opacity) {
      this.geometry.attributes.opacity.needsUpdate = true
    }

    if (this.geometry.attributes.size) {
      this.geometry.attributes.size.needsUpdate = true
    }

    // Update bounds
    this.geometry.computeBoundingSphere()
  }

  /**
   * Get Three.js Points object for adding to scene
   */
  getPoints(): THREE.Points | null {
    return this.points
  }

  /**
   * Create a soft circular particle texture (smoky sprite)
   */
  private createParticleTexture(): THREE.Texture {
    const size = 64
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const context = canvas.getContext('2d')

    if (!context) {
      return new THREE.Texture()
    }

    const gradient = context.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    )

    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)')
    gradient.addColorStop(0.35, 'rgba(255, 255, 255, 0.6)')
    gradient.addColorStop(0.7, 'rgba(255, 255, 255, 0.2)')
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)')

    context.fillStyle = gradient
    context.fillRect(0, 0, size, size)

    const texture = new THREE.CanvasTexture(canvas)
    texture.minFilter = THREE.LinearFilter
    texture.magFilter = THREE.LinearFilter
    texture.wrapS = THREE.ClampToEdgeWrapping
    texture.wrapT = THREE.ClampToEdgeWrapping
    texture.needsUpdate = true

    return texture
  }

  /**
   * Set particle size
   */
  setSize(size: number): void {
    return
  }

  /**
   * Set particle opacity
   */
  setOpacity(opacity: number): void {
    return
  }

  /**
   * Dispose of resources
   */
  dispose(): void {
    if (this.geometry) {
      this.geometry.dispose()
    }
    if (this.material) {
      this.material.dispose()
    }
    if (this.texture) {
      this.texture.dispose()
    }
    this.points = null
  }
}
