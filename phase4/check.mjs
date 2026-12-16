import './lock.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const json=f=>JSON.parse(readFileSync(f+'.json'))
const plan=json('production'),story=json('story')
for(const {id,lines} of story){
  const cues=json(id)
  assert.equal(cues.length,lines.length)
  assert(Math.abs(cues.reduce((s,x)=>s+x,0)*48000-readFileSync(id+'.wav').length+44)<1)
  assert.equal(plan[id].shots.length,plan[id].portrait.length)
  for(const list of [plan[id].shots,plan[id].poses]){
    assert.equal(list[0][0],0)
    list.forEach(([time],i)=>assert(time<1&&(!i||time>list[i-1][0])))
  }
}
for(const [mode,w,h,fps] of [['film',1920,1080,24],['portrait',1080,1920,30]]){
  const {streams:[v,a]}=JSON.parse(execFileSync('ffprobe',['-loglevel','error','-of','json','-show_streams',mode+'.mp4']))
  assert.deepEqual([v.width,v.height,v.avg_frame_rate],[w,h,fps+'/1'])
  assert(Math.abs(v.duration-a.duration)<1/fps)
  assert.equal(json(mode).length,story.length)
  console.log(mode,v.duration,v.nb_frames)
}
