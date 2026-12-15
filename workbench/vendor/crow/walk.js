// Right-facing walk, one 72-frame stride, four contacts per 2.4 s.
// The floor advances the same distance as the stance foot. A foot rolls about
// its heel and toe before the swing curve takes it to the next foothold.
const strideSeconds=1.2, travel=320, speed=travel/strideSeconds;
const wrap=(x,len)=>((x%len)+len)%len;
const soleKeys=[
 [0,-14,0],[.05,-6,0],[.117,0,0],[.40,0,0],[.51,5,0],[.60,17,0],
 [.694,33,0],[.78,50,13],[.855,48,24],[.94,23,33],[1.016,2,31],[1.102,-13,17],[1.158,-17,6],[1.20,-14,0]
];
// The contact curve has a non-zero forward velocity at the join; no held frames.
function stepFoot(t,near,hips){
 const timer=wrap(t+(near?0:.6),strideSeconds);
 let [rot,lift]=sample(soleKeys,timer);
 const depth=near?0:-11;
 const advance=80-speed*timer+travel*eased((timer-.694)/.506);
 const roll=rot<0?-19:43;
 const pivot=[advance+roll+(near?-11:11),depth-lift];
 const heel=point(pivot,-roll,rot);
 const ankle=point(heel,16,rot-90);
 const legTop=[hips[0]+(near?-13:13),hips[1]-3+depth*.52];
 const dx=ankle[0]-legTop[0],dy=ankle[1]-legTop[1],len=Math.hypot(dx,dy);
 // Two bones solve toward a forward knee. Preserve a soft bend at extension.
 const thigh=92,shin=67,baseLen=thigh+shin;
 const dist=baseLen-3.2*Math.log(1+Math.exp((baseLen-len)/3.2));
 const along=(thigh*thigh-shin*shin+dist*dist)/(2*dist);
 const offset=Math.sqrt(max(0,thigh*thigh-along*along));
 const knee=between(legTop,ankle,along/dist);
 knee[0]+=dy/len*offset;
 knee[1]-=dx/len*offset;
 const axis=Math.atan2(ankle[1]-knee[1],ankle[0]-knee[0])/D-90;
 const width=near?1:.962;
 const shinLength=Math.hypot(ankle[1]-knee[1],ankle[0]-knee[0]);
 const stock=G(0,16,0,shinArt);
 const leg=seg(legTop,knee,thighArt,103,width)+
   G(...ankle,axis,stock,width,shinLength/56)+
   G(...heel,rot,shoeArt,1,1);
 const footGlow=(1-cut(lift/38))*(1-.009*abs(rot));
 const shadow=E(heel[0]+11+rot*.5,depth+1,57-abs(rot)*.32,7.8,'url(#contact)',.95*footGlow);
 return {timer,depth,ankle,heel,knee,axis,rot,leg,shadow,lift,near,pivot};
}
function walker(t){
 const r=t*2*PI/strideSeconds;
 const push=cos(2*r-1.06);
 const trail=-84-14*sin(r*2-1.9)-8*sin(r-.6)-6*sin(4*r-.25);
 const flap=3.4*sin(r*2-1.58)+2.2*sin(r+.3);
 const hips=[2*cos(r+.64)-3.7*sin(2*r-.65),-159+8.2*push];
 const chest=[11+4*sin(r-.8)-3.6*sin(2*r-.79),-281+6.6*cos(2*r-1.25)-1.4*cos(r)];
 const head=[chest[0]+5+3.6*sin(r-.63),chest[1]-107];
 const twist=cos(r-.34);
 const tilt=3+1.5*cos(r+.56)+1.56*sin(2*r-.65);
 const chin=-4+1.86*sin(2*r-1.36)-.78*sin(r-.26);
 const neckLift=-2.05*cos(2*r-.56);
 const flow=8+4.9*sin(r*2-1.41)+1.86*cos(3*r-.62)+2.38*sin(r-.76);
 const facing=.979+.021*cos(r-.15);
 const blink=(1-eased(abs(t-1.84)/.085));
 const yaw=.08-.24*twist;
 const near=stepFoot(t,true,hips),far=stepFoot(t,false,hips);
 const air=sin(r*2-2.2);
 const fall=.45+.17*air;
 const back=.24+.19*twist+.05*push;
 const step=cos(r-.27);
 const shoulder=[chest[0]+46+step*6,chest[1]+5-3.5*step];
 const elbow=point(shoulder,66,89-26*step);
 const wrist=point(elbow,69,67-22*cos(r-.11));
 const p=77-23*cos(r+.05);
 const spread=.21+.08*step;
 return {t,r,hips,chest,head,tilt,chin,neckLift,blink,facing,flow,fall,flap,trail,back,twist,yaw,near,far,shoulder,elbow,wrist,p,spread,heat:.08,air};
}
// The front tails of the coat are fastened to the belt and slide over each knee.
function coatTails(s){
 const {hips:[x,y],air,twist,r}=s;
 const front=cos(r-.05);
 const heelLead=eased((s.near.knee[0]+8)/96);
 const sweep=10*air-5*twist;
 const a=-112+sweep-5*sin(r*3),b=76+7*cos(2*r-2)-8*heelLead;
 const d=13+22*front;
 const h=105-21*heelLead+5*air;
 const side=71+23*heelLead+11*front+5*air;
 return G(x,y,0,
  P('M-45 -18Q-67 42 '+xy([a,b-5])+'Q'+xy([a+25,b+16])+' '+xy([d-27,b+11])+'L'+xy([d+6,49])+'L45 71L51 -14Z',onyx,4.2)+
  P('M-43 -8Q-67 50 '+xy([a+5,b-6])+'Q'+xy([a+32,b+4])+' '+xy([d-41,b+1])+'L-6 8Z',violet)+
  L('M'+xy([a+6,b-4])+'Q'+xy([a+26,b+12])+' '+xy([d-30,b+8])+'L'+xy([d+2,45]),gold,4.3)+
  P('M-10 -13L43 -18Q'+xy([side-19,34])+' '+xy([side+14,h-32])+'L'+xy([side+6,h-19])+'Q'+xy([side-22,h-27])+' '+xy([d+10,h+3])+'Q'+xy([d-9,50])+' -10 -13Z',onyx,4.7)+
  P('M12 -4Q'+xy([side-31,43])+' '+xy([side+3,h-29])+'Q'+xy([side-31,h-29])+' '+xy([d+14,h-9])+'Q'+xy([d+18,52])+' 12 -4Z',scarlet)+
  P('M24 -11Q'+xy([side-26,41])+' '+xy([side+12,h-31])+'L'+xy([side-13,h-35])+'Q'+xy([side-36,h-50])+' 24 -11Z',violet)+
  L('M-4 2Q'+xy([d-6,57])+' '+xy([d+11,h])+'Q'+xy([side-21,h-29])+' '+xy([side+4,h-22]),gold,5)+
  P('M-19 -10L-39 42L-35 67L-13 61L3 -11Z',gold,3)+P('M-16 -1L-33 40L-31 59L-19 53L-3 -4Z',onyx));
}
function strideArt(s){
 const {t,r,hips,chest,tilt,trail,flap,fall,back,twist,yaw,near,far,shoulder}=s;
 const [cloak,panel]=mantle(t,hips,chest,trail,flap,fall,yaw);
 const [,armor,belt]=tunic(hips,chest,yaw,tilt,0,flap);
 const left=G(chest[0]-49+5*back,chest[1]-11+twist*3,0,ruff(-1,tilt*.44+4,flap,1.05+.045*twist));
 const right=G(shoulder[0]-5,shoulder[1]-12,0,ruff(1,4+tilt*.43,flap-.4,.79+.04*twist));
 const legs='<g id="steps">'+far.leg+near.leg+'</g>';
 const glove=leading(s);
 return cloak+legs+glove+coatTails(s)+panel+counter(s)+armor+belt+upper(chest,tilt,back)+left+right+portrait(s);
}
