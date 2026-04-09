'use client'

import { useEffect, useRef } from 'react'

export function StarsBackground() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const starCount = 150
    container.innerHTML = ''

    for (let i = 0; i < starCount; i++) {
      const star = document.createElement('div')
      const size = Math.random() * 2.5 + 0.5
      const duration = Math.random() * 4 + 2
      const delay = Math.random() * 4

      star.className = 'star'
      star.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        --duration: ${duration}s;
        --delay: ${delay}s;
        opacity: ${Math.random() * 0.7 + 0.3};
      `
      container.appendChild(star)
    }
  }, [])

  return (
    <>
      <div ref={containerRef} className="stars-container" />
      {/* 보라빛 은하 배경 */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background: 'radial-gradient(ellipse at 30% 20%, rgba(124, 58, 237, 0.15) 0%, transparent 60%), radial-gradient(ellipse at 70% 80%, rgba(26, 5, 51, 0.4) 0%, transparent 60%)',
        }}
      />
    </>
  )
}
