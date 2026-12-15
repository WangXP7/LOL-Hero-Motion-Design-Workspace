/* Inkwing. Local units, bridge plane. The projection of the planted foot is the origin. */
(() => {
'use strict';
const stage=document.getElementById("crowArt"), root=stage.querySelector("#render");
const ink='#1b101f', line='#30182d', gold='url(#brass)', onyx='url(#onyx)', violet='url(#plum)', scarlet='url(#garnet)', skin='url(#skin)', silver='url(#silver)', hair='url(#hair)', raven='url(#plume)', red='#ff3c35';
const N=x=>Math.round(x*100)/100, PI=Math.PI, D=PI/180, {sin,cos,abs,min,max,pow}=Math;
const cut=x=>max(0,min(1,x)), eased=x=>cut(x)*cut(x)*(3-2*cut(x)), mix=(a,b,k)=>a+(b-a)*k;
const lin=(id,colors,rot=0)=>'<linearGradient id="'+id+'" x1="0" y1="0" x2="'+rot+'" y2="1">'+colors.split(' ').map((c,i,all)=>'<stop offset="'+ (i/(all.length-1)) +'" stop-color="#'+c+'"/>').join('')+'</linearGradient>';
stage.querySelector('defs').innerHTML=[
 lin('brass','ffe9a3 edae57 a55132 ffc46b',.32),lin('onyx','493049 251a32 160f25',.3),lin('plum','65416e 3a2649 21142b',.27),
 lin('garnet','681534 d91d32 ff4236',.64),lin('skin','f7b78e ffe2c0 ffe4c8 ffd0a9',.5),
 lin('hair','57364c 382335 221628 38203e',.25),lin('silver','fffef6 f4edf2 a6a1bc',.18),
 lin('plume','9d5487 622c68 362046 20142f',.3),lin('claw','672238 37162d 210e24',.35),
 lin('flare','fffadc ffa455 ff3434 b90024'),lin('sash','c41b30 74102c 380f2c',1),
 '<radialGradient id="ember"><stop stop-color="#fff8b3"/><stop offset=".12" stop-color="#ff9e50"/><stop offset=".37" stop-color="#ff2b24" stop-opacity=".59"/><stop offset="1" stop-color="#ff1143" stop-opacity="0"/></radialGradient>',
 '<radialGradient id="contact"><stop stop-color="#441c32" stop-opacity=".42"/><stop offset="1" stop-color="#481929" stop-opacity="0"/></radialGradient>',
 '<radialGradient id="air"><stop stop-color="#fffaf1"/><stop offset="1" stop-color="#f5efe6"/></radialGradient>'
].join('');
function P(d,f=ink,w=0,s=ink,o=1) {return '<path d="'+d+'" fill="'+f+'"'+(w?' stroke="'+s+'" stroke-width="'+w+'"':'')+(o===1?'':' opacity="'+o+'"')+'/>'}
const L=(d,c=ink,w=2.2,o=1)=>P(d,'none',w,c,o);
function G(x,y,a,q,sx=1,sy=sx,o=1){return '<g transform="translate('+N(x)+' '+N(y)+') rotate('+N(a)+') scale('+N(sx)+' '+N(sy)+')"'+(o===1?'':' opacity="'+N(o)+'"')+'>'+q+'</g>'}
const E=(x,y,w,h,f,o=1)=>'<ellipse cx="'+N(x)+'" cy="'+N(y)+'" rx="'+N(w)+'" ry="'+N(h)+'" fill="'+f+'" opacity="'+N(o)+'"/>';
const point=(p,r,a)=>[p[0]+cos(a*D)*r,p[1]+sin(a*D)*r];
const xy=p=>p.map(N).join(' ');
const seg=(a,b,art,len,width=1)=>G(...a,Math.atan2(b[1]-a[1],b[0]-a[0])/D,art,Math.hypot(b[0]-a[0],b[1]-a[1])/len,width);
const between=(a,b,f)=>a.map((v,i)=>mix(v,b[i],f));
function sample(keys,t){
 if(t<=keys[0][0])return keys[0].slice(1);
 let i=0;while(i<keys.length-1&&keys[i+1][0]<t)i++;
 if(i===keys.length-1)return keys[i].slice(1);
 const l=keys[max(0,i-1)],m=keys[i],n=keys[i+1],r=keys[min(i+2,keys.length-1)];
 const h=n[0]-m[0],u=(t-m[0])/h;
 return m.slice(1).map((v,j)=>{
  j++;const slope=(a,b,c)=>{let p=(b[j]-a[j])/(b[0]-a[0]),q=(c[j]-b[j])/(c[0]-b[0]);return p*q>0?2*p*q/(p+q):0};
  return mix(v,n[j],eased(u))+h*u*(1-u)*((1-u)*slope(l,m,n)-u*slope(m,n,r));
 });
}
// The heel rolls on the toe; the bent leg is redrawn between the foot and the pelvis.
const boot=P('M-19 -76L-23 -58L-14 -27L-19 -15L-19 0L-1 0L4 -4L12 0L43 0Q46 -10 31 -15L16 -25L22 -67L15 -80Z',onyx,4.7)+
 P('M-14 -59L-8 -32L-12 -25L-4 -18L11 -25L4 -30L14 -49L0 -61Z','#554160')+
 P('M-13 -11L6 -19L32 -10L16 -10L10 -13L-5 -7L-12 -8Z','#7b5b6d')+
 P('M-17 -5H40L42 -1H12L4 -5L-1 -1H-17Z','#b37346')+
 P('M-26 -72L-2 -90L25 -70L18 -47L1 -60L-19 -45Z',gold,3.4)+
 P('M-22 -70L-1 -86L18 -70L2 -78L-1 -67Z','#fff5b5')+
 P('M-22 -62L0 -77L22 -61L14 -42L1 -55L-12 -42Z',onyx,2.2)+
 P('M-12 -60L0 -71L3 -60L-8 -50Z','#6a4e6a')+
 L('M14 -34L17 -55L7 -63M10 -22L27 -13','#b17e70',2)+
 P('M-17 -16L-11 -23L11 -22L27 -15L8 -18L-9 -16Z',gold,1.3);
function legs(hips,heel,turn){
 let a='';
 for(const far of [true,false]){
  const s=far?1:-1, x=s*48,y=far?-10:0,rot=far?0:heel;
  const heelAt=point([x+39,y],-39,rot);
  const knee=point(heelAt,67,-90+rot);knee[0]+=far?-5:3;
  const leg=seg([hips[0]+19*s,hips[1]-8],knee,P('M-12 -31Q8 -38 34 -25L61 -24L72 -18L83 -21L110 -11L110 15L96 22L78 20L75 25L56 22L-12 30Z',onyx,4)+
    P('M0 -15L61 -10L86 -17L72 -4L91 3L57 1L40 11L9 5Z','#48324e')+
    L('M68 -10L76 6L59 3M88 -11L97 16',ink,3.6),100)+
    G(...heelAt,rot,boot,far?1:.94,1);
  a+=leg+(far?G(...heelAt,rot,P('M-19 -74L-10 -83L20 -67L15 -25L38 -5H-15Z','#29162c',0,ink,.27)):'');
 }
 return a;
}
function mantle(t,hip,chest,trail,lash,fall,turn){
 const [x,y]=hip,[u,v]=chest, shift=x+trail, left=shift-143-16*fall,right=shift+106+33*fall, bottom=-28-abs(trail)*.44;
 const edge='M'+xy([u-69,v-7])+' Q'+xy([u-69,v+107])+' '+xy([left-8,bottom-27])+' Q'+xy([left+49,bottom+23])+' '+xy([shift+6,bottom-11])+' Q'+xy([right+6,bottom+2])+' '+xy([right+23,bottom-57])+' Q'+xy([u+78,v+82])+' '+xy([u+57,v-12])+'Z';
 const inner=P(edge,'url(#sash)',5)+
 P('M'+xy([u-25,v])+' Q'+xy([shift-84,-115])+' '+xy([left+42,bottom-6])+' L'+xy([shift-2,bottom-53])+' '+xy([right-14,bottom-18])+' L'+xy([u+42,v+11])+'Z','#4f112b')+
 P('M'+xy([left,bottom-27])+' L'+xy([left+40,bottom-66])+' '+xy([left+16,bottom-36])+' '+xy([left+54,bottom-16])+'Z','#ff4b32');
 function panel(side){
  const m=side>0?0.8:1;
  const wind=trail*side;
  const a=43+wind+side*(x-u)-turn*9*side,b=247-abs(trail)*.5-12*fall+(v+289)*-.68;
  return G(u+side*56,v,0,
   P('M-26 3Q-5 45 -13 91Q-9 149 '+(a-50)+' '+(b-21)+'Q'+(a-32)+' '+b+' '+(a+24)+' '+b+'L'+(a+16)+' '+(b-13)+'L'+(a+54)+' '+(b-22)+' Q'+(46+wind*.2)+' 123 28 6Z',onyx,4.8)+
   P('M9 40Q-9 127 '+(a-41)+' '+(b-17)+'L'+(a+21)+' '+(b-2)+'Q'+(18+wind*.35)+' 156 9 40Z',scarlet)+
   P('M17 6 Q19 143 '+(a+24)+' '+(b-14)+'L'+(a+51)+' '+(b-22)+'Q'+(40+wind*.18)+' 133 26 8Z',violet)+
   P('M-11 69Q-6 140 '+(a-50)+' '+(b-20)+'L'+(a-43)+' '+(b-18)+'Q-4 146 -11 69Z',gold)+
   L('M'+(a-39)+' '+(b-18)+' Q'+(a-22)+' '+(b-8)+' '+(a+16)+' '+(b-5)+' M'+(a+15)+' '+(b-18)+' L'+(a+43)+' '+(b-25),gold,4),side*m,1);
 }
 return [inner+panel(1),panel(-1)];
}
const jewel=P('M-6 -13L2 -22L12 -13L8 -7L11 0L26 9L29 17L20 24L20 12L7 9L9 18L2 34L-4 20L-2 8L-16 12L-19 24L-24 16L-22 8L-6 -1L-3 -8Z',gold,3.1)+
 P('M2 -18L7 -12L2 -5L-2 -12Z','#fff9c7')+
 P('M-20 9L-5 0L3 -10L1 2L-16 11L-19 17ZM4 4L23 10L13 9L4 7L2 26Z','#ffdf81');
function tunic(hips,chest,turn,twist,flare,lag){
 const [x,y]=hips,[u,v]=chest,side=11-turn*26, w=110+flare*82, fly=flare*63, fold=lag*.74;
 const robe=G(x,y,twist*.32,P('M-44 -18 Q-56 23 -84 82L-57 91L-28 80L-1 36L32 89L67 80L38 -20Z',onyx,4)+
 P('M-49 9L-57 50L-81 79L-58 86L-28 75L-8 28Z',violet)+
 L('M-78 80L-57 86L-39 79L-16 35',gold,4)+
 P('M-12 -15L40 -24 Q69 '+(63-fly)+' '+(w-48)+' '+(61-fly)+' Q'+(w-9)+' '+(68-fly)+' '+w+' '+(98-fly)+'Q'+(w-31)+' '+(92-fly)+' '+(w-65)+' '+(122-fly*.69)+'Q29 80 -12 -15Z',onyx,4.5)+
 P('M4 -5 Q53 '+(67-fly*.5)+' '+(w-33)+' '+(78-fly*.78)+' L'+(w-64)+' '+(115-fly*.69)+'Q36 78 4 -5Z',scarlet)+
 P('M15 -8 Q63 '+(65-fly+fold)+' '+(w-40)+' '+(67-fly)+' L'+(w-8)+' '+(91-fly)+' Q'+(w-52)+' '+(72-fly*.7)+' 31 35Z',violet)+
 P('M-7 -9 Q29 100 '+(w-65)+' '+(121-fly*.69)+'Q'+(w-23)+' '+(85-fly)+' '+(w-3)+' '+(98-fly)+'L'+(w-14)+' '+(87-fly)+'Q'+(w-33)+' '+(81-fly)+' '+(w-65)+' '+(110-fly*.69)+'Q35 83 -7 -9Z',gold)+
 P('M-25 -4L-37 37L-29 77L-2 64L8 7Z',gold,3)+P('M-20 1L-30 37L-26 64L-8 56L4 6Z',onyx));
 const torso=G(u,v,twist,
 P('M-74 -6Q-63 -26 -35 -24L40 -22Q70 -17 73 2L49 54L43 116L-46 119L-60 49Z',onyx,5)+
 P('M-61 -6L-54 32L-31 66L6 70L41 57L54 -14Z',violet)+
 P('M-48 46Q-26 74 25 74L0 83L-36 75L-17 82L-42 79Z','#624158')+
 L('M-30 64L3 73L37 66M-21 79L2 82L24 76','#896066',2.3) ,1,(y-v)/117);
 const belt=G(x,y,twist*.5,P('M-52 -35Q-5 -25 48 -32L55 1L-52 5Z',onyx,4.4)+
 P('M-51 -31L19 -22L48 -29L49 -22L15 -16L-50 -20Z','#835968')+
 P('M-48 -12Q-11 -26 47 -13L52 -7L13 -13L-49 -3Z','#493448')+
 L('M-49 0L23 -6L49 -4',gold,2)+G(19+side*.52,-16,0,jewel,.85));
 return [robe,torso,belt]
}
const plume=P('M-8 11Q2 -23 68 -13Q96 -8 108 0Q83 -2 69 10L75 4Q55 19 31 23L39 14Q14 26 -8 11Z',raven,4.1)+
 P('M-5 9Q28 -23 97 -4Q54 -9 31 3L35 -3Z','#bc6997')+
 P('M15 13L58 -2L51 3L91 -4L69 4L78 -2L37 15L46 6Z','#3c1b41');
function ruff(sign,tilt,flap,shrink) {
 return G(0,0,sign*tilt,G(11,12,27+flap,plume,.76,.98)+G(25,-1,14+flap*.85,plume,.88,.9)+
 G(10,-10,-6+flap*.59,plume,.77,.92)+G(2,-6,3+flap*.32,plume,.54,.74)+
 P('M-10 -26L14 -11L31 12L17 10L-1 32L-18 4Z',onyx,2.9)+
 P('M-11 -20L19 4L10 4L-1 27L-5 2L-10 0Z',gold),sign*shrink,shrink);
}

const shinArt=P('M-19 -76L-23 -58L-14 -27L-16 -13L-7 -7L13 -12L16 -25L22 -67L15 -80Z',onyx,4.7)+
 P('M-14 -59L-8 -32L-12 -25L-4 -18L11 -25L4 -30L14 -49L0 -61Z','#554160')+
 P('M-26 -72L-2 -90L25 -70L18 -47L1 -60L-19 -45Z',gold,3.4)+
 P('M-22 -70L-1 -86L18 -70L2 -78L-1 -67Z','#fff5b5')+
 P('M-22 -62L0 -77L22 -61L14 -42L1 -55L-12 -42Z',onyx,2.2)+
 P('M-12 -60L0 -71L3 -60L-8 -50Z','#6a4e6a')+
 L('M14 -34L17 -55L7 -63M10 -22L27 -13','#b17e70',2);
const shoeArt=P('M-16 -24L10 -27L31 -15Q46 -10 43 0L12 0L4 -4L-1 0L-19 0L-19 -15Z',onyx,4.7)+
 P('M-13 -11L6 -19L32 -10L16 -10L10 -13L-5 -7L-12 -8Z','#7b5b6d')+
 P('M-17 -5H40L42 -1H12L4 -5L-1 -1H-17Z','#b37346')+
 P('M-17 -16L-11 -23L11 -22L27 -15L8 -18L-9 -16Z',gold,1.3);
const thighArt=P('M-12 -31Q8 -38 34 -25L61 -24L72 -18L83 -21L110 -11L110 15L96 22L78 20L75 25L56 22L-12 30Z',onyx,4)+
    P('M0 -15L61 -10L86 -17L72 -4L91 3L57 1L40 11L9 5Z','#48324e')+
    L('M68 -10L76 6L59 3M88 -11L97 16',ink,3.6);
