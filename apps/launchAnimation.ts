// Local Sozo canvas animation. Play once on launch, without the HTML replay control.
export const animation = (color: string) => `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="${color}">
<title>Sozo</title>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<style>
  * {box-sizing:border-box}
  body {margin:0;background:${color};position:fixed;inset:0;display:grid;place-items:center;overflow:hidden}
  canvas {display:block;width:192px;height:auto}
</style>
<canvas width="576" height="432" aria-hidden="true"></canvas>
<script>
'use strict';
// Version 4: unpacked box closes, tosses into a speeding swerving truck,
// melts into a swirling liquid ribbon with orbiting droplets, and snaps back into Sozo.
const output=document.querySelector('canvas')
const screenCtx=output.getContext('2d')
const layer=document.createElement('canvas')
const ctx=layer.getContext('2d',{willReadFrequently:true})
const soft=document.createElement('canvas')
const blurCtx=soft.getContext('2d',{willReadFrequently:true})
const W=192, H=144, total=5.05, TAU=2*Math.PI
let scale=3, request
function resolution(n){
  scale=n
  for(const c of [layer,soft,output]){c.width=W*n;c.height=H*n}
}
resolution(3)

const clamp=x=>Math.min(1,Math.max(0,x))
const mix=(a,b,u)=>a+(b-a)*u
function ease(t,a,b){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
function easeOut(u){u=clamp(u);return 1-(1-u)**3}
function easeOut4(u){u=clamp(u);return 1-(1-u)**4}
function easeIn(u){u=clamp(u);return u*u}
function springOut(u){
  u=clamp(u)
  if(u===0||u===1)return u
  return 1+Math.exp(-6.2*u)*Math.sin(u*11.2-Math.PI/2)*.99
}
function disc(x,y,r){
  if(r<=0)return
  ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()
}
function rect(x,y,w,h,r){
  if(w<=0||h<=0)return
  ctx.beginPath();ctx.roundRect(x,y,w,h,Math.max(0,Math.min(r,w/2,h/2)));ctx.fill()
}

// Measure each glyph of "Sozo" once so liquid beads land dead-center on every font.
const WORD='Sozo'
const FONT='800 44px system-ui, -apple-system, sans-serif'
const TRACKING='-2.4px'
const glyphInfo=(()=>{
  ctx.save()
  ctx.font=FONT
  if('letterSpacing' in ctx)ctx.letterSpacing=TRACKING
  const full=ctx.measureText(WORD)
  const startX=(full.actualBoundingBoxLeft-full.actualBoundingBoxRight)/2
  const baseY=(full.actualBoundingBoxAscent-full.actualBoundingBoxDescent)/2
  const glyphs=[]
  for(let i=0;i<WORD.length;i++){
    const ch=WORD[i]
    const prev=WORD.slice(0,i)
    const x=startX+(prev?ctx.measureText(prev).width:0)
    const m=ctx.measureText(ch)
    const cx=x+(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/2
    const cy=baseY+(m.actualBoundingBoxDescent-m.actualBoundingBoxAscent)/2
    glyphs.push({ch,x,cx,cy,w:m.width})
  }
  ctx.restore()
  return {baseY,glyphs,left:startX,right:startX+full.width}
})()

// 1. Unpacked box (flaps open) -> flaps close & seal -> crouch -> toss & land into truck bed.
function drawBox(opts){
  const {x=0,y=0,rot=0,sx=1,sy=1,closeL=0,closeR=0,tape=0,w=38,h=34,r=4.6}=opts
  const hw=w/2, top=-h/2
  const minClose=Math.min(closeL,closeR)
  const openAmt=1-minClose
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(rot)
  ctx.scale(sx,sy)

  // Back-rim silhouette inside the open cavity so the unpacked top reads instantly.
  if(openAmt>.03){
    ctx.save()
    const lip=6.0*openAmt
    ctx.beginPath()
    ctx.moveTo(-hw+2,top+.8)
    ctx.lineTo(-hw+5.8,top-lip)
    ctx.lineTo(hw-5.8,top-lip)
    ctx.lineTo(hw-2,top+.8)
    ctx.closePath()
    ctx.fill()
    // Dark inner opening separating the front rim from the back flap.
    ctx.globalCompositeOperation='destination-out'
    ctx.beginPath()
    ctx.moveTo(-hw+3.4,top+1.0)
    ctx.lineTo(-hw+6.6,top-lip+2.7*openAmt)
    ctx.lineTo(hw-6.6,top-lip+2.7*openAmt)
    ctx.lineTo(hw-3.4,top+1.0)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }

  // Main body. Top corners soften smoothly once sealed.
  const topR=mix(2.2,r,minClose)
  ctx.beginPath()
  ctx.roundRect(-hw,top,w,h,[topR,topR,r,r])
  ctx.fill()

  // Crisp left & right top flaps hinged at the upper corners.
  const flapLen=hw+.5, flapThick=5.8
  const angL=mix(-2.22,0,closeL)
  const angR=mix(2.22,0,closeR)
  const gapFade=1-ease(minClose,.78,.96)

  // Left flap
  ctx.save()
  ctx.translate(-hw,top)
  ctx.rotate(angL)
  if(gapFade>.02 && closeL<.96){
    ctx.globalCompositeOperation='destination-out'
    ctx.globalAlpha=gapFade
    rect(-.4,-.6,flapLen+1,flapThick+1.2,1.6)
    ctx.globalCompositeOperation='source-over'
    ctx.globalAlpha=1
  }
  ctx.beginPath()
  ctx.roundRect(-0.5,-0.2,flapLen+0.5,flapThick,[topR,1.6,1.2,2])
  ctx.fill()
  ctx.restore()

  // Right flap
  ctx.save()
  ctx.translate(hw,top)
  ctx.rotate(angR)
  if(gapFade>.02 && closeR<.96){
    ctx.globalCompositeOperation='destination-out'
    ctx.globalAlpha=gapFade
    rect(-flapLen-.6,-.6,flapLen+1,flapThick+1.2,1.6)
    ctx.globalCompositeOperation='source-over'
    ctx.globalAlpha=1
  }
  ctx.beginPath()
  ctx.roundRect(-flapLen,-0.2,flapLen+0.5,flapThick,[1.6,topR,2,1.2])
  ctx.fill()
  ctx.restore()

  // Center flap seam zips shut as both flaps meet flat.
  const seam=1-ease((closeL+closeR)/2,.78,.98)
  if(seam>.05){
    ctx.save()
    ctx.globalCompositeOperation='destination-out'
    rect(-.95*seam,top-.4,1.9*seam,flapThick+1.2,.6)
    ctx.restore()
  }

  // Signature v3 tape notch slides cleanly onto the sealed top edge.
  if(tape>.01){
    ctx.save()
    ctx.globalCompositeOperation='destination-out'
    ctx.translate(0,top-10*(1-tape))
    ctx.fill(new Path2D('M-3.4 -2H3.4V9.2L0 6.8L-3.4 9.2Z'))
    ctx.restore()
  }

  ctx.restore()
}

// Compute the thrown parcel state from t=0 to exact catch match at t=1.31.
function parcel(t){
  const closeL=springOut(clamp((t-.33)/.26))
  const closeR=springOut(clamp((t-.37)/.26))
  const sealBounce=Math.sin(Math.PI*ease(t,.56,.64))
  const tape=ease(t,.54,.67)

  // Crouch anticipation before launch.
  const crouch=Math.sin(Math.PI*ease(t,.61,.73))
  // Parabolic launch into the moving truck cargo bed centered at (-16, -5).
  const u=clamp((t-.72)/.59)
  const inAir=t>=.72
  let x=0, y=4.0*crouch+1.5*sealBounce
  let rot=0
  let sx=1+.07*crouch+.025*sealBounce
  let sy=1-.10*crouch-.035*sealBounce

  if(inAir){
    x=mix(0,-16,ease(u,0,1))
    const arc=4*u*(1-u)
    // Peaks around y=-44 inside [-72,+72] viewport; lands seamlessly at y=-5.
    y=mix(4.0,-5,u)-45*arc
    // Full crisp forward tumble.
    rot=-TAU*ease(u,0,1)+Math.sin(TAU*u)*.08
    // Velocity-based squash & stretch: tall near takeoff/landing, rounder at apex.
    const vy=Math.abs(1-2*u)
    sx=mix(1.02,.92,vy)
    sy=mix(.98,1.09,vy)
    // Match truck cargo box dimensions (43x32) cleanly right as it seats in the bed.
    const nest=ease(u,.82,1)
    sx=mix(sx,43/38,nest)
    sy=mix(sy,32/34,nest)
  }

  // Crisp subtle outward puffs when the flaps slap closed (placed clear of the corners).
  if(t>=.55 && t<.71){
    const p=(t-.55)/.16
    const r=1.8*(1-p)
    disc(-25-8*p,-18-6*p,r)
    disc(25+8*p,-18-6*p,r)
  }

  drawBox({x,y,rot,sx,sy,closeL,closeR,tape})
}

// Compute the truck's high-speed S-curve swerve trajectory.
function swerveState(t){
  // Active swerve window: 1.48 -> 2.38, stabilizing dead-center by 2.42.
  const env=ease(t,1.46,1.60)*(1-ease(t,2.20,2.40))
  const p=clamp((t-1.48)/.88)
  // Smooth two-beat S-swerve: dips foreground (+), whips far (-), counter-corrects (+), levels (0).
  const wave=Math.sin(TAU*1.25*p-.35)
  const laneY=env*wave*5.6
  const slope=Math.cos(TAU*1.25*p-.35)*env
  const skewX=env*(-Math.sin(TAU*1.25*p-.05)*.135)
  const tilt=slope*.10+wave*env*.055
  const depth=1+laneY*.013
  return {laneY,tilt,skewX,depth,env,wave}
}

// Speed lines, road dashes, & curved S-swerve tire skid ribbons.
function roadEffects(t){
  const drive=ease(t,1.00,1.22)*(1-ease(t,2.30,2.48))
  if(drive<=.01)return

  const sw=swerveState(t)
  const roadSpeed=195
  ctx.save()

  // Crisp ground dashes sliding rapidly beneath the tires.
  for(let i=0;i<4;i++){
    const raw=((i*46-(t*roadSpeed))%184+184)%184-92
    const fade=ease(raw+92,6,30)*(1-ease(raw+92,154,178))
    const len=(14+7*drive)*fade*drive
    if(len>3){
      rect(raw-len/2,21.5+sw.laneY*.22,len,1.5,.75)
    }
  }

  // Tapered wind streaks zipping right-to-left around the speeding truck.
  const streaks=[
    {y:-25,off:10,spd:260,len:30,h:1.45},
    {y:-13,off:78,spd:295,len:34,h:1.65},
    {y:3,off:140,spd:270,len:26,h:1.3},
    {y:-19,off:52,spd:235,len:22,h:1.15},
    {y:11,off:112,spd:280,len:22,h:1.15},
  ]
  for(const s of streaks){
    const raw=((s.off-(t*s.spd))%220+220)%220-110
    const edge=ease(raw+110,8,36)*(1-ease(raw+110,180,210))
    const len=s.len*drive*edge
    // Keep streaks mostly clear of the truck interior so the silhouette stays razor clean.
    if(len>3 && (raw<-30 || raw>34 || s.y<-22)){
      const wy=s.y+sw.laneY*.42
      ctx.beginPath()
      ctx.moveTo(raw,wy)
      ctx.quadraticCurveTo(raw+len*.5,wy-sw.wave*sw.env*2.5,raw+len,wy)
      ctx.lineWidth=s.h*drive
      ctx.lineCap='round'
      ctx.strokeStyle=\`rgba(255,255,255,\${(.92*drive*edge).toFixed(3)})\`
      ctx.stroke()
    }
  }

  // Curved tire skid ribbons tracing the exact historical S-curve of both tires!
  const skidVis=ease(t,1.48,1.62)*(1-ease(t,2.24,2.44))
  if(skidVis>.02){
    for(const wx of [-23,23]){
      ctx.beginPath()
      const segs=24
      for(let i=0;i<=segs;i++){
        const f=i/segs
        const dt=f*.40
        const past=swerveState(t-dt)
        const px=wx-dt*146
        const py=20.6+past.laneY
        if(i===0)ctx.moveTo(px,py)
        else ctx.lineTo(px,py)
      }
      ctx.lineWidth=2.3*skidVis
      ctx.lineCap='round'
      ctx.lineJoin='round'
      ctx.strokeStyle=\`rgba(255,255,255,\${(.84*skidVis).toFixed(3)})\`
      ctx.stroke()
    }
  }
  ctx.restore()
}

// 2. Truck enters with open bed -> catches box -> swerves -> stabilizes -> melts.
function truck(t){
  const enter=easeOut4((t-.90)/.38)
  const landed=t>=1.31
  const lock=ease(t,1.30,1.40)

  // Impact squash/rebound when the box lands into the bed.
  const hit=clamp((t-1.31)/.34)
  const impactDip=hit>0 && hit<1 ? Math.sin(hit*Math.PI*1.8)*Math.exp(-hit*3.8)*4.8 : 0
  const impactPitch=hit>0 && hit<1 ? -Math.sin(hit*Math.PI)*Math.exp(-hit*3.2)*.07 : 0

  const sw=swerveState(t)

  // Melt into cohesive liquid ball starting at t=2.48.
  const melt=ease(t,2.48,2.80)
  const tuck=ease(t,2.44,2.70)

  roadEffects(t)

  ctx.save()
  const enterX=-108*(1-enter)
  const driftX=sw.wave*sw.env*2.6
  ctx.translate(enterX+driftX,sw.laneY)
  ctx.scale(sw.depth,sw.depth)
  ctx.rotate(sw.tilt+impactPitch)
  ctx.transform(1,0,sw.skewX,1,0,0)

  const hum=ease(t,1.38,1.50)*(1-ease(t,2.28,2.44))*Math.sin(t*42)*.4
  const bodyY=impactDip+hum

  ctx.save()
  ctx.translate(0,bodyY)
  const cargoW=mix(43,34,melt)
  const cargoH=mix(32,34,melt)
  const cargoX=-16-cargoW/2+melt*10
  const cargoY=-5-cargoH/2+melt*5

  if(!landed){
    // Open flatbed floor + rear lip + front bulkhead wall.
    rect(-37.5,4.2,43,6.8,2.6)
    rect(-37.5,-4.5,4.6,15,2)
    rect(1.2,-4.5,4.3,15,2)
    // Subtle dashed open slot awaiting the falling box.
    ctx.save()
    ctx.strokeStyle='rgba(255,255,255,0.4)'
    ctx.lineWidth=1.1
    ctx.setLineDash([2.8,2.6])
    ctx.beginPath()
    ctx.roundRect(-34.5,-16,35.5,20,3)
    ctx.stroke()
    ctx.restore()
  } else {
    const r=mix(5,17,melt)
    const sqX=1+Math.sin(hit*Math.PI)*.04*(hit<1?1:0)
    const sqY=1-Math.sin(hit*Math.PI)*.045*(hit<1?1:0)
    ctx.save()
    ctx.translate(-16,-5)
    ctx.scale(sqX,sqY)
    ctx.translate(16,5)
    rect(cargoX,cargoY,cargoW,cargoH,r)
    ctx.restore()
    // Subtle receding tape notch on the top edge right after landing (blends away fast).
    const notchRetract=ease(t,1.31,1.45)
    if(notchRetract<1){
      ctx.save()
      ctx.globalCompositeOperation='destination-out'
      ctx.translate(-16,-21-9*notchRetract)
      ctx.fill(new Path2D('M-3.0 -2H3.0V7.2L0 5.0L-3.0 7.2Z'))
      ctx.restore()
    }
    if(lock<1){
      rect(-37.5,4.2,43,6.8,2.6)
    }
  }

  // Cab silhouette (exact v3 proportions). Tucks cleanly into cargo mass during melt.
  ctx.save()
  ctx.translate(4,0)
  ctx.scale(mix(1,.02,melt),mix(1,.42,melt))
  ctx.translate(-4-melt*11,0)
  ctx.fill(new Path2D('M9 11V-12Q9-15 12-15H21Q25-15 27-12L34-2Q38 0 38 4V8Q38 11 35 11H9Z'))
  ctx.save()
  ctx.globalCompositeOperation='destination-out'
  ctx.translate(20,-6);ctx.scale(1-melt,1-melt);ctx.translate(-20,6)
  ctx.fill(new Path2D('M14-8Q14-10 16-10H21Q22-10 24-8L28-2H14Z'))
  ctx.restore()
  ctx.restore()
  ctx.restore()

  // Wheels: clean v3 clearance ring; tuck smoothly upward during melt.
  const wheelY=mix(15,2,tuck)
  const wheelR=6.6*(1-melt)
  if(wheelR>.25){
    const stagger=sw.tilt*9
    ctx.globalCompositeOperation='destination-out'
    disc(-23,wheelY+stagger*.35,9.4*(1-tuck*.8))
    disc(23,wheelY-stagger*.35,9.4*(1-tuck*.8))
    ctx.globalCompositeOperation='source-over'
    disc(-23,wheelY+stagger*.35,wheelR)
    disc(23,wheelY-stagger*.35,wheelR)
    // Subtle rotating rim speck while speeding.
    const spinVis=ease(t,1.0,1.18)*(1-ease(t,2.28,2.46))
    if(spinVis>.05){
      const spin=t*22
      ctx.globalCompositeOperation='destination-out'
      for(const wx of [-23,23]){
        const wy=wheelY+(wx<0?stagger*.35:-stagger*.35)
        disc(wx+Math.cos(spin)*3.0,wy+Math.sin(spin)*3.0,1.25*spinVis)
      }
      ctx.globalCompositeOperation='source-over'
    }
  }

  ctx.restore()
}

// 3. Liquid goes around: sleek accelerating swirl + trailing orbiting pearls whipping left to start "Sozo".
function orbit(t){
  const u=clamp((t-2.76)/.80)
  const turn=ease(u,0,1)
  const bloom=Math.sin(Math.PI*clamp(u*1.04))**.95
  const ampX=35*bloom
  const ampY=26*bloom
  const theta=TAU*1.12*turn-.90*Math.PI
  const stretch=Math.sin(Math.PI*u)**1.15
  const cx=mix(-6,glyphInfo.glyphs[0].cx,turn**3)
  const cy=mix(0,glyphInfo.glyphs[0].cy,turn**3)

  const steps=96
  for(let i=0;i<=steps;i++){
    const f=i/steps
    const a=theta-4.65*f*stretch
    const ex=ampX*Math.cos(a)
    const ey=ampY*Math.sin(a)
    const tilt=-.24
    const x=cx+ex*Math.cos(tilt)-ey*Math.sin(tilt)
    const y=cy+ex*Math.sin(tilt)+ey*Math.cos(tilt)
    const r=mix(15.5,10.4,turn)-stretch*(4.5+8.6*f**.78)
    disc(x,y,r)
  }

  // Three distinct glistening droplets orbiting slightly outside the main comet arc.
  const dropEnv=Math.sin(Math.PI*clamp((u-.10)/.80))**1.1
  if(dropEnv>.02){
    for(let k=0;k<3;k++){
      const ang=theta-1.7-k*1.25
      const radBoost=1.34+k*.15
      const ex=ampX*radBoost*Math.cos(ang)
      const ey=ampY*radBoost*Math.sin(ang)
      const x=cx+ex*Math.cos(-.24)-ey*Math.sin(-.24)
      const y=cy+ex*Math.sin(-.24)+ey*Math.cos(-.24)
      disc(x,y,(3.9-k*.55)*dropEnv)
    }
  }
}

// 4. Much cooler liquid -> Sozo reveal:
// A sweeping wave whips left-to-right, arching satellite pearls leap overhead,
// real letterforms swell out of cohesive liquid beads in a staggered wave,
// stretched liquid bridges snap apart cleanly, and both "o" bubbles pop open sequentially!
function wordReveal(t){
  const start=3.52
  const g=glyphInfo.glyphs

  // Leading horizontal liquid whip shooting left->right across the baseline.
  const whipU=clamp((t-start)/.42)
  if(whipU<1){
    const headX=mix(g[0].cx,g[3].cx+12,easeOut(whipU))
    const tailX=mix(g[0].cx-6,g[3].cx-14,easeIn(whipU))
    const steps=30
    for(let i=0;i<=steps;i++){
      const f=i/steps
      const x=mix(tailX,headX,f)
      const y=Math.sin(f*Math.PI+whipU*4.8)*5.2*(1-whipU)
      const r=mix(3.4,10.6,f)*(1-.52*whipU)
      disc(x,y,r)
    }
  }

  // Twin graceful over-the-top droplet arcs leaping from S across to final o.
  const arcU=clamp((t-3.56)/.52)
  if(arcU>0 && arcU<1){
    const ax=mix(g[0].cx-4,g[3].cx+2,ease(arcU,0,1))
    const ay=-32*Math.sin(Math.PI*arcU)
    disc(ax,ay,5.0*Math.sin(Math.PI*arcU))
    const u2=clamp(arcU-.11)
    if(u2>0){
      disc(mix(g[0].cx-4,g[3].cx+2,ease(u2,0,1)),-30*Math.sin(Math.PI*u2),3.4*Math.sin(Math.PI*u2))
    }
    const u3=clamp(arcU-.22)
    if(u3>0){
      disc(mix(g[0].cx,g[2].cx+4,ease(u3,0,1)),-22*Math.sin(Math.PI*u3),2.4*Math.sin(Math.PI*u3))
    }
  }

  // Lower counter-arc droplet skimming beneath the baseline into the z.
  const lowU=clamp((t-3.64)/.44)
  if(lowU>0 && lowU<1){
    disc(mix(g[0].cx+4,g[2].cx+2,ease(lowU,0,1)),24*Math.sin(Math.PI*lowU),3.6*Math.sin(Math.PI*lowU))
  }

  // Per-letter metaball bloom -> spring settle into razor-sharp "Sozo".
  ctx.font=FONT
  if('letterSpacing' in ctx)ctx.letterSpacing=TRACKING
  for(let i=0;i<g.length;i++){
    const gl=g[i]
    const delay=i*.092
    const lt=t-(start+.05+delay)
    if(lt<-.02)continue

    const rise=easeOut4(lt/.36)
    const settle=springOut(clamp(lt/.62))
    const hop=Math.sin(Math.PI*clamp(lt/.32))*(i%2===0?-6.2:-4.2)
    const beadFade=1-ease(lt,.14,.42)

    // Cohesive liquid droplet rises on each glyph center.
    if(beadFade>.01){
      const br=mix(12.2,4.0,ease(lt,.02,.38))*beadFade
      disc(gl.cx,gl.cy+hop*.72,br)
    }

    // Playful tiny micro-splash popping off each letter and snapping back in by surface tension.
    const sp=clamp((lt-.02)/.40)
    if(sp>0 && sp<1){
      const dir=i%2===0?-1:1
      const dist=Math.sin(Math.PI*sp)*(12.5+i*1.6)
      disc(gl.cx+dir*dist*.52,gl.cy-Math.abs(dir)*dist-4.5,3.0*Math.sin(Math.PI*sp))
    }

    // Real glyph swells straight out of its liquid bead with an elastic bounce.
    if(lt>0){
      const scX=mix(.44,1,settle)
      const scY=mix(.36,1,settle)*(1+Math.sin(Math.PI*clamp(lt/.38))*.09)
      const oy=hop*.62+3.4*(1-rise)
      ctx.save()
      ctx.translate(gl.cx,gl.cy+oy)
      ctx.scale(scX,scY)
      ctx.translate(-gl.cx,-gl.cy)
      ctx.fillText(gl.ch,gl.x,glyphInfo.baseY)
      ctx.restore()
    }
  }
}

// Smooth metaball composite only during liquid joins; resting geometry & final type use crisp native AA.
function composite(radius,thresh=104){
  screenCtx.clearRect(0,0,output.width,output.height)
  if(radius<.08 || !('filter' in blurCtx)){
    screenCtx.drawImage(layer,0,0);return
  }
  blurCtx.clearRect(0,0,soft.width,soft.height)
  blurCtx.filter='blur('+radius*scale+'px)'
  blurCtx.drawImage(layer,0,0)
  blurCtx.filter='none'
  const pixels=blurCtx.getImageData(0,0,soft.width,soft.height)
  const data=pixels.data
  const gain=1+Math.min(radius*scale,13)
  for(let i=3;i<data.length;i+=4)data[i]=(data[i]-thresh)*gain+thresh
  blurCtx.putImageData(pixels,0,0)
  screenCtx.drawImage(soft,0,0)
}

function render(t){
  ctx.setTransform(scale,0,0,scale,W*scale/2,H*scale/2)
  ctx.clearRect(-W/2,-H/2,W,H)
  ctx.fillStyle='#fff'

  if(t<1.31)parcel(t)
  if(t>=.90 && t<2.78)truck(t)
  if(t>=2.76 && t<3.56)orbit(t)
  if(t>=3.50)wordReveal(t)

  // Engage liquid metaball blur strictly during truck->orbit->Sozo transitions.
  const liquidIn=ease(t,2.52,2.78)
  const liquidOut=1-ease(t,4.02,4.44)
  const blur=2.85*liquidIn*liquidOut+.95*Math.sin(Math.PI*ease(t,3.52,4.24))*liquidOut
  // Raise threshold gradually as letters separate so bridges snap crisp and both "o"s pop clean.
  const thresh=mix(104,134,ease(t,3.88,4.34))
  composite(blur,thresh)
}

// The final frame stays still until the native session check has settled.
// Use the measured centre of the last "o" so the opening tracks the actual
// font, including devices where the letter spacing API isn't available.
let entering=false
window.enterSozo=function(duration){
  if(entering)return
  entering=true
  cancelAnimationFrame(request)
  const last=glyphInfo.glyphs[3]
  const w=innerWidth,h=innerHeight,density=Math.min(2,devicePixelRatio)
  const cover=Math.hypot(w,h)/2+2
  output.width=Math.ceil(w*density)
  output.height=Math.ceil(h*density)
  output.style.width='100%'
  output.style.height='100%'
  document.body.style.background='transparent'
  const g=screenCtx
  g.setTransform(output.width/w,0,0,output.height/h,0,0)
  let start
  function frame(now){
    start??=now
    const u=clamp((now-start)/duration)
    const push=ease(u,.12,.83)
    const zoom=1-.065*ease(u,0,.14)+1.85*push
    const x=w/2+last.cx*(1-push)
    const y=h/2+last.cy*(1-push)
    const radius=cover*ease(u,.16,1)**1.65
    g.fillStyle='${color}'
    g.fillRect(0,0,w,h)
    g.save()
    g.globalAlpha=1-ease(u,.21,.52)
    g.drawImage(layer,x-(W/2+last.cx)*zoom,y-(H/2+last.cy)*zoom,W*zoom,H*zoom)
    g.restore()
    if(radius>0){
      g.save()
      // Carry the white edge of the letter outwards, then soften it away.
      const rim=ease(u,.23,.33)*(1-ease(u,.38,.86))
      if(rim>0){
        g.fillStyle='rgba(255,255,255,'+rim+')'
        g.beginPath();g.arc(x,y,radius+6*rim,0,TAU);g.fill()
      }
      g.globalCompositeOperation='destination-out'
      g.beginPath();g.arc(x,y,radius,0,TAU);g.fillStyle='#fff';g.fill()
      g.restore()
    }
    if(u<1)request=requestAnimationFrame(frame)
    else window.ReactNativeWebView.postMessage("revealed")
  }
  frame(performance.now())
}
function finish(){window.ReactNativeWebView.postMessage("finished")}
window.onerror=()=>window.ReactNativeWebView.postMessage("failed")
function replay(){
  cancelAnimationFrame(request)
  let start
  function step(now){
    start??=now
    const t=(now-start)/1000
    render(Math.min(t,total))
    if(t<total)request=requestAnimationFrame(step)
    else finish()
  }
  request=requestAnimationFrame(step)
}

// Keep the native parcel visible until the first canvas frame has painted.
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
render(reduced?total:0)
requestAnimationFrame(()=>requestAnimationFrame(()=>{
  window.ReactNativeWebView.postMessage("painted")
  if(reduced)setTimeout(()=>window.ReactNativeWebView.postMessage("still"),400)
  else replay()
}))
</script></html>
`;
