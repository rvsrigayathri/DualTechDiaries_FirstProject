import { useEffect, useRef, useState, useCallback } from 'react'

const CROP_VIEWPORT_SIZE = 240
const EXPORT_SIZE = 360

function clampOffset(offset, dispLen, boxLen) {
  const max = Math.max(0, (dispLen - boxLen) / 2)
  return Math.max(-max, Math.min(max, offset))
}

function getEffectiveDimensions(img, rotation) {
  if (!img) return { effW: CROP_VIEWPORT_SIZE, effH: CROP_VIEWPORT_SIZE }
  const isRotated = rotation % 180 !== 0
  return {
    effW: isRotated ? img.naturalHeight : img.naturalWidth,
    effH: isRotated ? img.naturalWidth : img.naturalHeight
  }
}

function drawTransformedImage(ctx, img, targetSize, { zoom, rotation, offsetX, offsetY, cropBoxSize }) {
  const scaleRatio = targetSize / cropBoxSize
  const { effW, effH } = getEffectiveDimensions(img, rotation)
  const baseScale = Math.max(cropBoxSize / effW, cropBoxSize / effH)
  const totalScale = baseScale * zoom * scaleRatio

  ctx.clearRect(0, 0, targetSize, targetSize)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, targetSize, targetSize)

  ctx.save()
  ctx.translate(targetSize / 2 + offsetX * scaleRatio, targetSize / 2 + offsetY * scaleRatio)
  ctx.rotate((rotation * Math.PI) / 180)
  ctx.scale(totalScale, totalScale)
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2)
  ctx.restore()
}

