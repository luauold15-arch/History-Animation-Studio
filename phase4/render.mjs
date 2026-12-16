import "./lock.mjs"
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {readFileSync as read,writeFileSync as write,mkdirSync,existsSync,renameSync} from 'node:fs'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {createHash} from 'node:crypto'
import {frame} from './stage.mjs'
const json=file=>JSON.parse(read(file))
const [mode='film',rate='24']=process.argv.slice(2)
const fps=Number(rate)
const [w,h]=({film:[1920,1080],portrait:[1080,1920],preview:[640,360],uhd:[3840,2160]})[mode]
if(![24,30].includes(fps))throw Error('Choose 24 or 30')
mkdirSync('.cache',{recursive:true})
const plan=json('production.json'),canvas=createCanvas(w,h),ctx=canvas.getContext('2d')
const clips=[],audio=[],filters=[],chapters=[]
let time=0
const stamp=t=>new Date(Math.round(t*1000)).toISOString().slice(11,23)
let captions='WEBVTT\n\n'
for(const scene of json('story.json')){
  const id=scene.id, art='art/'+id+'.png', durations=json(id+'.json')
  const samples=(read(id+'.wav').length-44)/2
  const count=Math.ceil((samples/24000+2)*fps),length=count/fps
  const key=createHash('sha256').update(read(art)).update(read('stage.mjs')).update(read('render.mjs'))
    .update(JSON.stringify([plan[id],mode,fps,count])).digest('hex')
  const clip=key+'.mp4',file='.cache/'+clip
  chapters.push({id,title:scene.title,time})
  let cursor=time+.8
  scene.lines.forEach((line,i)=>{
    captions+=stamp(cursor)+' --> '+stamp(cursor+=durations[i])+'\n'+line+'\n\n'
  })
  const i=clips.length
  clips.push("file '"+clip+"'")
  audio.push('-i',id+'.wav')
  filters.push('['+(i+1)+':a]adelay=800:all=1,apad,atrim=end_sample='+Math.round(length*24000)+',asetpts=PTS-STARTPTS[a'+i+']')
  time+=length
  if(existsSync(file))continue
  const img=await loadImage(art)
  console.time(id)
  const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',w+'x'+h,'-r',rate,'-i','-','-c:v','libx264','-threads','2','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',file+'.part.mp4'],{stdio:['pipe','inherit','inherit']})
  const exit=once(ff,'close')
  for(let f=0;f<count;f++){
    frame(ctx,img,scene,plan[id],f/fps,length)
    if(!ff.stdin.write(Buffer.from(canvas.data())))await once(ff.stdin,'drain')
  }
  ff.stdin.end()
  if((await exit)[0])throw Error(id)
  renameSync(file+'.part.mp4',file)
  console.timeEnd(id)
}
write('.cache/list',clips.join('\n'))
filters.push(clips.map((_,i)=>'[a'+i+']').join('')+'concat=n='+clips.length+':v=0:a=1[out]')
execFileSync('ffmpeg',['-y','-loglevel','error','-f','concat','-i','.cache/list',...audio,'-filter_complex',filters.join(';'),'-map','0:v','-map','[out]','-c:v','copy','-c:a','aac','-movflags','+faststart',mode+'.mp4'])
write(mode+'.vtt',captions)
write(mode+'.json',JSON.stringify(chapters))
console.log(time)
