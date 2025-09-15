'use client'

import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'

export default function AnimatedBackground() {
  const [parallax, setParallax] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const handler = (e) => {
      const { innerWidth, innerHeight } = window
      const dx = (e.clientX - innerWidth / 2) / innerWidth
      const dy = (e.clientY - innerHeight / 2) / innerHeight
      setParallax({ x: dx * 20, y: dy * 20 })
    }
    window.addEventListener('mousemove', handler)
    return () => window.removeEventListener('mousemove', handler)
  }, [])

  const backgroundCards = useMemo(() => {
    return Array.from({ length: 24 }).map((_, index) => {
      const startX = 5 + Math.random() * 90
      const startY = 5 + Math.random() * 80
      const delay = Math.random() * 4
      const duration = 6 + Math.random() * 7
      const rotate = (Math.random() - 0.5) * 10
      const depth = 200 + Math.random() * 400
      const scale = 0.8 + Math.random() * 1.0
      const hue = Math.floor(200 + Math.random() * 120)
      return { id: `bg-card-${index}`, startX, startY, delay, duration, rotate, depth, scale, hue }
    })
  }, [])

  return (
    <div className="pointer-events-none fixed inset-0 -z-10">
      <div className="absolute inset-0 bg-gradient-to-b from-blue-50 via-purple-50 to-amber-50" />
      <div className="absolute inset-0" style={{ perspective: 1000, transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)` }}>
        {backgroundCards.map((card) => (
          <motion.div
            key={card.id}
            className="absolute will-change-transform"
            style={{
              left: `${card.startX}%`,
              top: `${card.startY}%`,
              transformStyle: 'preserve-3d'
            }}
            initial={{ y: -30, rotateY: card.rotate, rotateX: -5 }}
            animate={{ y: [ -30, 30, -30 ], rotateY: [ card.rotate, -card.rotate, card.rotate ] }}
            transition={{ repeat: Infinity, duration: card.duration, delay: card.delay, ease: 'easeInOut' }}
          >
            <div
              className="rounded-xl shadow-2xl border border-white/60 backdrop-blur-md"
              style={{
                width: 220,
                height: 140,
                transform: `translateZ(${card.depth}px) scale(${card.scale}) rotate(2deg)`,
                background: `linear-gradient(135deg, hsla(${card.hue}, 90%, 92%, 0.9), hsla(${(card.hue + 40) % 360}, 95%, 88%, 0.9))`,
                boxShadow: '0 16px 40px rgba(31, 41, 55, 0.18)'
              }}
            >
              <div className="h-full w-full p-4 flex flex-col justify-between">
                <div className="h-3 w-20 rounded bg-white/70" />
                <div className="space-y-2">
                  <div className="h-2 w-2/3 rounded bg-white/60" />
                  <div className="h-2 w-1/2 rounded bg-white/50" />
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}


