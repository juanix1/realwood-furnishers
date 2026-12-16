import { useRef, useState, type PointerEvent } from 'react'
import { ChevronLeft, ChevronRight, RotateCw } from 'lucide-react'
import ProductImage from './ProductImage'

interface Props {
  images: string[]
  title: string
}

/** Drag horizontally to step through ordered photographs taken around the real item. */
export default function RotationViewer({ images, title }: Props) {
  const [frame, setFrame] = useState(0)
  const lastX = useRef<number | null>(null)
  const distance = useRef(0)

  if (images.length < 2) return null

  const step = (direction: number) => {
    setFrame((current) => (current + direction + images.length) % images.length)
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    lastX.current = event.clientX
    distance.current = 0
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (lastX.current === null) return
    distance.current += event.clientX - lastX.current
    lastX.current = event.clientX
    const threshold = 12
    while (Math.abs(distance.current) >= threshold) {
      const direction = distance.current < 0 ? 1 : -1
      step(direction)
      distance.current += distance.current < 0 ? threshold : -threshold
    }
  }

  function stopDragging() {
    lastX.current = null
    distance.current = 0
  }

  return (
    <section className="card overflow-hidden p-4 sm:p-6" aria-label={`360 degree view of ${title}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold">Explore in 360°</h2>
          <p className="text-sm text-charcoal-500">Drag the photo left or right to rotate the furniture.</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-cream-100 px-3 py-1 text-xs font-medium text-charcoal-700">
          <RotateCw className="h-3.5 w-3.5" aria-hidden="true" /> {frame + 1} / {images.length}
        </span>
      </div>

      <div
        className="mt-4 cursor-ew-resize select-none overflow-hidden rounded-xl bg-white touch-pan-y"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
        onLostPointerCapture={stopDragging}
      >
        <ProductImage src={images[frame]} alt={`${title}, rotation angle ${frame + 1} of ${images.length}`} className="aspect-[4/3] w-full object-contain" />
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <button type="button" className="btn-outline !px-3 !py-2" onClick={() => step(-1)} aria-label="Rotate left">
          <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Previous
        </button>
        <div className="flex flex-wrap justify-center gap-1" aria-label="Rotation frame position">
          {images.length <= 36 && images.map((_, i) => (
            <button key={i} type="button" onClick={() => setFrame(i)} aria-label={`Show angle ${i + 1}`} aria-current={frame === i} className={`h-2 w-2 rounded-full ${frame === i ? 'bg-wood' : 'bg-charcoal-300'}`} />
          ))}
        </div>
        <button type="button" className="btn-outline !px-3 !py-2" onClick={() => step(1)} aria-label="Rotate right">
          Next <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}
