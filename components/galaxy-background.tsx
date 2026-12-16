"use client"

import { useEffect, useRef } from "react"

interface Star {
  x: number
  y: number
  size: number
  opacity: number
  color: string
  phase: number
  twinkleSpeed: number
  driftX: number
  driftY: number
}

interface Meteor {
  x: number
  y: number
  vx: number
  vy: number
  age: number
  duration: number
  length: number
}

const starColors = ["#f5f8ff", "#dceaff", "#b9d8ff", "#ffe4c2", "#fff4df"]

export default function GalaxyBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext("2d")
    if (!canvas || !context) return

    let width = window.innerWidth
    let height = window.innerHeight
    let pixelRatio = Math.max(1, Math.min(window.devicePixelRatio || 1, 2))
    let frameId = 0
    let resizeTimer: ReturnType<typeof setTimeout>
    let lastFrameAt = performance.now()
    let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let nextMeteorAt = performance.now() + 2000 + Math.random() * 2500
    const stars: Star[] = []
    const meteors: Meteor[] = []
    const galaxyAngle = -0.42
    const axisX = Math.cos(galaxyAngle)
    const axisY = Math.sin(galaxyAngle)
    const normalX = -axisY
    const normalY = axisX

    const randomNormal = () => {
      const first = Math.max(Math.random(), Number.EPSILON)
      return Math.sqrt(-2 * Math.log(first)) * Math.cos(2 * Math.PI * Math.random())
    }

    const createStar = (): Star => {
      const bandWidth = Math.min(width, height) * 0.17
      const centerX = width * 0.5
      const centerY = height * 0.5
      const maxAlong = (Math.abs(axisX) * width + Math.abs(axisY) * height) * 0.5
      let x = Math.random() * width
      let y = Math.random() * height

      for (let attempt = 0; attempt < 8; attempt++) {
        if (Math.random() > 0.72) break

        const along = (Math.random() * 2 - 1) * maxAlong
        let across = randomNormal() * bandWidth * 0.42
        if (Math.abs(across) < bandWidth * 0.09) {
          across += (across < 0 ? -1 : 1) * bandWidth * 0.2
        }

        const bandX = centerX + axisX * along + normalX * across
        const bandY = centerY + axisY * along + normalY * across
        if (bandX >= 0 && bandX <= width && bandY >= 0 && bandY <= height) {
          x = bandX
          y = bandY
          break
        }
      }

      const colorIndex =
        Math.random() < 0.62
          ? 0
          : Math.floor(Math.random() * (starColors.length - 1)) + 1

      return {
        x,
        y,
        size: Math.pow(Math.random(), 3) * 1.8 + 0.35,
        opacity: Math.random() * 0.58 + 0.24,
        color: starColors[colorIndex],
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: Math.random() * 0.7 + 0.2,
        driftX: -(1.5 + Math.random() * 3.5),
        driftY: (Math.random() - 0.5) * 1.5,
      }
    }

    const resizeCanvas = () => {
      width = window.innerWidth
      height = window.innerHeight
      pixelRatio = Math.max(1, Math.min(window.devicePixelRatio || 1, 2))
      canvas.width = Math.round(width * pixelRatio)
      canvas.height = Math.round(height * pixelRatio)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)

      stars.length = 0
      const starCount = Math.min(1500, Math.max(320, Math.round((width * height) / 1450)))
      for (let index = 0; index < starCount; index++) {
        stars.push(createStar())
      }
    }

    const drawNebula = () => {
      const centerX = width * 0.5
      const centerY = height * 0.5
      const bandWidth = Math.min(width, height) * 0.22
      const bandLength = Math.hypot(width, height) * 1.2

      context.save()
      context.globalCompositeOperation = "screen"
      context.translate(centerX, centerY)
      context.rotate(galaxyAngle)

      const band = context.createLinearGradient(0, -bandWidth, 0, bandWidth)
      band.addColorStop(0, "rgba(54, 75, 135, 0)")
      band.addColorStop(0.28, "rgba(63, 83, 145, 0.055)")
      band.addColorStop(0.5, "rgba(76, 91, 157, 0.18)")
      band.addColorStop(0.72, "rgba(55, 74, 132, 0.055)")
      band.addColorStop(1, "rgba(48, 65, 118, 0)")
      context.fillStyle = band
      context.fillRect(-bandLength / 2, -bandWidth, bandLength, bandWidth * 2)

      const clouds = [
        { position: -0.28, offset: -0.12, color: "rgba(72, 104, 190, 0.3)" },
        { position: 0.04, offset: 0.08, color: "rgba(93, 79, 160, 0.27)" },
        { position: 0.34, offset: -0.04, color: "rgba(70, 121, 164, 0.25)" },
        { position: 0.58, offset: 0.13, color: "rgba(169, 112, 76, 0.12)" },
      ]

      for (const cloud of clouds) {
        const cloudX = cloud.position * bandLength
        const cloudY = cloud.offset * bandWidth
        const radius = bandWidth * 0.95
        const glow = context.createRadialGradient(cloudX, cloudY, 0, cloudX, cloudY, radius)
        glow.addColorStop(0, cloud.color)
        glow.addColorStop(0.48, cloud.color.replace(/[\d.]+\)$/, "0.035)"))
        glow.addColorStop(1, "rgba(0, 0, 0, 0)")
        context.fillStyle = glow
        context.fillRect(cloudX - radius, cloudY - radius, radius * 2, radius * 2)
      }

      context.restore()

      context.save()
      context.globalCompositeOperation = "source-over"
      context.translate(centerX, centerY)
      context.rotate(galaxyAngle)
      context.strokeStyle = "rgba(2, 6, 16, 0.2)"
      context.lineWidth = bandWidth * 0.08
      context.lineCap = "round"
      context.beginPath()
      context.moveTo(-bandLength * 0.55, -bandWidth * 0.03)
      context.bezierCurveTo(
        -bandLength * 0.18,
        bandWidth * 0.14,
        bandLength * 0.16,
        -bandWidth * 0.13,
        bandLength * 0.55,
        bandWidth * 0.02
      )
      context.stroke()
      context.restore()
    }

    const drawStar = (star: Star, time: number, deltaSeconds: number) => {
      if (!reducedMotion) {
        star.x += star.driftX * deltaSeconds
        star.y += star.driftY * deltaSeconds
        if (star.x < -2) star.x = width + 2
        if (star.x > width + 2) star.x = -2
        if (star.y < -2) star.y = height + 2
        if (star.y > height + 2) star.y = -2
      }

      const twinkle = reducedMotion
        ? 1
        : 0.84 + Math.sin(time * star.twinkleSpeed + star.phase) * 0.16
      const opacity = star.opacity * twinkle

      if (star.size > 1.55) {
        const glowRadius = star.size * 5
        const glow = context.createRadialGradient(star.x, star.y, 0, star.x, star.y, glowRadius)
        glow.addColorStop(0, "rgba(221, 235, 255, 0.2)")
        glow.addColorStop(1, "rgba(221, 235, 255, 0)")
        context.globalAlpha = opacity
        context.fillStyle = glow
        context.beginPath()
        context.arc(star.x, star.y, glowRadius, 0, Math.PI * 2)
        context.fill()
      }

      context.globalAlpha = opacity
      context.fillStyle = star.color
      context.beginPath()
      context.arc(star.x, star.y, star.size, 0, Math.PI * 2)
      context.fill()
    }

    const drawMeteor = (meteor: Meteor) => {
      const progress = meteor.age / meteor.duration
      const opacity = Math.sin(progress * Math.PI)
      const speed = Math.hypot(meteor.vx, meteor.vy)
      const tailX = meteor.x - (meteor.vx / speed) * meteor.length
      const tailY = meteor.y - (meteor.vy / speed) * meteor.length
      const trail = context.createLinearGradient(tailX, tailY, meteor.x, meteor.y)
      trail.addColorStop(0, "rgba(151, 199, 255, 0)")
      trail.addColorStop(0.75, `rgba(186, 218, 255, ${opacity * 0.35})`)
      trail.addColorStop(1, `rgba(255, 255, 255, ${opacity})`)

      context.strokeStyle = trail
      context.lineWidth = 1.4
      context.lineCap = "round"
      context.beginPath()
      context.moveTo(tailX, tailY)
      context.lineTo(meteor.x, meteor.y)
      context.stroke()

      context.fillStyle = `rgba(255, 255, 255, ${opacity})`
      context.beginPath()
      context.arc(meteor.x, meteor.y, 1.5, 0, Math.PI * 2)
      context.fill()
    }

    const drawFrame = (timestamp: number, deltaSeconds: number) => {
      const time = timestamp / 1000
      context.clearRect(0, 0, width, height)
      drawNebula()

      for (const star of stars) {
        drawStar(star, time, deltaSeconds)
      }

      context.globalAlpha = 1
      if (reducedMotion) return

      if (timestamp >= nextMeteorAt) {
        const speed = 440 + Math.random() * 320
        const angle = 0.42 + Math.random() * 0.35
        meteors.push({
          x: Math.random() * width * 0.8,
          y: Math.random() * height * 0.45,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          age: 0,
          duration: 0.8 + Math.random() * 0.5,
          length: 90 + Math.random() * 100,
        })
        nextMeteorAt = timestamp + 5000 + Math.random() * 5000
      }

      for (let index = meteors.length - 1; index >= 0; index--) {
        const meteor = meteors[index]
        meteor.age += deltaSeconds
        meteor.x += meteor.vx * deltaSeconds
        meteor.y += meteor.vy * deltaSeconds

        if (meteor.age >= meteor.duration) {
          meteors.splice(index, 1)
        } else {
          drawMeteor(meteor)
        }
      }
    }

    const animate = (timestamp: number) => {
      const deltaSeconds = Math.min((timestamp - lastFrameAt) / 1000, 0.05)
      lastFrameAt = timestamp
      drawFrame(timestamp, deltaSeconds)
      if (!reducedMotion && !document.hidden) {
        frameId = window.requestAnimationFrame(animate)
      } else {
        frameId = 0
      }
    }

    const startAnimation = () => {
      if (frameId) window.cancelAnimationFrame(frameId)
      frameId = 0
      lastFrameAt = performance.now()
      if (!document.hidden) animate(performance.now())
    }

    const handleResize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(() => {
        resizeCanvas()
        startAnimation()
      }, 120)
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(frameId)
        frameId = 0
      } else {
        startAnimation()
      }
    }

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)")
    const handleMotionPreferenceChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches
      if (reducedMotion) meteors.length = 0
      startAnimation()
    }

    resizeCanvas()
    startAnimation()
    window.addEventListener("resize", handleResize)
    document.addEventListener("visibilitychange", handleVisibilityChange)
    motionPreference.addEventListener("change", handleMotionPreferenceChange)

    return () => {
      window.removeEventListener("resize", handleResize)
      document.removeEventListener("visibilitychange", handleVisibilityChange)
      motionPreference.removeEventListener("change", handleMotionPreferenceChange)
      clearTimeout(resizeTimer)
      window.cancelAnimationFrame(frameId)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 block h-full w-full pointer-events-none opacity-85"
    />
  )
}
