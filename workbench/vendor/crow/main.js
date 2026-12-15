const timing=Object.fromEntries(window.moves.map(m=>[m.id,m.duration]));
const revised=['attack','thrust','lift','kill','wing1','wing2','wing3'];
function viewFrame(mode,time,on){
 if(revised.includes(mode)){
   const u=time>=reviewPeriod&&mode!=='kill'?0:max(0,min(reviewPeriod,time));
   if(mode==='kill')return killFrame(u,on,true);
   return attackRhythm[mode]?briskGround(mode,u,on):flightView(mode,u,on);
 }
 const t=max(0,min(timing[mode],time));
 switch(mode){
 case 'idle':return restFrame(t,on);
 case 'walk':return trackFrame(t,on);
 case 'attack':case 'thrust':case 'lift':return battleFrame(mode,t,on);
 case 'kill':return killFrame(t,on);
 case 'hit':case 'victory':case 'death':return reaction(mode,t,on);
 default:return flightView(mode,t,on);
 }
}
window.paintCrow=(seconds=0,on=true,id='idle')=>{
 const s=viewFrame(id,seconds,on);
 root.innerHTML=s.art;
 return [s.cx,s.cy];
};
window.paintCrow(0);
})();
