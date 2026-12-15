// The large dial splits into two segmented pauldrons when the storm opens.
// This remains part of the silhouette with the particle switch turned off.
const solarMantle=(()=>{
 const fin=P('M-11 23Q13 -64 105 -72L93 -42L112 -47Q89 12 50 28L57 41L-6 48Z',nightSilk,4.3)+
  P('M-7 11Q22 -61 102 -70L64 -21L99 -38L74 -11L87 -15L48 18L7 29Z',brass,3)+
  P('M7 7Q29 -45 90 -63L57 -27L62 -40Z',lapis,2.2)+P('M24 -20Q52 -50 85 -59L45 -36Z',silver)+
  P('M60 -18L91 -32L67 -5L78 -10L47 14L27 12Z',lapis,2.2)+
  P('M34 6L78 -24L62 -9Z',silver)+L('M-6 30Q51 46 95 -25',brass,4.6)+
  P('M15 -11L60 -36L54 -16L71 -18L44 11L6 20Z',brass,3)+
  G(41,-5,22,clasp,.93);
 return s=>{
  if(!s.power)return '';
  let a='';
  for (const side of [-1,1]){
   const x=s.chest[0]+side*67+s.twist*(side<0?40:-16),y=s.chest[1]-2+s.tilt*.5*side;
   const b=sin(s.phase+.3*side);
   const turn=s.tilt*.5+side*(10*b+12*s.grit-9*s.burst);
   const f=.32+.68*s.power;
   a+=G(x,y,turn,fin,side*f,f,s.power);
   if(s.effects)a+=G(...polar([x,y],134*f,turn+(side<0?213:-33)),22,E(0,0,49,49,'url(#light)',.67)+spark,.78+.13*b,.78+.13*b,s.power);
  }
  return a;
 };
})();
function giantFx(s){
 const {id,t}=s;
 let back='',front='';
 const gold='#ffe39c',ivory='#fffadd',violet='#b389ff',pale='#efdfff';
 const twist=(x,y,a,f)=>G(x,y,a,E(0,0,64,64,'url(#dialHaze)',.8)+spark,f);
 const oval=(x,y,r,k,c,w,opacity)=>G(x,y,0,'<circle r="'+n(r)+'" fill="none" stroke="'+c+'" stroke-width="'+n(w)+'"/>',1,k,opacity);
 if(id==='morph'){
  back+=flecks((t-.62)/.79,0,0,26,245,140);
 }else if(id==='land'){
  back+=flecks((t-.58)/.52,0,0,14,159,44);
  const u=at(t,.02,.91);
  if(u>0&&u<1){
   for(let i=0;i<26;i++){
    const a=i*2.4+u*3.2,r=(1-u)*(157+143*abs(sin(i*4.83)));
    const [x,y]=s.rod.head;
    const p=[(1-u)*r*cos(a)+u*x,blend(-185-180*abs(sin(i*2.1)),y,u)+.17*r*sin(a)];
    back+=twist(...p,i*18+u*48,.52*sin(PI*u));
   }
  }
 }else if(id==='guard'){
  const a=TAU*t/timing.guard,fade=wave(t,0,.36,2.04,timing.guard);
  if(!fade)return [back,front];
  for(let i=0;i<12;i++){
   const f=(t/timing.guard+i/12)%1,r=200*(1-f),q=a+i*2.5;
   back+=twist(s.rod.head[0]+r*.8*cos(q),s.rod.head[1]+r*sin(q),12*i+q/D,.54*fade*sin(f*PI));
  }
 }else if(id==='recast'){
  const wind=wave(t,.08,.515,.617,.777),u=sat((t-.607)/.85);
  if(wind>0){
   const [x,y]=s.right;
   back+=E(x,y,144,144,'url(#dialHaze)',wind);
   for(let i=0;i<17;i++){
    const a=i*2.4+t*3.6,f=(1.2*t+i*.618)%1,r=207*(1-f);
    back+=twist(x+r*cos(a),y+r*sin(a),i*53,.82*wind*sin(f*PI));
   }
   front+=G(x,y,t*156,E(0,0,52,52,'url(#dialFire)')+clasp,1.3*wind);
  }
  if(u>0&&u<1){
   const k=1-(1-u)**3,v=1-at(u,.25,1);
   const x=36,y=-214;
   let spokes='';
   for(let i=0;i<24;i++){
    const f=(i%3===0?1:.6)*sin(PI*sqrt(u));
    const shape=P('M-12 0Q-9 -58 0 -159Q6 -82 12 0L0 28Z',i%3?gold:ivory)+
     P('M-4 -26L0 -108L4 -26L0 20Z','#fff9db');
    spokes+=G(0,0,i*15+23*k,G(0,-106-121*k,0,shape,1.13*f,f));
   }
   back+=G(x,y,0,spokes,1,.56,v)+E(x,y,410,249,'url(#dialFire)',.87*v);
   back+=oval(x,y,87+306*k,.55,ivory,9-6*k,v)+oval(x,y,99+279*k,.55,gold,3,v);
   for(let i=0;i<22;i++){
    const a=i*.2856+.11,r=52+327*k;
    back+=G(x+r*cos(a),y+r*.54*sin(a),a/D,stellate,.89*v,.89*v);
   }
   front+=flash(224,-224,t-.66,1.22);
   front+=G(22,-64,0,P('M-385 -17C-339 35 -101 81 219 40Q364 12 383 -21C362 42 230 54 130 62Q-301 87 -385 -17Z',ivory,3,gold),k,k,v);
   front+=flecks(u,0,-15,36,342,86,true);
  }
 }else if(id.startsWith('giant')){
  const first=id==='giant1',second=id==='giant2',hit=first?.881:second?.796:.803;
  const begin=first?.694:second?.541:.57;
  const amount=wave(t,begin,hit-.069,hit+.039,hit+.23);
  if(amount>0){
   // Sample the same projected motion that positions the staff, including
   // foreshortening. Offset the two sides along each local normal.
   const points=[],steps=28;
   for(let j=0;j<=steps;j++){
    const until=min(hit+(first?.013:.058),t);
    const tm=blend(max(begin,until-.24),until,j/steps);
    const a=giantPose(id,tm);
    points.push(a.rod.head);
   }
   const stroke=(offset,w,c,k)=>{
    let l=[],r=[];
    for(let i=0;i<=steps;i++){
     const p=points[i],a=points[max(0,i-1)],b=points[min(steps,i+1)],u=i/steps;
     const ang=atan2(b[1]-a[1],b[0]-a[0])/D+90;
     const wi=w*sin(PI*u)**.83;
     l.push(pt(polar(p,offset*at(u,0,.2)+wi,ang)));r.unshift(pt(polar(p,offset*at(u,0,.2)-wi,ang)));
    }
    return P('M'+l.concat(r).join('L')+'Z',c,0,ink,k*amount);
   };
   back+=stroke(0,46,'url(#dialMist)',.93)+stroke(3,27,pale,.91)+stroke(-3,14,gold,.95)
    +stroke(-2,7,ivory,.99)+stroke(51,3.5,violet,.85)+stroke(-52,4,gold,.95);
   for(let j=3;j<steps;j+=5)back+=twist(...points[j],j*23,.53*amount);
  }
  const age=s.sinceImpact===undefined?t-hit:s.sinceImpact*1.5;
  if(age>=0&&age<.665){
   const u=age/.665,k=1-(1-u)**3,fade=1-at(u,.22,.96);
   if(first){
    const x=344;
    back+=oval(x,-5,19+101*k,.29,ivory,6,fade)+oval(x,-4,14+103*k,.26,gold,3,fade);
    for(let i=0;i<13;i++){
     const r=i*TAU/13;
     const d=-43-125*abs(sin(9.13*i));
     back+=G(x-6+k*(54*cos(r)-32),-9+8*sin(r),23*cos(r)-12,
     P('M-16 1L-8 -38L-2 -22L0 '+n(d)+'L13 0Z',i%3?gold:pale,1,ivory),k,1.09*sin(PI*sqrt(u)),fade);
    }
    front+=flecks(u,x-16,-1,24,99,115,true)+flash(361,-20,age,.7);
   }else if(second){
    back+=G(18,-180,3,P('M-344 -56C-355 31 -115 111 228 54Q397 26 409 -41C434 79 139 114 -113 90Q-321 55 -344 -56Z',gold,2,ivory),.74+.26*k,.97,fade);
    front+=flash(375,-178,age,.63,true);
    for(let j=0;j<11;j++)back+=twist(270+114*k+36*cos(j*7),-156+(k+.2)*91*sin(j*4),42*j,.7*fade);
   }else{
    const x=311;
    back+=G(x,-4,0,P('M-42 0Q39 -206 -98 -482Q19 -366 26 -185L53 -243Q42 -100 -12 0Z','url(#dialMist)',3,ivory)+P('M-34 0Q21 -214 -66 -411Q26 -259 -2 -130Z',gold),1,.51+.49*k,fade);
    front+=flash(306,-357,age,.78);
    for(let j=0;j<15;j++)back+=twist(285+74*sin(4.7*j),-51-k*(195+235*abs(cos(13*j))),23*j,.49*fade);
   }
  }
 }
 return [back,front];
}
