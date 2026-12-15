// The last star. Work in the same foot space as the rig. The field below is
// a time-of-release surface, so scrubbing never changes a grain's trajectory.
const lastStar=(()=>{
 const field=(x,y)=>{
   const v=y+142,h=x-60,r=Math.hypot(h/265,v/(v>0?201:387));
   const q=sin(x*.046-y*.032)*.025+sin(x*.086+y*.067)*.017+sin(x*.015+y*.025)*.038;
   return 1.846-.58*r+(.012+.99*min(1,r*2))*q;
 };
 const hash=i=>{const a=sin((i+73)*17.573+23.5)*17431.937;return a-Math.floor(a)};
 const grid=[],faces=[],dx=10,nx=72,ny=54,ox=-305,oy=-475;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const k=i+j*nx,x=ox+dx*i,y=oy+dx*j;
   const rim=!i||!j||i===nx-1||j===ny-1;
   const t=rim?0:field(x,y)+(hash(k)-.5)*.095;
   grid.push({x,y,t,k});
   if(i&&j){
     const a=grid[k-nx-1],b=grid[k-nx],c=grid[k],d=grid[k-1];
     if((i+j)%2)faces.push([a,b,d],[b,c,d]);else faces.push([a,b,c],[c,d,a]);
   }
 }
 // Stitch adjacent triangles into uninterrupted contours, including holes.
 function contour(time,id){
   const links=new Map(),enter=new Map();
   for(let face of faces){
     const [a,b,c]=face;
     if((a.t>time)===(b.t>time)&&(b.t>time)===(c.t>time))continue;
     let from,to;
     for(let j=0;j<3;j++){
       const u=face[j],v=face[(j+1)%3];
       if((u.t>time)===(v.t>time))continue;
       const key=min(u.k,v.k)*grid.length+max(u.k,v.k);
       if(u.t>time)to=key;
       else{
         from=key;
         const f=(time-u.t)/(v.t-u.t);
         enter.set(key,n(blend(u.x,v.x,f))+' '+n(blend(u.y,v.y,f)));
       }
     }
     links.set(from,to);
   }
   let path='';
   while(links.size){
     const start=links.keys().next().value;
     let key=start;
     do{
       path+=(key===start?'M':'L')+enter.get(key);
       const next=links.get(key);links.delete(key);key=next;
     }while(key!==start);
     path+='Z';
   }
   return path?'<clipPath id="'+id+'"><path clip-rule="evenodd" d="'+path+'"/></clipPath>':'';
 }
 // A very thin layer at the breaking edge catches warm light. Only the
 // original painted pixels are tinted. The same cut works on transparent tiles.
 stage.querySelector('defs').innerHTML+='<filter id="sunedge" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".32 .44 .26 0 .87  .28 .45 .20 0 .485  .11 .32 .47 0 .075  0 0 0 1 0"/></filter>';
 const slice=(t,id,art)=>{
   const edges=contour(t,id);
   return edges?edges+'<g clip-path="url(#'+id+')">'+art+'</g>':'';
 };
 const grains=dustSurface.map(([x,y,col],i)=>{
   const a=hash(8*i+111),b=hash(8*i+112),c=hash(8*i+113),d=hash(8*i+114),f=hash(8*i+115);
   const start=max(1.136,field(x,y)-.022+.08*(c-.5));
   const life=min(2.095-start,.26+.345*d);
   const drift=(-80-124*a)+.22*(x-58)+84*(b-.5);
   return {x,y,col,start,life,drift,r:1.52+4.84*b,dy:55+163*f,seed:c,phase:a*TAU,i};
 });
 const enamel=P('M-1 -6L5 -2L2 6L-5 2Z','#8857c0')+P('M-1 -6L5 -2L-3 1Z','#e9c7ff');
 const foil=P('M-1 -6L5 -2L2 6L-5 2Z','#db7625')+P('M-1 -6L5 -2L-4 2Z','#ffdf66');
 const blinkStar=P('M0 -15Q1 -2 11 0Q2 2 0 14Q-1 2 -11 0Q-1 -2 0 -15Z','#ffba39')+G(0,0,0,spark,.43);
 function motes(t){
   let a='',glints='';
   for(const g of grains){
     const {x,y,col,start,life,drift,r,dy,seed,phase,i}=g,u=(t-start)/life;
     if(u<=0||u>=1)continue;
     const lift=u*(.64+.36*u);
     const rx=x+drift*u*(.54+.46*u)+sin(phase+u*6.2)*u*33+(x-60)*.22*sin(PI*u);
     const ry=y-dy*lift-sin(PI*u)*(.15*dy+10*sin(phase+u*4.6));
     const sparkle=sin(PI*sqrt(u))*(.82+.18*cos(14*u+phase));
     const s=r*min(1,u*16)*sparkle;
     if(s<.18)continue;
     if(i%29===0){
       const scale=s*.199;
       glints+=G(rx,ry,7+34*u,E(0,0,24,24,'url(#light)',.5)+blinkStar,scale,scale);
     }else if(i%6===2){
       a+=G(rx,ry,phase*90+u*218,col===0&&seed<.62?enamel:foil,s*.215*cos(phase+u*4),s*.244);
     }else{
       const color=col===0&&seed<.30?(seed<.13?'#664388':'#ae76db'):seed>.80?'#ffed98':seed>.5?'#e58a26':'#ffbe3c';
       const w=s*(i%3?.57:.86),h=s*.66;
       a+=P('M'+n(rx-w)+' '+n(ry)+'l'+n(w*.76)+' '+n(-h)+' '+n(w*1.24)+' '+n(h*.91)+' '+n(-w*.78)+' '+n(h)+'Z',color,0,ink,.96-.75*u*u);
     }
   }
   return a+glints;
 }
 // The same gilt star that fastens the collar becomes the last visible piece.
 const jewelStar=G(0,0,0,clasp,1.18)+G(0,0,0,spark,.38);
 function heart(s){
   const t=s.t,p=at(t,1.565,2.132),fade=wave(t,1.24,1.62,1.92,2.108);
   if(!fade)return '';
   const c=add(s.chest,2,-11),offset=polar(c,Math.hypot(14+s.twist*12,29),s.tilt*.66+atan2(29,14+s.twist*12)/D);
   const x=offset[0]-43*p+12*sin(PI*p),y=offset[1]-158*p;
   const sz=(1+.28*sin(p*PI*1.24))*(1-at(t,1.892,2.034));
   const twinkle=wave(t,1.847,1.979,1.982,2.108);
   let bits='';
   for(let i=0;i<13;i++){
     const u=(t-1.613-.022*i)/.224;
     if(u<=0||u>=1)continue;
     const w=.21+.45*hash(i);
     bits+=G(17*sin(i*55)*u-10*u,13+66*u*(1-.47*hash(i+2)),32*i,blinkStar,w*sin(PI*u));
   }
   return G(x,y,0,bits+E(0,0,84,84,'url(#light)',.8)+E(0,0,42,42,'url(#mint)',.79)+
    G(0,0,15*(1-p)+18*sin(PI*p),jewelStar,sz)+G(0,0,7,blinkStar,twinkle*4.6,twinkle*4.6),1,1,fade);
 }
 function ground(t){
   const f=wave(t,1.02,1.216,1.459,1.864),r=at(t,1.009,1.645);
   if(!f)return '';
   let marks='';
   for(let i=0;i<24;i++)marks+=G(0,0,15*i,L('M0 -191V-'+(i%3?201:213),'#edac3d',i%3?2.6:4.6),1,1,.81);
   const face=E(0,0,214,214,'url(#light)',.51)+
     '<circle r="188" fill="none" stroke="#cb7523" stroke-width="4"/>'+
     '<circle r="176" fill="none" stroke="#ffdb67" stroke-width="5"/>'+
     G(0,0,44*r,marks)+G(0,0,30+32*r,P('M0 -168L26 -32L141 0L26 32L0 168L-26 32L-141 0L-26 -32Z',brass),1,1,.74);
   return G(52,-8,0,face,1.22*r,.153*r,f*.76);
 }
 return function dissolve(s,body,shadow){
   const t=s.t;
   if(t<1.02)return G(0,0,0,shadow+body,1,1,s.alpha??1);
   const shade=G(0,0,0,shadow,1,1,1-at(t,1.17,1.71));
   let shell=body;
   if(t>=1.11){
     const warm=at(t,1.368,1.684),burnout=at(t,1.631,1.852);
     // The eyes' local clipping definitions must occur only once per document.
     const detail=body.replace(/<clipPath id="[^"]+">[\s\S]*?<\/clipPath>/g,'');
     const rim=slice(t-.016,'goldRim','<g filter="url(#sunedge)">'+body+'</g>');
     const inner=slice(t+.024,'heldTogether',G(0,0,0,detail,1,1,1-warm));
     shell=G(0,0,0,rim+inner,1,1,1-burnout);
   }
   return shade+ground(t)+shell+motes(t)+heart(s);
 };
})();
