const gritShapes=[
 P('M-12 0L-4 -9L8 -7L15 3L-4 7Z','#995732',1.4,'#603123')+P('M-12 0L-4 -9L8 -7L3 -1Z','#ffd681'),
 P('M-9 -3L0 -12L6 1L0 9Z',jade,1.3,'#432275')+P('M-9 -3L0 -12L-2 2Z',ice)];
function flecks(u,x,y,amount,wide,height,gem=false){
 let a='';
 for(let i=0;i<amount;i++){
  const z=(u-.07*abs(sin(11*i)))/(.52+.47*abs(sin(i*4+.2)));
  if(z<=0||z>=1)continue;
  let size=(.16+.73*abs(sin(i*52.47)))*sin(PI*sqrt(z));
  const h=(.28+.72*abs(cos(i*5.67)))*height,zx=sin(i*6.79)*wide;
  a+=G(x+zx*(.12+.88*z),y-4*h*z*(1-z)+cos(i)*8,81*i+z*395,
   i%4===3?spark:gritShapes[gem?1:0],size);
 }
 return a;
}
function flash(x,y,age,size,gem=false){
 if(age<0||age>.43)return '';
 const k=age/.43,w=sin(PI*min(1,(k+.038)*1.79)),main=1-at(k,.11,.86);
 let rays='';
 for(let i=0;i<13;i++){
  let len=31+48*abs(sin(32.8*i));
  rays+=G(0,0,i*360/13+sin(i)*8+k*12,P('M'+n(len*k*1.68)+' -1L'+n(9+len*k*1.56)+' -5L'+n(len*(.4+1.4*k))+' 0L'+n(8+len*k*1.64)+' 4Z',i%2?'#fffbd3':gem?'#af7ffc':'#ff9921',1.2,gem?'#9062c8':'#f37b21'),1,1,1-smooth(k));
 }
 return G(x,y,0,E(0,0,147,134,gem?'url(#mint)':'url(#light)',.96*main)+rays+
  G(0,0,22+k*22,spark,4*w+1,4*w+1,main)+G(0,0,-18,spark,4*w,2*w,main),size);
}
function ribbon(s,lag,offset,weight,color,alpha){
 const samplePath=[];
 const count=42;
 for(let j=0;j<=count;j++){
  const u=j/count,t=max(0,s.t-lag*(1-u));
  const [x,y,r,z]=sample(rods[s.id],max(.59,t));
  samplePath.push(polar([x,y],223*z+offset,r));
 }
 let top=[],bottom=[];
 for(let j=0;j<samplePath.length;j++){
  const a=samplePath[max(0,j-1)],b=samplePath[min(count,j+1)],r=atan2(b[1]-a[1],b[0]-a[0])/D;
  const w=weight*sin(PI*j/count*.85)*at(j,0,8)*at(s.t-lag*(1-j/count),.59,.65);
  top.push(pt(polar(samplePath[j],w,r+90)));
  bottom.push(pt(polar(samplePath[j],w,r-90)));
 }
 return P('M'+top.concat(bottom.reverse()).join('L')+'Z',color,0,ink,alpha);
}
// Leave the wide vortex and full gold halo to the transformation.
const smashImpact=.812;
function strike(age){
 const f=sat(age/.38),u=1-(1-f)*(1-f),fade=1-at(f,.05,.87);
 const rim=G(371,-2,0,P('M-92 0Q-81 -20 -12 -16Q-65 -14 -77 -4Q-86 7 -34 12Q36 18 70 6C50 23 -86 22 -92 0ZM30 -16Q80 -14 90 -1Q70 -11 30 -16Z','#e3b051',1.5,'#fff2c2'),.4+.8*u,.44+.94*u,fade);
 return [rim+E(371,-3,93,37,'url(#light)',.56*fade),flecks(f,370,-5,12,91,65)+flash(371,-8,age*1.35,.60)];
}
function impactFX(s){
 const {t,id}=s;
 let bg='',fg='';
 if(id==='attack'){
  const glow=wave(t,.26,.54,.63,.80);
  if(glow>0){
   const [x,y]=s.rod.head;
   bg+=E(x,y,95,86,'url(#mint)',glow*.29);
   for(let i=0;i<6;i++){
    const z=(t*1.66+i/6)%1,p=polar([x,y],100-45*z,i*37+t*249);
    bg+=G(...p,i*73+10,E(0,0,21,21,'url(#mint)')+spark,glow*(.32+i%3*.14)*sin(z*PI));
   }
  }
  const w=wave(t,.626,.749,.817,.897);
  if(w>0){
   bg+=ribbon(s,.138,1,30,'#7446d0',.53*w)+ribbon(s,.114,3,20,'#e3bbff',.86*w)+
    ribbon(s,.109,5,10,'#fff5d9',w)+ribbon(s,.135,42,3.2,'#956aeb',.89*w)+ribbon(s,.115,-36,2.1,'#dfa343',w);
  }
  const age=s.sinceImpact===undefined?t-smashImpact:s.sinceImpact*1.28;
  if(age>=0&&age<.39){
   const [land,hit]=strike(age);
   bg+=land;fg+=hit;
   bg+=flecks(age/.46,-43,0,7,63,36);
  }
 }else if(id==='walk'){
  const age=(t+.048)%.6;
  for(let i=0;i<7;i++){
   const z=(age-i*.015)/.422;
   if(z<=0||z>=1)continue;
   const v=sin(PI*z);
   bg+=G(64-age*205-89*z*(1+.19*cos(i)),(-17-8*sin(i*4))*v+sin(i*18)*7,10-37*z,P('M-16 2Q-5 -4 1 -3Q7 -8 15 -3L19 1L10 5Z','#b07343'),v,v*.9,v*.37);
  }
 }else if(id==='rise'){
  bg+=flecks((t-.62)/.78,0,0,21,247,140);
  bg+=flecks((t-3.28)/.44,-20,0,8,114,33);
 }
 return [bg,fg];
}
