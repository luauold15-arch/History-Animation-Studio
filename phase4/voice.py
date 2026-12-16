"""Run from phase4 with kokoro-onnx installed and model directory as argument."""
import json, sys, wave
from pathlib import Path
import numpy as np
from kokoro_onnx import Kokoro
root = Path(sys.argv[1])
tts = Kokoro(str(root/'kokoro-v1.0.onnx'), str(root/'voices-v1.0.bin'))
for scene in json.load(open('story.json')):
    durations = []
    with wave.open(scene['id']+'.wav','wb') as out:
        out.setparams((1,2,24000,0,'NONE','NONE'))
        for line in scene['lines']:
            x, rate = tts.create(line, voice='bm_george', speed=.90, lang='en-gb')
            assert rate == 24000
            out.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())
            durations.append(len(x)/rate)
    print(scene['id'],durations,sum(durations),flush=True)
    Path(scene['id']+'.json').write_text(json.dumps(durations))
