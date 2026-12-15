// Stream a rolling window of WebP stills. Only fetch the requested frame
// while paused. Hold the clock on a stall instead of skipping the story.
export function player(canvas, onReady, onError) {
  const ctx = canvas.getContext('2d', { alpha: false })
  const cache = new Map()
  let requested = -1,
    shown = -1
  function load(i) {
    if (cache.has(i)) return cache.get(i)
    const img = new Image()
    const entry = { img, ready: false }
    cache.set(i, entry)
    img.onload = () => {
      entry.ready = true
      if (requested === i && cache.get(i) === entry) {
        paint(i, entry)
        onReady()
      }
    }
    img.onerror = () => {
      if (cache.get(i) !== entry) return
      cache.delete(i)
      if (requested === i) onError()
    }
    img.src = new URL('frames/' + String(i).padStart(3, '0') + '.webp', import.meta.url).href
    return entry
  }
  function paint(i, entry) {
    if (i === shown) return
    ctx.drawImage(entry.img, 0, 0)
    shown = i
  }
  return {
    show(t, running) {
      requested = Math.min(287, Math.floor(t * 12))
      for (const [id, entry] of cache) {
        if (id < requested - 1 || id > requested + 7) {
          cache.delete(id)
          if (!entry.ready) entry.img.removeAttribute('src')
        }
      }
      const item = load(requested)
      if (running) for (let i = requested + 1; i <= Math.min(requested + 7, 287); i++) load(i)
      if (!item.ready) return false
      paint(requested, item)
      return true
    },
    clear() {
      requested = -1
      cache.clear()
    },
  }
}
