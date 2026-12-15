const groundSet=new Set(['sweep','lift','hit','kill']);
const endingsSet=new Set(['victory','death','fall']);
function frame(id,t,on){
 const ground=groundSet.has(id),end=endingsSet.has(id),basic=['idle','walk','attack'].includes(id);
 const s=combatTempo(id,t)??(ground?groundPose(id,t):end?endingPose(id,t):basic?rig(id,t):giantPose(id,t));
 s.effects=on;
 // The whole collection shares one camera. Feet and zoom do not slide on transformation.
 const x=448,y=588,size=.906*(1+.19*s.power);
 const [aura,front]=on&&s.power?stormAura(s):['',''];
 const sky=on&&s.power&&!window.clearSky?'<rect width="960" height="680" fill="url(#storm)" opacity="'+n(s.power)+'"/>':'';
 const shadow=E(0,0,184,20,'url(#shadow)')+[s.back,s.front].map(([x,y])=>E(x,y< -6?-6:0,53,8,'url(#shadow)',sat(1+y/53))).join('');
 const [bg,fg]=!on?['','']:ground?groundEffects(s):end?endingEffects(s):basic?impactFX(s):giantFx(s);
 const body=solarMantle(s)+warrior(s);
 const actor=id==='death'&&on?lastStar(s,body,shadow):G(0,0,0,shadow+body,1,1,s.alpha??1);
 const main=G(0,0,0,bg+actor+fg,size);
 const scene=sky+G(x,y,0,aura+main+front);
 return [scene,x+size*s.head[0],y+size*s.head[1]-9];
}
window.paintCrow=(t=0,on=true,id='idle')=>{
 const [scene,x,y]=frame(id,max(0,min(t,lengths[id])),on);
 root.innerHTML=scene;
 return [x,y];
};
window.paintCrow();
