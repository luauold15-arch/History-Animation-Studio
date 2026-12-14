const voice = $('voice')
const speed = $('speed')
const workerURL = URL.createObjectURL(new Blob([$('engine').textContent], {type:'text/javascript'}))
let worker, context, source, timer, session = 0

function stopNarration() {
  session++
  clearTimeout(timer)
  // Discard in-flight inference, but reuse an idle model.
  if (worker?.onmessage) {
    worker.terminate()
    worker = null
  }
  source?.stop()
  source = null
  window.speechSynthesis?.cancel()
  $('previewStatus').textContent = $('status').textContent = ''
}

try {
  const saved = JSON.parse(localStorage.getItem('history.narrator'))
  if (saved && [...voice.options].some(o => o.value === saved.voice)) {
    voice.value = saved.voice
    speed.value = saved.speed
  }
} catch { /* Storage may be disabled. */ }

function updateRate() {
  $('rate').value = Number(speed.value).toFixed(2) + '×'
}
updateRate()
speed.oninput = updateRate
voice.onchange = speed.onchange = () => {
  stopNarration()
  updateRate()
  try {
    localStorage.setItem('history.narrator', JSON.stringify({voice:voice.value, speed:speed.value}))
  } catch { /* Keep session preferences. */ }
}

// Bound each request for Kokoro's token limit and mobile speech engines.
function chunks(text) {
  const result = []
  while (text.length > 180) {
    const prefix = text.slice(0, 180)
    const end = Math.max(...['. ', '? ', '! ', '\n'].map(mark => prefix.lastIndexOf(mark)))
    const cut = end >= 0 ? end + 1 : prefix.lastIndexOf(' ') > 0 ? prefix.lastIndexOf(' ') : 180
    result.push(text.slice(0, cut).trim())
    text = text.slice(cut).trimStart()
  }
  if (text) result.push(text)
  return result
}

function play(text, status) {
  stopNarration()
  const id = session
  const parts = chunks(text.trim())
  if (!parts.length) {
    status.textContent = 'Add narration first.'
    return
  }
  const selected = voice.value
  const rate = Number(speed.value)
  let index = 0
  let device = selected === 'device'

  function fallback(reason) {
    if (session !== id || device) return
    console.warn('Kokoro unavailable', reason)
    clearTimeout(timer)
    worker?.terminate()
    worker = null
    device = true
    next()
  }

  function finished() {
    if (id !== session) return
    source = null
    index++
    next()
  }

  function next() {
    if (id !== session) return
    const warning = device && selected !== 'device' ? 'Kokoro unavailable. ' : ''
    if (index === parts.length) {
      status.textContent = warning + (device ? 'Device narration finished.' : 'Narration finished.')
      return
    }
    if (device) {
      const unavailable = () => {
        if (id === session) status.textContent = 'Speech unavailable. Enable an English system voice and retry with Device voice.'
      }
      try {
        const line = new SpeechSynthesisUtterance(parts[index])
        line.lang = selected === 'bm_george' ? 'en-GB' : 'en-US'
        line.rate = rate
        line.onend = finished
        line.onerror = unavailable
        status.textContent = warning + 'Playing device voice.'
        speechSynthesis.speak(line)
      } catch { unavailable() }
      return
    }

    status.textContent = 'Preparing Kokoro narration…'
    try {
      worker ??= new Worker(workerURL, {type:'module'})
      worker.onerror = fallback
      timer = setTimeout(() => fallback('Timed out'), 120000)
      worker.onmessage = ({data}) => {
        if (id !== session || device) return
        clearTimeout(timer)
        worker.onmessage = null
        if (data.error) return fallback(data.error)
        try {
          if (context.state !== 'running') return fallback('Audio suspended')
          const buffer = context.createBuffer(1, data.audio.length, data.sampling_rate)
          buffer.copyToChannel(data.audio, 0)
          source = context.createBufferSource()
          source.buffer = buffer
          source.connect(context.destination)
          source.onended = finished
          source.start()
          status.textContent = 'Playing ' + voice.selectedOptions[0].textContent
        } catch (error) { fallback(error) }
      }
      worker.postMessage({text:parts[index], voice:selected, speed:rate})
    } catch (error) { fallback(error) }
  }

  if (!device) {
    try {
      // Unlock playback during the tap, before waiting for model downloads.
      context ??= new AudioContext()
      context.resume().catch(fallback)
    } catch (error) { return fallback(error) }
  }
  next()
}

$('preview').onclick = () => play($('sample').value, $('previewStatus'))
$('speak').onclick = () => play(scenes[active].narration, $('status'))
$('stop').onclick = $('stopPreview').onclick = stopNarration
