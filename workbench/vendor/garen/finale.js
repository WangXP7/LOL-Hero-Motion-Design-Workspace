// Victory rises in two distinct beats: a fast upward cut and a weighty landing.
// Death transfers weight from heels to knees, then the head and sword settle.
const finaleTracks={
 victory:[
   K(0),
   K(.16,-22,33,1,6,121,108,21,65,48,-.11,14,.15),
   K(.325,-28,88,11,16,131,92,15,39,16,-.08,39,.30),
   K(.405,-21,59,4,7,149,127,-7,41,0,-.17,58,.44,.21),
   K(.50,0,-3,-8,-11,177,181,-71,45,-9,-.32,64,.76,.75,46),
   K(.605,8,-16,-10,-18,209,245,-109,43,-17,-.30,55,1.03,1,98),
   K(.715,13,-7,-8,-17,199,252,-118,45,-13,-.22,65,1.05,.99,70),
   K(.835,19,78,-2,-6,183,242,-125,42,14,-.06,81,.78,.83),
   K(.925,19,45,-5,-11,191,249,-122,50,28,-.08,76,.55,.86),
   K(1.128,13,-10,-9,-16,212,257,-107,48,10,-.22,65,.70,.98),
   K(1.42,11,0,-7,-13,207,252,-112,49,8,-.26,62,.62,.46),
   K(1.835,10,-4,-6,-10,205,249,-113,55,14,-.26,61,.39),
   K(2.005,3,5,-4,-6,191,230,-126,51,15,-.30,65,.35),
   K(2.205,-11,45,-3,4,177,194,-136,44,-5,-.37,71,.50),
   K(2.35,6,20,2,0,148,131,-65,54,16,-.07,69,.74),
   K(2.535,39,60,12,10,93,46,15,87,62,.55,68,.89),
   K(2.645,24,49,8,7,93,54,17,93,84,.45,49,.67),
   K(2.88,0,6,0,-1,112,94,18,80,72,.04,9,.22),
   K(3.052,-3,-4,-1,-1,118,103,20,78,66,-.02,0,.06),
   K(3.2)
 ],
 death:[
   K(0),
   K(.052,-22,6,-6,-4,127,94,16,68,47,-.08,8,.19),
   K(.161,-124,32,-27,-27,158,73,-8,25,-23,-.62,47,.77,.97,23),
   K(.235,-141,68,-24,-18,166,83,-1,25,-34,-.65,55,.94,.90),
   K(.392,-90,93,-4,10,140,96,19,40,17,-.12,59,.59,.42),
   K(.545,-58,55,4,6,116,98,16,70,54,.14,62,.31),
   K(.722,-33,80,14,14,103,75,13,67,49,.29,68,.18),
   K(.908,-12,166,29,28,113,58,10,57,44,.35,84,.26),
   K(1.016,-19,148,23,18,117,64,11,54,39,.29,80,.15),
   K(1.205,-10,170,35,31,111,57,9,55,41,.36,83,.09),
   K(1.39,-3,178,39,34,108,55,9,52,40,.39,82,.025),
   K(1.80,2,183,41,36,108,53,8,51,39,.39,82,0),
   K(2.2,2,183,41,36,108,53,8,51,39,.39,82,0)
 ]
}
function finalePose(id,t,s){
 if(id==='victory'){
   s.blink=max(pulse(t,.302,.095),pulse(t,.843,.073),pulse(t,2.56,.076))
   s.air=4*sin(t*8.35)*bump(t,.8,1.16,1.95,2.5)
 }else if(id==='death'){
   s.blink=max(bump(t,.028,.125,.22,.385),.34*bump(t,.33,.48,.65,.88),ease(t,.70,.91))
   s.air=8*ease(t,.7,.91)
   s.fade=1-ease(t,1.28,1.807)
   // Let the wrist and point make contact on the same plane while he sinks.
   const f=arm(s).f
   const lie=Math.asin(cl((1163-f[1])/815,-.5,.7))/R
   s.blade=mix(s.blade,lie,bump(t,.32,.414,.425,.58)*.87+ease(t,.63,.879))
 }
 return s
}
// The gold laurel opens along an ellipse, leaf by leaf; it is independent
// of the torso and never becomes part of the costume.
function finaleLaurel(t,x) {
 const a=bump(t,.78,1.10,1.99,2.34)
 if(a<=0)return ''
 const open=ease(t,.79,1.25),fall=ease(t,2.00,2.34)
 const stem=pathD('M126 228C278 170 374 -10 241 -151Q281 -91 293 -39C314 62 233 171 126 228Z','#cd741c')+
   pathD('M139 221C285 149 351 -22 247 -140Q305 -52 291 22C274 128 196 181 139 221Z','#ffd546')
 const leaf=pathD('M0 0Q-24 -8 -18 -54Q-3 -41 1 -23L0 -35Q8 -23 0 0Z','#f3a31c',1.7,'#cf7917')+
  pathD('M0 0Q-14 -21 -16 -51Q4 -31 0 0Z','#ffe466')+
  pathD('M-14 -45L-3 -20L-6 -34Z','#fffbce')
 let side=group(stem,'',.91*open)
 for(let i=0;i<9;i++){
  const angle=(56-i*11.1)*R, r=299, p=ease(t,.8+i*.033,1.035+i*.033)
  if(p<=0)continue
  const bx=r*cos(angle),by=244*sin(angle), tilt=angle/R+6
  const shape=.86+.19*sin(i*.51)
  side+=group(leaf,T(bx,by)+rot(tilt-37+16*(1-p))+S(p*shape),p)
  if(i<8)side+=group(leaf,T(bx+3,by-6)+rot(tilt+39-18*(1-p))+S(-p*shape,p*shape*1.1),p)
 }
 side+=group(leaf,T(258,-129)+rot(-28)+S(1,.89),open)
 const d=mix(.84,1,open)-.08*fall
 return group(group(side,S(d,1))+group(side,S(-d,1)),T(x,304+46*(1-open)+33*fall),a)
}
function finaleArc(t,start,end,tail) {
 if(t<=start||t>=end+tail)return ''
 // Derive the changing radius from the same camera, grip and projection as the sword.
 const edge=p=>{
   const q=pose('victory',p), hand=arm(q), cam=camera('victory',p,q), tip=weapon(q,hand,'victory',p).tip
   return [cam.x+cam.scale*(tip[0]-663),cam.y+cam.scale*(tip[1]-1175),cam.x+cam.scale*(hand.f[0]-663),cam.y+cam.scale*(hand.f[1]-1175)]
 }
 const begin=max(start,t-tail),last=min(t,end)
 const points=[]
 for(let i=0;i<=18;i++){
   const f=i/18,[x,y,gx,gy]=edge(mix(begin,last,f))
   points.push([x,y,(gx-x)*sin(f*PI),(gy-y)*sin(f*PI)])
 }
 const ribbon=(off,w,col,alpha)=>{
   const pointsAt=d=>points.map(([x,y,dx,dy])=>fmt(x+dx*d)+' '+fmt(y+dy*d))
   return pathD('M'+pointsAt(off).join('L')+'L'+pointsAt(w).reverse().join('L')+'Z',col,0,'none',alpha)
 }
 return group(ribbon(-.045,.22,'#ffc12e',.23)+ribbon(-.012,.105,'#ef9414',.86)+ribbon(0,.056,'#fff5a2',1)+
  ribbon(-.045,-.034,'#f5ad22',.87)+ribbon(.136,.154,'#4b62d4',.67),'',bump(t,start,start+.033,end,end+tail))
}
function finaleGround(t,x,start,strength) {
 const z=cl((t-start)/.45)
 if(z<=0||z>=1)return ''
 const d=1-(1-z)**3
 const dust=pathD('M2 1Q31 -2 53 -17L48 -8L79 -27L69 -11L111 -18L99 -12L140 -12Q107 5 65 6Z','#e8b965')+
   pathD('M9 1Q60 -5 93 -14L71 -4L120 -9Q70 4 9 1Z','#fff3af')+
   pathD('M62 -19L101 -38L96 -30ZM101 -18L137 -27L126 -20Z','#ec9c21')
 const ring=pathD('M-195 0C-168 42 157 53 195 0C149 40 -135 34 -195 0Z','#f6bd55')+
   pathD('M-183 4Q-88 50 114 24L48 33Q-120 38 -183 4Z','#fffac8')
 let p=group(ring,T(x,543)+S(d*strength,d),1-z*z)
 for(const h of [-1,1]){
  p+=group(dust,T(x+h*(55+65*d),545)+S(h*d*strength,(1-z)*strength),sin(PI*pow(z,.64)))
 }
 return p
}
function finaleFX(id,t,s,a) {
 let back='',front=''
 const x=a.cam.x,[gx,gy]=a.grip,[tx,ty]=a.tip
 if(id==='victory'){
   const glow=bump(t,.42,.62,1.49,2.28), flare=bump(t,.90,1.105,1.22,1.72)
   if(glow>0){
    back+=disc(x,360,309,300,'url(#solar)',.45*glow)
    let rays=''
    for(let i=0;i<15;i++){
      const ang=11.1*i-77, len=203+51*cos(i*13.4)+53*flare
      rays+=group(pathD('M0 -54L-11 -153L2 -306L8 -137Z',i%3===0?'#fed353':'#ffbe36'),rot(ang)+S(1,len/274),.11+.14*flare)
    }
    back+=group(rays,T(x,365)+rot(4.2*sin(t*4.3)),glow)
    const bladeFlash=bump(t,.445,.577,.654,.94)+bump(t,.923,1.125,1.28,1.65)
    if(bladeFlash>0) {
      const place=t<.93?ease(t,.45,.583):ease(t,.955,1.12)
      front+=shimmer(mix(gx,tx,place),mix(gy,ty,place),bladeFlash*(.65+(t<.93?.24:.62)*place))
      front+=shimmer(mix(gx,tx,.25),mix(gy,ty,.25),bladeFlash*.55)
    }
    front+=burst(tx,ty,(t-.60)/.39,.28)+burst(tx,ty,(t-1.115)/.52,.43)
   }
   back+=finaleLaurel(t,x+11)+finaleArc(t,.355,.603,.134)+finaleArc(t,2.215,2.53,.145)
   back+=finaleGround(t,x,.816,1.12)
   if(t>.57&&t<2.67) {
     // Paper strips and foil flutter around (not over) the head.
     for(let j=0;j<41;j++){
       const z=cl((t-(j%3===1?.57:1.03)-.031*(j%8))/(.94+(j*31%83)*.008))
       if(z<=0||z>=1)continue
       const sign=j%2?1:-1,dx=sign*(128+(j*127%180)*sin(z*PI*.7)+68*z)+17*sin(5*z+j)
       const yy=460-4*z*(1-z)*(185+(j*83%190))-77*z+178*z*z*z
       const piece=pathD('M-4 -9Q2 -5 5 -9L3 6L-4 9Z',j%4===0?'#4567e3':j%3===0?'#ec8d12':'#ffcc39')+
           pathD('M-4 -8L2 -5L-3 4Z','#fffdd6',0,'none',.68)
       const shard=group(piece,T(x+dx,yy)+rot(j*107+230*z*sign)+S(.90*cos(j+13*z),.68+.26*sin(j*14)),bump(z,0,.15,.61,1))
       if(j%5===0&&abs(dx)>206)front+=shard
       else back+=shard
     }
     for(let i=0;i<9;i++){
       const z=pulse(t,1.02+.121*i,.19)
       if(z>0)back+=shimmer(x+(i%2?1:-1)*(227+94*sin(35.9*i)),105+i*37,z*.82,z)
     }
   }
   if(t>2.27&&t<2.73)front+=shimmer(tx,ty,.82*pulse(t,2.516,.154))
 }
 if(id==='death'){
   // The chest plate takes the flash. A second impact is confined to the sword point.
   const center=torsoPoint(s,802,640)
   const cx=x+(center[0]-663)*a.cam.scale,cy=a.cam.y+(center[1]-1175)*a.cam.scale
   if(t<.55){
    const hit=bump(t,.022,.075,.106,.244)
    front+=burst(cx,cy,(t-.054)/.42,.84)
    front+=group(pathD('M-122 -16L-20 -10L-64 -70L-7 -23L14 -114L16 -21L94 -62L26 -7L120 13L23 11L49 64L6 23L-10 73L-12 12Z','#ffbf32')+
        pathD('M-78 -9L-12 -8L8 -53L9 -11L64 -32L14 -1L64 10L7 10L-6 40L-10 4Z','#fffabe'),
        T(cx,cy)+rot(-9)+S(hit),hit*.92)
   }
   front+=burst(544,539,(t-.39)/.33,.41,1)+burst(692,539,(t-.887)/.34,.47,1)
   back+=finaleGround(t,x,.89,.88)
   const disperse=bump(t,1.146,1.475,1.709,2.185)
   if(disperse>0){
     const k=ease(t,1.25,1.87)
     back+=disc(x+58,434-61*k,215,181,'url(#solar)',disperse*.68)
     const shard=pathD('M-8 -9L6 -5L10 2L-3 12L-10 4Z','#3453bb',1.4,'#272b65')+
       pathD('M-7 -8L6 -4L-3 10Z','#8ebcff')+pathD('M-7 -8L6 -4L-8 4Z','#fff5b2')
     const gold=pathD('M-4 -11L6 -3L5 7L-3 10L-7 2Z','#ed9a20',1.2,'#b26921')+
       pathD('M-4 -10L6 -3L-2 8L-6 2Z','#ffdb66')+pathD('M-4 -10L2 -4L-6 2Z','#fffeca')
     const ivory=pathD('M-4 -12L6 -1L-5 11L-7 6Z','#9385bc',1.1,'#5e4c88')+
       pathD('M-4 -11L6 -1L-5 5Z','#fbfaff')
     // Each fragment drifts out of its own painted region: cloak, face, chest, sword.
     for(let j=0;j<62;j++){
       const p=j%7===0?3:j%3,r=(j*17%61)/61,q=(j*47%53)/53
       const z=cl((t-1.16-.27*q-(p===0?0:.055))/(.51+.195*r))
       if(z<=0||z>=1)continue
       const ax=[x-175+189*r,x+44+141*r,x-40+143*r,mix(gx,tx,r)][p]
       const ay=[369+100*q,273+110*q,389+134*q,mix(gy,ty,r)][p]
       const xx=ax+z*((r-.5)*186-26)+22*sin(j+z*7)*z
       const yy=ay-(77+166*q)*pow(z,1.57)-24*sin(z*PI)
       const scale=(.42+.76*q)*bump(z,.005,.26,.54,.995)
       const alpha=bump(z,.0,.22,.53,.99)*disperse
       const piece=group(p===0?shard:p===1||j%2?gold:ivory,T(xx,yy)+rot(j*62+z*191*(j%2?1:-1))+S(scale,scale*(1+.48*z)),alpha)
       if(j%3!==0)front+=piece
       else back+=piece
       if(j%8===0&&z>.32)front+=shimmer(xx,yy,.43*pulse(z,.63,.26),alpha)
     }
     const wave=bump(t,1.16,1.36,1.49,1.83)
     front+=shimmer(cx,cy,1.8*wave,wave)+shimmer(gx,gy,.87*wave,disperse)
     const crest=part('ar-wing-badge').replace(/ id="[^"]+"/g,'')
     const w=ease(t,1.31,2.16)
     const key=bump(t,1.35,1.665,1.80,2.155)
     if(key>0) front+=group(pivot(crest,cx-50*w,cy-145*w,18*(1-w),813,630,.36+.25*key,.36+.25*key),'',key)
     if(key>0)front+=shimmer(cx-50*w,cy-145*w,1.32*pulse(t,1.918,.19),key)
   }
 }
 return {back,front}
}
