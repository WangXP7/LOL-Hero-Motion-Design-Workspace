// A celestial dial, a rising current of golden sand and the advancing rim of a storm.
// All paths and particle lifetimes are functions of the clip clock. Seeking is deterministic.
stage.querySelector('defs').innerHTML+=[
 glowGrad('dialHalo',[[0,'ffe9a4',.91],[.53,'ffba63',.64],[.74,'df88cb',.46],[1,'955aff',0]]),
 glowGrad('dialFire',[[0,'fffbed',1],[.09,'ffefb3',.95],[.24,'ffd25e',.68],[.58,'ff8f34',.23],[1,'ff6e2d',0]]),
 glowGrad('dialHaze',[[0,'f6e4ff',1],[.22,'efbeff',.71],[.49,'b36cff',.43],[1,'7634fb',0]]),
 lineGrad('dialDust','fdf5bb ffaf43 ee7b39 9c51d9',.38),
 lineGrad('dialMist','ffdbc4 e19dff a770ff 604cdc',.11)
].join('');
function stormAura(s){
 const {t,power:p,burst:b}=s;
 if(!p)return ['',''];
 const gold='#ffcf6d',white='#fff7ce',lilac='#e0c3ff',fire='url(#dialFire)',haze='url(#dialHaze)';
 const rawTime=s.cycle??(s.id==='morph'?t/1.6-1:t/timing[s.id]);
 const z=rawTime-Math.floor(rawTime),turn=z*TAU, tick=z;
 const cycle=x=>x-Math.floor(x);
 const shine=(color,r)=>P('M0 -19L3 -3L13 0L3 3L0 19L-3 3L-13 0L-3 -3Z',color)
   +L('M-8 -8L8 8M-8 8L8 -8',color,1,.8)+E(0,0,26,26,r,.74);
 const sun=shine(white,fire),moon=shine('#faf3ff',haze);
 const ring=(r,c,w,a=1)=>'<circle r="'+n(r)+'" fill="none" stroke="'+c+'" stroke-width="'+n(w)+'"'+op(a)+'/>';
 const arc=(r,f,g)=>'M'+pt(polar([0,0],r,f))+'A'+[r,r,0,0,1,...polar([0,0],r,g)].map(n).join(' ');
 let back=E(0,-265,373,292,'url(#dialHalo)',.83+.12*b),front='';
 // The dial unfolds behind the head. The stars rotate at a different speed from the gold ticks.
 const hour=-4-90*z;
 let dial=ring(231,gold,1.35,.65)+ring(215,white,.85,.54);
 let marks='',quads='';
 for(let i=0;i<72;i++){
  const k=i*5;
  if(i%6===0){
   quads+=G(0,0,k,P('M0 -243L5 -231L0 -215L-5 -231Z',gold,1,white,.76)+P('M0 -238L2 -231L0 -220L-2 -231Z','#7d4472'));
  }else marks+='M'+pt(polar([0,0],230,k))+'L'+pt(polar([0,0],i%3?226:220,k));
 }
 for(let i=0;i<4;i++)quads+=L(arc(242,8+i*90,82+i*90),gold,2.2,.63)+L(arc(245,25+i*90,65+i*90),white,1,.5);
 dial+=G(0,0,hour,L(marks,white,1.6,.58)+quads);
 let stars='';
 for(let i=0;i<6;i++){
  const a=i*60;
  stars+=L(arc(260,a+5,a+55),lilac,1.1,.57)
     +G(0,0,a,G(0,-260,0,i%2?moon:sun,i%2?.7:1.04));
 }
 const scale=.83+.17*p+.016*b;
 back+=G(0,-263,0,dial+G(0,0,120*z-12,stars),scale,scale,.86);
 // A foreshortened wheel of light underfoot. Successive waves expand and dissolve.
 let ticks='';
 for(let i=0;i<48;i++)ticks+=G(0,0,7.5*i,i%4===0?
   P('M0 -335L8 -310L0 -285L-8 -310Z',white,1.5,gold):
   P('M0 -318L2 -304L0 -299L-2 -304Z',gold));
 let floor=E(0,-5,385,78,fire,.61)+E(0,1,338,57,haze,.65);
 floor+=G(0,0,0,ring(319,gold,3,.92)+ring(297,lilac,2,.92)+ring(272,white,1.4,.73)+G(0,0,90*z,ticks),1,.187);
 for(let i=0;i<2;i++){
  const f=cycle(tick+i*.5),k=sin(PI*f);
  floor+=G(0,0,0,ring(179+204*f,gold,2+6*k,k*.54),1,.184);
 }
 back+=floor;
 // One turn of wind travels around the lower body and spirals upwards behind it.
 // Width and in-plane bend vary independently along the orbit like a tapered brush stroke.
 const band=(a,h,r,y,rise,width,skew,phase,fill,alpha)=>{
  let outer=[],inner=[];
  const count=38;
  for(let i=0;i<=count;i++){
   const f=i/count,q=a+h*f,edge=sin(PI*f),v=sin(3*q+phase);
   const x=-(r+8*v)*cos(q);
   const yy=y+62*sin(q)-rise*f+skew*cos(q)+7*sin(2*q-phase);
   const w=width*edge*(.68+.32*cos(3*q+phase*.8));
   const dx=(r+8*v)*sin(q)-24*cos(3*q+phase)*cos(q);
   const dy=62*cos(q)-rise/h-skew*sin(q)+14*cos(2*q-phase);
   const factor=w/sqrt(2800+dx*dx+dy*dy);
   outer.push(pt([x+dy*factor,yy-dx*factor]));
   inner.unshift(pt([x-dy*factor,yy+dx*factor]));
  }
  return P('M'+outer.concat(inner).join('L')+'Z',fill,0,gold,alpha);
 };
 for(let i=0;i<3;i++){
  const q=turn+i*2.54,delta=sin(q)*.41,r=339-i*10+8*cos(q),y=-67-i*78+18*cos(q-.5);
  const a=PI-.57+delta,h=PI+1.24-.26*cos(q),height=157+31*sin(q+.8);
  const w=(dy,dr,da,dq,width,c,alpha)=>band(a+da,h+dq,r+dr,y+dy,height,width,-12,q,c,alpha);
  back+=w(0,0,0,0,31-i*4,i%2?'url(#dialMist)':'url(#dialDust)',.52)
   +w(-5,3,.21,-.17,6,i%2?lilac:gold,.9)
   +w(-10,5,.4,-.48,2.4,white,.94)+w(14,22,-.12,.1,1.45,i%2?gold:lilac,.78);
 }
 // Sweeping, solid-edged crescent trails in front of the boots.
 for(let i=0;i<2;i++){
  const q=turn+i*3.02,delta=.31*sin(q),r=338+12*cos(q),y=-22-i*34+11*cos(q);
  const a=-.26+delta,h=PI+.48-.15*sin(q),height=74+20*sin(q+.8);
  const w=(dy,dr,da,dq,width,c,alpha)=>band(a+da,h+dq,r+dr,y+dy,height,width,31,q,c,alpha);
  front+=w(0,0,0,0,14,i?'url(#dialMist)':'url(#dialDust)',.65)
   +w(-5,0,0,-.04,5,i?lilac:gold,.94)+w(-6,1,.08,-.26,1.8,white,1)
   +w(7,19,-.1,.17,1.5,i?gold:lilac,.87);
 }
 // Sand grains, luminous shards and stars spiral into the air; no random sampling.
 for(let i=0;i<103;i++){
  const f=cycle(z*(i%5===0?2:1)+i*.618),q=turn*(i%4===0?2:1)+2.13*i;
  const r=247+118*abs(sin(53.71*i)),x=-r*cos(q),y=53*sin(q)-f*(131+32*(i%12))-14;
  const vis=sin(PI*f),size=(.5+.5*abs(cos(i*.831)))*vis;
  const angle=atan2(53*cos(q)-46,r*sin(q))/D,kind=i%11;
  let item;
  if(kind===0)item=G(x,y,10*sin(q+f),i%2?moon:sun,.85*size,.85*size,vis);
  else if(kind===1||kind===2)item=G(x,y,angle,P('M-20 0L5 -1.8L13 0L4 2Z',i%2?white:gold)
    +E(4,0,28,8,i%2?fire:haze,.8),size,size,vis);
  else item=G(x,y,i%3?angle:360*z+60*i,P('M-5 0L0 -3L6 0L1 3Z',i%3?gold:lilac),size,size,vis);
  if(sin(q)>0&&(abs(x)>214||y>-96))front+=item;else back+=item;
 }
 // A brief radial release when the transformation opens.
 if(b>0&&s.id==="morph"){
  const f=at(t,.58,1.3),sweep=sin(PI*f);
  if(sweep>.01){
   let rays=ring(130+239*f,white,2.3,.76);
   for(let i=0;i<19;i++){
    const a=(i+.45)*360/19,r=120+214*f,g=27+33*abs(sin(i*3.7));
    rays+=G(0,0,a,P('M-4 -'+n(r)+'L0 -'+n(r+g)+'L5 -'+n(r)+'L0 -'+n(r-63)+'Z',white,.6,gold,.78));
   }
   back+=G(0,-242,0,rays,1,.69,.95*sweep);
  }
 }
 const k=.69+.31*p;
 return [G(0,0,0,back,k,k,p),G(0,0,0,front,k,k,p)];
}
