(()=>{
'use strict';
const stage=document.getElementById('crowArt'),root=stage.querySelector('#render');
const PI=Math.PI,D=PI/180,TAU=2*PI,{cos,sin,abs,min,max,sqrt,atan2}=Math;
const n=v=>Math.round(v*100)/100,sat=x=>max(0,min(1,x)),smooth=x=>sat(x)*sat(x)*(3-2*sat(x));
const blend=(a,b,f)=>a+(b-a)*f,at=(t,a,b)=>smooth((t-a)/(b-a)),wave=(t,a,b,c,d)=>at(t,a,b)*(1-at(t,c,d));
const ink='#19142b',deep='#160f2a',fur='url(#russet)',mane='url(#ivory)',shade='url(#caramel)',brass='url(#gilt)',darkbrass='url(#copper)',jade='url(#stone)',lacquer='url(#inkstone)',silk='url(#vermilion)',glint='#fff2aa',ice='#edcaff',velvet='#482358';
const op=a=>a===1?'':' opacity="'+n(sat(a))+'"';
const P=(d,f=ink,w=0,s=ink,a=1)=>'<path d="'+d+'" fill="'+f+'"'+(w?' stroke-width="'+w+'" stroke="'+s+'"':'')+op(a)+'/>';
const L=(d,c,w,a=1)=>P(d,'none',w,c,a);
const E=(x,y,w,h,f,a=1)=>'<ellipse cx="'+n(x)+'" cy="'+n(y)+'" rx="'+n(w)+'" ry="'+n(h)+'" fill="'+f+'"'+op(a)+'/>';
const G=(x,y,r,art,s=1,u=s,a=1)=>a<=0?'':'<g transform="translate('+n(x)+' '+n(y)+') rotate('+n(r)+') scale('+n(s)+' '+n(u)+')"'+op(a)+'>'+art+'</g>';
const pt=p=>p.map(n).join(' '),add=(p,x,y)=>[p[0]+x,p[1]+y],polar=(p,l,r)=>add(p,l*cos(r*D),l*sin(r*D)),lerp=(p,q,u)=>p.map((x,i)=>blend(x,q[i],u));
const lineGrad=(id,colors,x=.22)=>'<linearGradient id="'+id+'" x1="0" y1="0" x2="'+x+'" y2="1">'+colors.split(' ').map((c,i,a)=>'<stop offset="'+i/(a.length-1)+'" stop-color="#'+c+'"/>').join('')+'</linearGradient>';
const glowGrad=(id,c)=>'<radialGradient id="'+id+'">'+c.map(([o,f,u])=>'<stop offset="'+o+'" stop-color="#'+f+'" stop-opacity="'+u+'"/>').join('')+'</radialGradient>';
stage.querySelector('defs').innerHTML=[
lineGrad('russet','ffb44d f18030 ce4c28 a3342c',.35),lineGrad('caramel','ad3730 7c242b 4c1c2d',-.05),
lineGrad('ivory','fffdf1 f0efff b9c0e4 8884bd',-.07),lineGrad('gilt','fff3bb ffd277 e09d51 a6532f',.24),
lineGrad('copper','e9aa58 a65a37 54233f'),lineGrad('stone','c5b8ff 9264ea 663dc9 301866',.32),
lineGrad('inkstone','696a9b 393b69 282344 18142c',.25),lineGrad('vermilion','b286ff 7244d1 4e2c96 251441',.26),
lineGrad('iris','0a5361 039e98 6df9bf',.15),lineGrad('nose','64617a 302836 140f20'),
lineGrad('tusk','fffeef fff9ce d49870',-.25),lineGrad('sea','fff4fa e8bcff 9a4dfb 5621ad',.22),
lineGrad('lapis','878eed 4a4e99 322e68 252049',.16),lineGrad('midnight','504574 342958 1b1635',-.22),lineGrad('rose','d23546 ff7880 ffa383',.1),
glowGrad('paper',[[0,'fffdf4',1],[.79,'f7f0e4',1],[1,'f2eadf',1]]),
glowGrad('shadow',[[0,'2f1726',.49],[.55,'4e2434',.26],[1,'7b4c35',0]]),
glowGrad('light',[[0,'fffbe0',1],[.16,'ffdf7d',1],[.38,'ffaa32',.72],[1,'fb4422',0]]),
glowGrad('mint',[[0,'ffffff',1],[.2,'f2c9ff',.95],[.54,'b466ff',.5],[1,'6c31ed',0]]),
glowGrad('storm',[[0,'ddac85',.87],[.59,'684776',.97],[1,'211835',1]])
].join('');
// Monotone Hermite tracks for limbs, momentum and expressive curves.
function sample(keys,t){
 if(t<=keys[0][0])return keys[0].slice(1);
 let i=0;while(i+1<keys.length&&keys[i+1][0]<t)i++;
 if(i===keys.length-1)return keys[i].slice(1);
 const a=keys[max(i-1,0)],b=keys[i],c=keys[i+1],d=keys[min(i+2,keys.length-1)];
 const span=c[0]-b[0],f=(t-b[0])/span;
 return b.slice(1).map((x,j)=>{
  ++j;const slope=(a,b,c)=>{if(c===b||a===b)return 0;let m=(b[j]-a[j])/(b[0]-a[0]),z=(c[j]-b[j])/(c[0]-b[0]);return m*z>0?2*m*z/(m+z):0};
  return blend(x,c[j],smooth(f))+span*f*(1-f)*((1-f)*slope(a,b,c)-f*slope(b,c,d));
 });
}
const bell=(r=0)=>G(0,0,r,P('M-3 -8L-6 -15L3 -15L5 -7Q20 1 10 12Q0 21 -10 12Q-21 0 -3 -8Z',brass,3)+P('M-13 4Q-1 9 12 3Q9 14 0 15L-2 7L-4 14Z',darkbrass)+E(-6,-2,4,3,'#fffcce')+E(-1,5,3,3,ink)+L('M-1 7V15',ink,2.4));
const spark=P('M0 -20L3 -4L18 -1L4 2L0 19L-3 3L-21 0L-3 -3Z','#fffde1');