export default function PhotoCropModal({
  imageSrc,
  initialShape = 'circle',
  onCancel,
  onApply,
  onShapeChange
}) {
  const canvasRef = useRef(null)
  const imgRef = useRef(null)
  const dragRef = useRef({ active: false, startX: 0, startY: 0, originX: 0, originY: 0 })

  const [imgLoaded, setImgLoaded] = useState(false)
  const [imgError, setImgError] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [rotation, setRotation] = useState(0)
  const [offsetX, setOffsetX] = useState(0)
  const [offsetY, setOffsetY] = useState(0)
  const [shape, setShape] = useState(initialShape || 'circle')

  // Load source image
  useEffect(() => {
    if (!imageSrc) return
    setImgLoaded(false)
    setImgError(false)
    setZoom(1)
    setRotation(0)
    setOffsetX(0)
    setOffsetY(0)

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      imgRef.current = img
      setImgLoaded(true)
    }
    img.onerror = () => {
      setImgError(true)
    }
    img.src = imageSrc
  }, [imageSrc])

  // Compute clamped bounds whenever zoom or rotation changes
  const getBounds = useCallback((z = zoom, rot = rotation) => {
    const img = imgRef.current
    if (!img) return { maxX: 0, maxY: 0 }
    const { effW, effH } = getEffectiveDimensions(img, rot)
    const baseScale = Math.max(CROP_VIEWPORT_SIZE / effW, CROP_VIEWPORT_SIZE / effH)
    const dispW = effW * baseScale * z
    const dispH = effH * baseScale * z
    return {
      dispW,
      dispH,
      maxX: Math.max(0, (dispW - CROP_VIEWPORT_SIZE) / 2),
      maxY: Math.max(0, (dispH - CROP_VIEWPORT_SIZE) / 2)
    }
  }, [zoom, rotation])

  // Redraw preview canvas whenever transform changes
  useEffect(() => {
    if (!imgLoaded || !imgRef.current || !canvasRef.current) return
    const ctx = canvasRef.current.getContext('2d')
    drawTransformedImage(ctx, imgRef.current, CROP_VIEWPORT_SIZE, {
      zoom,
      rotation,
      offsetX,
      offsetY,
      cropBoxSize: CROP_VIEWPORT_SIZE
    })
  }, [imgLoaded, zoom, rotation, offsetX, offsetY])

  const handleZoomChange = (nextZoom) => {
    const clampedZoom = Math.max(1, Math.min(3, Number(nextZoom)))
    const { dispW, dispH } = getBounds(clampedZoom, rotation)
    setZoom(clampedZoom)
    setOffsetX(prev => clampOffset(prev, dispW || CROP_VIEWPORT_SIZE, CROP_VIEWPORT_SIZE))
    setOffsetY(prev => clampOffset(prev, dispH || CROP_VIEWPORT_SIZE, CROP_VIEWPORT_SIZE))
  }

  const handleRotate = (delta) => {
    const nextRot = (rotation + delta + 360) % 360
    const { dispW, dispH } = getBounds(zoom, nextRot)
    setRotation(nextRot)
    setOffsetX(prev => clampOffset(prev, dispW || CROP_VIEWPORT_SIZE, CROP_VIEWPORT_SIZE))
    setOffsetY(prev => clampOffset(prev, dispH || CROP_VIEWPORT_SIZE, CROP_VIEWPORT_SIZE))
  }

  const handleQuickAlign = (preset) => {
    const { maxX, maxY } = getBounds(zoom, rotation)
    if (preset === 'top') {
      setOffsetX(0)
      setOffsetY(maxY)
    } else if (preset === 'bottom') {
      setOffsetX(0)
      setOffsetY(-maxY)
    } else if (preset === 'left') {
      setOffsetX(maxX)
      setOffsetY(0)
    } else if (preset === 'right') {
      setOffsetX(-maxX)
      setOffsetY(0)
    } else {
      setOffsetX(0)
      setOffsetY(0)
    }
  }

  const handleReset = () => {
    setZoom(1)
    setRotation(0)
    setOffsetX(0)
    setOffsetY(0)
  }

  const handlePointerDown = (e) => {
    if (!imgLoaded) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: offsetX,
      originY: offsetY
    }
  }

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return
    const dx = e.clientX - dragRef.current.startX
    const dy = e.clientY - dragRef.current.startY
    const { dispW, dispH } = getBounds(zoom, rotation)
    setOffsetX(clampOffset(dragRef.current.originX + dx, dispW || CROP_VIEWPORT_SIZE, CROP_VIEWPORT_SIZE))
    setOffsetY(clampOffset(dragRef.current.originY + dy, dispH || CROP_VIEWPORT_SIZE, CROP_VIEWPORT_SIZE))
  }

  const handlePointerUp = (e) => {
    if (!dragRef.current.active) return
    dragRef.current.active = false
    e.currentTarget.releasePointerCapture?.(e.pointerId)
  }

  const handleShapeSelect = (nextShape) => {
    setShape(nextShape)
    if (onShapeChange) onShapeChange(nextShape)
  }

  const handleSave = () => {
    if (!imgLoaded || !imgRef.current) return
    const exportCanvas = document.createElement('canvas')
    exportCanvas.width = EXPORT_SIZE
    exportCanvas.height = EXPORT_SIZE
    const ctx = exportCanvas.getContext('2d')
    drawTransformedImage(ctx, imgRef.current, EXPORT_SIZE, {
      zoom,
      rotation,
      offsetX,
      offsetY,
      cropBoxSize: CROP_VIEWPORT_SIZE
    })
    const croppedDataUrl = exportCanvas.toDataURL('image/jpeg', 0.88)
    onApply(croppedDataUrl, shape)
  }

  const maskRadius =
    shape === 'square' ? '4px' :
    shape === 'rounded' ? '18px' : '50%'

  return (
    <div className="crop-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="crop-modal-title">
      <div className="crop-modal-card">
        <div className="crop-modal-header">
          <div>
            <h3 id="crop-modal-title">✂️ Crop &amp; Align Profile Photo</h3>
            <p>Drag to align your face inside the frame, zoom, or rotate.</p>
          </div>
          <button type="button" className="btn-icon" onClick={onCancel} aria-label="Close cropper">✕</button>
        </div>

        <div className="crop-modal-body">
          {imgError ? (
            <div className="crop-error-box">
              Could not load image for cropping. Please try uploading a JPG, PNG, or WEBP image.
            </div>
          ) : (
            <>
              {/* Interactive Canvas Crop Frame */}
              <div className="crop-stage-wrapper">
                <div
                  className="crop-viewport"
                  style={{ width: CROP_VIEWPORT_SIZE, height: CROP_VIEWPORT_SIZE }}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  title="Drag to align image"
                >
                  <canvas
                    ref={canvasRef}
                    width={CROP_VIEWPORT_SIZE}
                    height={CROP_VIEWPORT_SIZE}
                    className="crop-canvas"
                  />
                  {/* Rule-of-thirds & shape mask overlay */}
                  <div className="crop-mask-overlay" style={{ borderRadius: maskRadius }} />
                  <div className="crop-grid-lines" />
                </div>
                <span className="crop-drag-hint">✋ Drag photo to reposition</span>
              </div>

              {/* Controls */}
              <div className="crop-controls-stack">
                {/* Zoom Slider */}
                <div className="crop-control-row">
                  <span className="crop-control-label">Zoom</span>
                  <div className="crop-zoom-group">
                    <button
                      type="button"
                      className="btn btn-ghost btn-xs"
                      onClick={() => handleZoomChange(zoom - 0.15)}
                      disabled={zoom <= 1}
                    >−</button>
                    <input
                      type="range"
                      min="1"
                      max="3"
                      step="0.05"
                      value={zoom}
                      onChange={(e) => handleZoomChange(e.target.value)}
                      className="crop-zoom-slider"
                      aria-label="Zoom level"
                    />
                    <button
                      type="button"
                      className="btn btn-ghost btn-xs"
                      onClick={() => handleZoomChange(zoom + 0.15)}
                      disabled={zoom >= 3}
                    >+</button>
                    <span className="crop-zoom-val">{zoom.toFixed(1)}×</span>
                  </div>
                </div>

                {/* Align Presets inside crop frame */}
                <div className="crop-control-row">
                  <span className="crop-control-label">Align</span>
                  <div className="crop-pill-group">
                    <button type="button" className="crop-pill" onClick={() => handleQuickAlign('top')}>⬆ Top</button>
                    <button type="button" className="crop-pill" onClick={() => handleQuickAlign('center')}>⊙ Center</button>
                    <button type="button" className="crop-pill" onClick={() => handleQuickAlign('bottom')}>⬇ Bottom</button>
                    <button type="button" className="crop-pill" onClick={() => handleQuickAlign('left')}>⬅ Left</button>
                    <button type="button" className="crop-pill" onClick={() => handleQuickAlign('right')}>➡ Right</button>
                  </div>
                </div>

                {/* Rotate & Frame Shape */}
                <div className="crop-control-row">
                  <span className="crop-control-label">Frame</span>
                  <div className="crop-pill-group">
                    {[
                      { id: 'circle', label: '◯ Circle' },
                      { id: 'rounded', label: '▢ Rounded' },
                      { id: 'square', label: '⏹ Square' }
                    ].map(s => (
                      <button
                        key={s.id}
                        type="button"
                        className={`crop-pill${shape === s.id ? ' active' : ''}`}
                        onClick={() => handleShapeSelect(s.id)}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="crop-control-row">
                  <span className="crop-control-label">Rotate</span>
                  <div className="crop-pill-group">
                    <button type="button" className="crop-pill" onClick={() => handleRotate(-90)}>↺ -90°</button>
                    <button type="button" className="crop-pill" onClick={() => handleRotate(90)}>↻ +90°</button>
                    <button type="button" className="crop-pill" onClick={handleReset}>⟲ Reset</button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="crop-modal-footer">
          <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSave}
            disabled={!imgLoaded || imgError}
          >
            ✔ Apply Crop &amp; Save
          </button>
        </div>
      </div>
    </div>
  )
}
