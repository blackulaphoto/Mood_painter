/**
 * Canvas Component
 * Main Three.js canvas for particle visualization
 */

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useApp } from '../../context/AppContext'
import { ParticleRenderer } from '../../core/visual/ParticleRenderer'
import { createScene, createCamera, createRenderer, createOrb, createLights, handleResize } from '../../core/visual/orbSetup'
import './Canvas.css'

export function Canvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { particleSystem } = useApp()
  
  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const particleRendererRef = useRef<ParticleRenderer | null>(null)
  const orbRef = useRef<THREE.Mesh | null>(null)
  const lightsRef = useRef<THREE.Light[]>([])
  const animationFrameRef = useRef<number | null>(null)

  useEffect(() => {
    if (!canvasRef.current || !particleSystem) {
      return
    }

    const canvas = canvasRef.current
    const width = canvas.clientWidth
    const height = canvas.clientHeight

    // Create scene
    const scene = createScene()
    sceneRef.current = scene

    // Create camera
    const camera = createCamera(width, height)
    cameraRef.current = camera

    // Create renderer
    const renderer = createRenderer(canvas, width, height)
    rendererRef.current = renderer

    // Create orb (ethereal glowing bubble)
    const orb = createOrb()
    orbRef.current = orb
    scene.add(orb)

    // Create lights
    const lights = createLights()
    lightsRef.current = lights
    lights.forEach(light => scene.add(light))

    // Create particle renderer
    const particleRenderer = new ParticleRenderer(particleSystem)
    particleRendererRef.current = particleRenderer
    const points = particleRenderer.getPoints()
    if (points) {
      scene.add(points)
    }

    // Animation loop
    let lastTime = Date.now()
    
    const animate = () => {
      const now = Date.now()
      const deltaTime = (now - lastTime) / 1000
      lastTime = now

      // Update particles
      particleSystem.update(deltaTime)
      particleRenderer.update()

      // Rotate orb with a gentle, visible spin
      if (orb) {
        const tilt = 0.38
        const spinY = 0.9 * 0.7
        orb.rotation.x = tilt
        orb.rotation.y += spinY * deltaTime
      }

      // Orbit a specular light to reveal reflections on the orb
      const specular = lightsRef.current.find(light => light.name === 'orb-specular')
      if (specular) {
        const t = now * 0.0004
        specular.position.set(
          Math.cos(t) * 6,
          2.5 + Math.sin(t * 0.7) * 1.5,
          Math.sin(t) * 6
        )
      }

      // Render
      renderer.render(scene, camera)

      animationFrameRef.current = requestAnimationFrame(animate)
    }

    animate()

    // Handle resize
    const handleWindowResize = () => {
      const newWidth = canvas.clientWidth
      const newHeight = canvas.clientHeight
      handleResize(camera, renderer, newWidth, newHeight)
    }

    window.addEventListener('resize', handleWindowResize)

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleWindowResize)
      
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }

      particleRenderer.dispose()
      renderer.dispose()
      
      // Dispose geometries and materials
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose()
          if (object.material instanceof THREE.Material) {
            object.material.dispose()
          }
        }
      })
    }
  }, [particleSystem])

  return (
    <div className="canvas-container">
      <canvas ref={canvasRef} className="three-canvas" />
    </div>
  )
}
