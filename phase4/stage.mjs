const clamp=(v,max=1)=>Math.max(0,Math.min(v,max))
const smooth=x=>x*x*(3-2*x)
const frac=x=>x-Math.floor(x)
function atmosphere(c,type,t,[x,y]){
  c.save()
  c.globalCompositeOperation='screen'
  const glow=c.createRadialGradient(x*1000,y*500,0,x*1000,y*500,100)
  glow.addColorStop(0,'rgba(255,163,52,'+(.22+.04*Math.sin(9*t)+.025*Math.sin(14*t))+')')
  glow.addColorStop(1,'#ff802000')
  c.fillStyle=glow
  c.fillRect(0,0,1000,500)
  if(type==='steam'){
    for(let i=0;i<9;i++){
      const u=frac(i*.31+t*.17), a=960-118*u+36*Math.sin(i*23), b=470-190*u
      const mist=c.createRadialGradient(a,b,0,a,b,44+62*u)
      mist.addColorStop(0,'rgba(255,236,215,'+.25*Math.sin(u*Math.PI)+')')
      mist.addColorStop(1,'#ffeeee00')
      c.fillStyle=mist
      c.fillRect(a-110,b-110,220,220)
    }
  }else{
    const snow=type==='snow'
    c.strokeStyle=snow?'#ecf5ff':'#ffe4a4'
    c.lineCap='round'
    for(let i=0;i<(snow?230:70);i++){
      const d=frac(i*.618), v=t*(.4+d)
      const a=1000*frac(i*.3761-v*(snow?.061:.006)),b=500*frac(i*.7623+v*(snow?.24:-.025))
      c.globalAlpha=(.15+.49*d)*(snow?1:clamp((a-400)/400))
      c.lineWidth=.6+d*(snow?2:1)
      c.beginPath(); c.moveTo(a,b); c.lineTo(a-(snow?3*d:0),b+(snow?5*d:1)); c.stroke()
    }
  }
  c.restore()
}

// Iris positions measured in the unscaled replacement drawings. Blink on
// a held pose only, keeping the outer contour and brow outside the matte.
const lids={
 platform:[[3.1,378,277,8,13],[9.8,380,279,8,12],[16,375,276,7,13]],
 room:[[3.6,874,235,8,17],[16.7,875,226,6,14]]
}
function blink(c,id,t){
  for(const [at,x,y,w,h] of lids[id]||[]){
    const u=clamp(1.45-Math.abs(t-at)*13)
    if(!u)continue
    c.save()
    c.beginPath(); c.ellipse(x,y,w+1.5,h+1.5,0,0,7); c.clip()
    c.fillStyle='#f6a367'
    c.fillRect(x-w-1,y-h-1,2*w+2,(h+1)*2.1*u)
    c.strokeStyle='#28140e'; c.lineWidth=2
    const line=y-h+1.6*h*u
    c.beginPath(); c.moveTo(x-w,line); c.quadraticCurveTo(x,line+5,x+w,line); c.stroke()
    c.restore()
  }
}
export function frame(c,img,scene,plan,t,length){
  const u=t/length, W=c.canvas.width,H=c.canvas.height
  const n=plan.shots.findLastIndex(s=>u>=s[0])
  const [start,z,x,y]=plan.shots[n],end=plan.shots[n+1]?.[0]??1
  const k=smooth(clamp((u-start)/(end-start)))
  const pose=plan.poses.findLast(p=>p[0]<=u)[1]
  const w=img.width,h=img.height/3
  const tall=H>W
  const scale=Math.max(W/(w-10),H/(h-12))*((tall?1:z)+.048*k)
  const l=clamp((tall?plan.portrait[n]:x)*w-W/scale/2-5,w-W/scale-10)+5
  const top=clamp(y*h-H/scale/2-6,h-H/scale-12)+6
  c.setTransform(scale,0,0,scale,-l*scale,-top*scale)
  function draw(index){c.drawImage(img,0,Math.round(index*h),w,Math.floor(h),0,0,w,h)}
  draw(pose)
  // Delayed replacement windows are authored at source resolution.
  for(const {rect,delay} of plan.reactions||[]){
    const previous=plan.poses.findLast(p=>p[0]<=Math.max(0,u-delay/length))[1]
    if(previous!==pose){
      c.save(); c.beginPath(); c.rect(...rect); c.clip(); draw(previous); c.restore()
    }
  }
  blink(c,scene.id,t)
  c.scale(w/1000,h/500)
  atmosphere(c,plan.particles,t,plan.light)
  c.resetTransform()
  c.fillStyle='rgba(13,10,17,'+(1-clamp(Math.min(t,length-t)*2))+')'
  c.fillRect(0,0,W,H)
}
