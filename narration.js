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

function chunks(text) {
  const result = []
  while (text.length > 180) {
    const prefix = text.slice(0, 180)
    const end = Math.max(...['. ', '? ', '! ', '\\n'].map(mark => prefix.lastIndexOf(mark)))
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
      status.textContent = useDeviceVoice ? 'Device narration finished.' : 'Kokoro male narration finished.'
      return
    }

    if (useDeviceVoice) {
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
      return
    }

    status.textContent = 'Loading Kokoro male voice (' + voice.selectedOptions[0].textContent + ')…'
    try {
      worker ??= new Worker(workerURL, {type:'module'})
      worker.onerror = event => fail(event.message || 'Worker could not start')
      timer = setTimeout(() => fail('Model loading or generation timed out after 120 seconds'), 120000)
      worker.onmessage = ({data}) => {
        if (id !== session) return
        clearTimeout(timer)
        worker.onmessage = null
        if (data.error) return fail(data.error)
        try {
          if (!data.audio || !data.audio.length || !data.sampling_rate) {
            return fail('Kokoro returned empty or invalid audio data')
          }
          if (context.state !== 'running') return fail('Browser audio is suspended; tap Preview voice again')
          const samples = data.audio instanceof Float32Array ? data.audio : new Float32Array(data.audio)
          const buffer = context.createBuffer(1, samples.length, data.sampling_rate)
          buffer.copyToChannel(samples, 0)
          source = context.createBufferSource()
          source.buffer = buffer
          source.connect(context.destination)
          source.onended = finished
          source.start()
          status.textContent = 'Playing ' + voice.selectedOptions[0].textContent
        } catch (error) {
          fail(error)
        }
      }
      worker.postMessage({text:parts[index], voice:selected, speed:rate})
    } catch (error) {
      fail(error)
    }
  }

  if (useDeviceVoice) {
    next()
    return
  }

  try {
    context ??= new AudioContext()
    context.resume().then(() => {
      if (id === session) next()
    }).catch(fail)
  } catch (error) {
    fail(error)
  }
}

$('preview').onclick = () => play($('sample').value, $('previewStatus'))
$('speak').onclick = () => play(scenes[active].narration, $('status'))
$('stop').onclick = $('stopPreview').onclick = stopNarration
