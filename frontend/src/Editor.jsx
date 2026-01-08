import React, { useEffect, useRef, useState } from 'react'

const API_BASE = 'http://127.0.0.1:8000/ai' // FastAPI backend base

export default function Editor({ user, onLogout }) {
  const canvasRef = useRef(null)
  const [imageSrc, setImageSrc] = useState(null)
  const [currentImage, setCurrentImage] = useState(null)
  const [filter, setFilter] = useState('none')
  const [brightness, setBrightness] = useState(1)
  const [contrast, setContrast] = useState(1)
  const [texts, setTexts] = useState([])

  // Initial placeholder
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    canvas.width = 800
    canvas.height = 480
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = '#666'
    ctx.font = '20px Inter, Arial'
    ctx.fillText('Upload an image to start editing', 20, 40)
  }, [])

  // Re-draw canvas each time dependencies change
  useEffect(() => {
    if (!currentImage) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.filter = `${filter} brightness(${brightness}) contrast(${contrast})`
    ctx.drawImage(currentImage, 0, 0, canvas.width, canvas.height)
    ctx.filter = 'none'
    texts.forEach((t) => {
      ctx.font = `${t.size || 28}px ${t.font || 'Inter, Arial'}`
      ctx.lineWidth = 2
      ctx.strokeStyle = 'rgba(0,0,0,0.6)'
      ctx.fillStyle = t.color || '#ffffff'
      ctx.strokeText(t.text, t.x, t.y)
      ctx.fillText(t.text, t.x, t.y)
    })
  }, [currentImage, filter, brightness, contrast, texts])

  function handleFile(e) {
    const file = e.target.files[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const canvas = canvasRef.current
      const maxW = 900
      const scale = img.width > maxW ? maxW / img.width : 1
      canvas.width = img.width * scale
      canvas.height = img.height * scale
      setCurrentImage(img)
      setImageSrc(url)
    }
    img.src = url
  }

  function handleApplyFilter() {
    // Effect is handled by useEffect, this just forces redraw
    if (!currentImage) {
      alert('Upload an image first')
    }
  }

  function addText(text) {
    if (!text.trim()) return
    const canvas = canvasRef.current
    const newText = {
      text,
      x: canvas.width / 2 - 60,
      y: canvas.height / 2,
      size: 28,
      font: 'Inter, Arial',
      color: '#ffffff'
    }
    setTexts((prev) => [...prev, newText])
  }

  function exportImage() {
    const canvas = canvasRef.current
    const link = document.createElement('a')
    link.download = 'pixelmind_edited.png'
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  function exportPDF() {
    if (window.jspdf && window.jspdf.jsPDF) {
      const { jsPDF } = window.jspdf
      const canvas = canvasRef.current
      const dataURL = canvas.toDataURL('image/jpeg', 0.95)
      const doc = new jsPDF({
        unit: 'px',
        format: [canvas.width, canvas.height]
      })
      doc.addImage(dataURL, 'JPEG', 0, 0, canvas.width, canvas.height)
      doc.save('pixelmind_edited.pdf')
    } else {
      alert('jsPDF not loaded')
    }
  }

  // Helper: canvas -> Blob
  function canvasToBlob() {
    const canvas = canvasRef.current
    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), 'image/png')
    })
  }

  async function handleAIEnhance() {
    try {
      const blob = await canvasToBlob()
      const fd = new FormData()
      fd.append('file', blob, 'upload.png')
      const res = await fetch(`${API_BASE}/enhance-image`, {
        method: 'POST',
        body: fd
      })
      if (!res.ok) throw new Error('Enhance failed')

      const outBlob = await res.blob()
      const url = URL.createObjectURL(outBlob)
      const img = new Image()
      img.onload = () => {
        const canvas = canvasRef.current
        const maxW = 900
        const scale = img.width > maxW ? maxW / img.width : 1
        canvas.width = img.width * scale
        canvas.height = img.height * scale
        setCurrentImage(img)
        setImageSrc(url)
      }
      img.src = url
    } catch (err) {
      alert(err.message)
    }
  }

  async function handleCrop() {
    if (!currentImage) {
      alert('Upload image first')
      return
    }
    // Simple center crop of half size
    const canvas = canvasRef.current
    const w = Math.floor(canvas.width / 2)
    const h = Math.floor(canvas.height / 2)
    const x = Math.floor(canvas.width / 4)
    const y = Math.floor(canvas.height / 4)

    try {
      const blob = await canvasToBlob()
      const fd = new FormData()
      fd.append('file', blob, 'upload.png')

      const params = new URLSearchParams({ x, y, w, h })
      const res = await fetch(`${API_BASE}/crop?${params.toString()}`, {
        method: 'POST',
        body: fd
      })
      if (!res.ok) throw new Error('Crop failed')

      const outBlob = await res.blob()
      const url = URL.createObjectURL(outBlob)
      const img = new Image()
      img.onload = () => {
        canvas.width = img.width
        canvas.height = img.height
        setCurrentImage(img)
        setImageSrc(url)
      }
      img.src = url
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <>
      {/* Global PixelMind logo top-left */}
      <div className="top-left">
        <div className="logo">
          <div className="mark"></div>
          <div>PixelMind</div>
        </div>
      </div>

      {/* Top bar */}
      <div className="brand-bar">
        <div style={{ paddingLeft: 88 }}>
          Logged in as <strong>{user}</strong>
        </div>
        <div className="brand-actions">
          <button className="btn" onClick={onLogout}>
            Logout
          </button>
        </div>
      </div>

      {/* Main layout */}
      <main className="editor-page">
        <aside className="toolbar card">
          <h3>Tools</h3>

          <input type="file" accept="image/*" onChange={handleFile} />

          <button className="btn" onClick={handleAIEnhance}>
            AI Enhance
          </button>

          <button className="btn" onClick={handleCrop}>
            Crop (center half)
          </button>

          <button className="btn" onClick={exportImage}>
            Export Image (PNG)
          </button>

          <button className="btn" onClick={exportPDF}>
            Export as PDF
          </button>

          <hr />

          <div>
            <label>Filters</label>
            <select
              className="input"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="none">None</option>
              <option value="grayscale(1)">Grayscale</option>
              <option value="sepia(1)">Sepia</option>
              <option value="blur(3px)">Blur</option>
            </select>
            <button className="btn" onClick={handleApplyFilter}>
              Apply
            </button>
          </div>

          <div className="adjustments">
            <label>Brightness</label>
            <input
              type="range"
              min="0.2"
              max="2"
              step="0.05"
              value={brightness}
              onChange={(e) => setBrightness(e.target.value)}
            />

            <label>Contrast</label>
            <input
              type="range"
              min="0.2"
              max="2"
              step="0.05"
              value={contrast}
              onChange={(e) => setContrast(e.target.value)}
            />
          </div>

          <hr />

          <div className="text-control">
            <label>Add Text</label>
            <input
              id="textInput"
              className="input"
              placeholder="Type and press Enter"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  addText(e.target.value)
                  e.target.value = ''
                }
              }}
            />
          </div>
        </aside>

        <section className="canvas-area">
          <div className="canvas-wrap">
            <canvas ref={canvasRef} id="editorCanvas" />
          </div>
        </section>
      </main>
    </>
  )
}
