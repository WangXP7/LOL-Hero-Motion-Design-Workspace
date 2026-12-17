// 同一画布内 x 向右，y 向下，正角度顺时针。全部时间按秒传入。
const Motion = (() => {
  const rad=Math.PI/180, clamp=x=>Math.min(1,Math.max(0,x))
  const smooth=x=>{const u=clamp(x);return u*u*(3-2*u)}
  const mix=(a,b,u)=>a+(b-a)*u
  const vec=([x,y],angle,length)=>[x+Math.cos(angle*rad)*length,y+Math.sin(angle*rad)*length]
  const length=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])
  const angle=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])/rad
  const text=p=>p.map(n=>+n.toFixed(5)).join(' ')
  const T=p=>'translate('+text(p)+') ', R=a=>'rotate('+text([a])+') ', S=(x,y=x)=>'scale('+text([x,y])+') '
  const group=(body,transform='',opacity=1)=>!body||opacity<=0?'':'<g transform="'+transform+'" opacity="'+clamp(opacity)+'">'+body+'</g>'
  const place=(body,anchor,at,deg=0,sx=1,sy=sx)=>group(body,T(at)+R(deg)+S(sx,sy)+T([-anchor[0],-anchor[1]]))
  // 沿原线段方向缩放，保留垂直于线段的厚度。
  function bone(body,a,b,u,v){
    if(!length(a,b))throw Error('原始骨段两点重合')
    return group(body,T(u)+R(angle(u,v))+S(length(u,v)/length(a,b),1)+R(-angle(a,b))+T([-a[0],-a[1]]))
  }
  function ik(root,goal,a,b,side=1){
    if(!(a>0&&b>0))throw Error('骨长应为正')
    const d=length(root,goal), r=Math.max(1e-6,Math.abs(a-b),Math.min(d,a+b))
    const phi=angle(root,goal), c=(a*a+r*r-b*b)/(2*a*r)
    const theta=Math.acos(Math.min(1,Math.max(-1,c)))/rad
    return {joint:vec(root,phi+(side<0?-theta:theta),a),end:vec(root,phi,r),error:Math.abs(r-d)}
  }
  // 每行 [秒, 变量1, 变量2, ...]。连续的角度先展开，避免跨 ±180° 折返。
  function track(keys){
    if(!keys.length||keys.some((k,i)=>k.length!==keys[0].length||k.length<2||!k.every(Number.isFinite)||(i>0&&k[0]<=keys[i-1][0])))throw Error('时间需递增，各行字段数相等且有限')
    const last=keys.length-1
    const slope=(i,j)=>{
      if(i<=0||i>=last)return 0
      const a=keys[i-1],b=keys[i],c=keys[i+1]
      const l=(b[j]-a[j])/(b[0]-a[0]),r=(c[j]-b[j])/(c[0]-b[0])
      return l*r<=0?0:2*l*r/(l+r)
    }
    return t=>{
      if(t<=keys[0][0])return keys[0].slice(1)
      if(t>=keys[last][0])return keys[last].slice(1)
      const i=keys.findIndex(k=>k[0]>t),a=keys[i-1],b=keys[i],dt=b[0]-a[0],u=(t-a[0])/dt
      return a.slice(1).map((x,j)=>{j++
        return mix(x,b[j],smooth(u))+dt*u*(1-u)*((1-u)*slope(i-1,j)-u*slope(i,j))
      })
    }
  }
  // cycle 是同一只脚两次落地之间的秒数。x 相对步幅中心，lift 是向上抬脚量。
  function step(t,cycle,near,stride,height){
    if(!(cycle>0))throw Error('步态周期应为正')
    const phase=2*((t/cycle+(near ? 0.5 : 0))%1+1)%2,swing=phase>=1,u=phase%1
    const travel=swing?u*(u*(6-4*u)-1):1-u
    return {x:stride*(travel-.5),lift:swing?height*Math.sin(Math.PI*u)**2:0,
      roll:swing?16+10*smooth(u/.22)-38*smooth((u-.22)/.60):-12*(1-smooth(u/.2))+16*smooth((u-.7)/.3),
      arm:-Math.cos(Math.PI*phase),contact:!swing}
  }
  const crossed=(list,from,to)=>list.filter(e=>e.time>from&&e.time<=to)
  return {rad,clamp,smooth,mix,vec,length,angle,T,R,S,group,place,bone,ik,track,step,crossed}
})()
