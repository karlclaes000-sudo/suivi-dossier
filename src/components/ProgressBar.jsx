import React, { useState, useEffect } from 'react'
import './ProgressBar.css'

function ProgressBar({ progression, animated = true }) {
  const [width, setWidth] = useState(0)

  useEffect(() => {
    if (animated) {
      let start = 0
      const duration = 800
      const step = (timestamp) => {
        if (!start) start = timestamp
        const elapsed = timestamp - start
        const progress = Math.min(elapsed / duration, 1)
        setWidth(progression * progress)
        if (progress < 1) {
          requestAnimationFrame(step)
        }
      }
      requestAnimationFrame(step)
    } else {
      setWidth(progression)
    }
  }, [progression, animated])

  return (
    <div className="progress-container">
      <div 
        className="progress-fill"
        style={{ width: `${width}%` }}
      >
        <span className="progress-text">{Math.round(width)}%</span>
      </div>
    </div>
  )
}

export default ProgressBar