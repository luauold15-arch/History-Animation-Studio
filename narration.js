const voice = $('voice')
const speed = $('speed')
const workerURL = URL.createObjectURL(new Blob([$('engine').textContent], {type:'text/javascript'}))
let worker, context, source, timer, session = 0

function stopNarration() {
  session++
  clearTimeout(timer)
  if (worker) {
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

// Larger sentence-aware chunks reduce repeated model-call overhead.
// The next chunk is generated while the current chunk is playing.
function chunks(text) {
  const result = []
  const maxLength = 480
  while (text.length > maxLength) {
    const prefix = text.slice(0, maxLength)
    const boundaries = ['. ', '? ', '! ', '\\n']
    const end = Math.max(...boundaries.map(mark => prefix.lastIndexOf(mark)))
    const cut = end >= 0 ? end + 1 : prefix.lastIndexOf(' ') > 0 ? prefix.lastIndexOf(' ') : maxLength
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
  const useDeviceVoice = selected === 'device'

  function fail(reason) {
    if (id !== session) return
    clearTimeout(timer)
    worker?.terminate()
    worker = null
    const detail = reason?.message || reason?.error || String(reason || 'Unknown error')
    status.textContent = 'Kokoro male voice failed: ' + detail + '. No automatic device-voice fallback was used. Check your connection and retry.'
    console.error('Kokoro narration failed:', reason)
  }

  function finished() {
    if (id !== session) return
    source = null
    index++
    next()
  }

  function next() {
    if (id !== session) return
    if (index === parts.length) {
      status.textContent = 'Device narration finished.'
      return
    }

    try {
      const line = new SpeechSynthesisUtterance(parts[index])
      line.lang = 'en-US'
      line.rate = rate
      line.onend = finished
      line.onerror = event => {
        if (id === session) status.textContent = 'Device speech error: ' + (event.error || 'unknown error')
      }
      status.textContent = 'Playing the selected device voice (this may be male or female).'
      speechSynthesis.speak(line)
    } catch (error) {
      status.textContent = 'Device speech unavailable: ' + (error?.message || String(error))
    }
  }

  if (useDeviceVoice) {
    next()
    return
  }

  // Kokoro uses a small playback queue. As soon as one part is ready,
  // request the following part while the ready audio plays.
  let generated = 0
  let generating = false
  let playing = false
  const ready = []

  function requestPart() {
    if (id !== session || generating || generated >= parts.length) return
    generating = true
    status.textContent = 'Preparing Kokoro voice · Part ' + (generated + 1) + ' of ' + parts.length + '…'
    try {
      worker.postMessage({text:parts[generated], voice:selected, speed:rate})
    } catch (error) {
      fail(error)
    }
  }

  function playReady() {
    if (id !== session || playing) return
    if (!ready.length) {
      if (generated === parts.length && !generating) {
        status.textContent = 'Kokoro male narration finished.'
      } else {
        status.textContent = 'Preparing next narration part…'
      }
      return
    }

    const item = ready.shift()
    try {
      if (!item.audio || !item.audio.length || !item.sampling_rate) {
        return fail('Kokoro returned empty or invalid audio data')
      }
      if (context.state !== 'running') return fail('Browser audio is suspended; tap Preview voice again')
      const samples = item.audio instanceof Float32Array ? item.audio : new Float32Array(item.audio)
      const buffer = context.createBuffer(1, samples.length, item.sampling_rate)
      buffer.copyToChannel(samples, 0)
      source = context.createBufferSource()
      source.buffer = buffer
      source.connect(context.destination)
      playing = true
      source.onended = () => {
        if (id !== session) return
        source = null
        playing = false
        playReady()
      }
      source.start()
      status.textContent = 'Playing ' + voice.selectedOptions[0].textContent + ' · Part ' + item.part + ' of ' + parts.length
    } catch (error) {
      fail(error)
    }
  }

  try {
    worker = new Worker(workerURL, {type:'module'})
    worker.onerror = event => fail(event.message || 'Worker could not start')
    worker.onmessage = ({data}) => {
      if (id !== session) return
      generating = false
      if (data.error) return fail(data.error)
      ready.push({audio:data.audio, sampling_rate:data.sampling_rate, part:generated + 1})
      generated++
      requestPart()
      playReady()
    }
    context ??= new AudioContext()
    context.resume().then(() => {
      if (id === session) requestPart()
    }).catch(fail)
  } catch (error) {
    fail(error)
  }
}

$('preview').onclick = () => play($('sample').value, $('previewStatus'))
$('speak').onclick = () => play(scenes[active].narration, $('status'))
$('stop').onclick = $('stopPreview').onclick = stopNarration
