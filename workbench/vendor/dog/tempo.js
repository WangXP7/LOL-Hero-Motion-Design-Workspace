// Seconds of a new attack mapped to the original drawing tracks. The weapon,
// body and planted feet share one pose sample. Dust, impacts, beam and storm
// use separate real-time clocks so they can outlive the swing.
const combatTempo=(()=>{
 const duration=attackPeriod,contact=.316;
 const tracks={
  attack:[[0,0],[.065,.224],[.163,.497],[.207,.584],[.253,.682],[.294,.769],[contact,smashImpact],
    [.353,.844],[.383,.925],[.456,1.204],[.572,1.516],[.682,1.837],[.763,2.2]],
  sweep:[[0,0],[.081,.179],[.164,.38],[.206,.488],[.253,.566],[.295,.643],[contact,.686],
    [.345,.735],[.393,.845],[.489,1.17],[.617,1.561],[.704,1.811],[.75,2]],
  lift:[[0,0],[.077,.188],[.181,.496],[.218,.587],[.253,.639],[.296,.695],[contact,.72],
    [.352,.779],[.392,.855],[.449,1.011],[.534,1.255],[.667,1.683],[.755,2]],
  giant1:[[0,0],[.081,.304],[.167,.577],[.213,.694],[.253,.761],[.298,.844],[contact,.881],
    [.359,.916],[.391,1.011],[.465,1.279],[.569,1.635],[.686,2.046],[.773,2.4]],
  giant2:[[0,0],[.105,.309],[.166,.466],[.205,.539],[.26,.676],[.3,.761],[contact,.796],
    [.352,.859],[.438,1.058],[.526,1.283],[.641,1.61],[.748,2]],
  giant3:[[0,0],[.083,.261],[.151,.457],[.206,.572],[.248,.672],[.289,.754],[contact,.803],
    [.353,.853],[.416,.999],[.501,1.214],[.638,1.625],[.76,2]]
 };
 tracks.kill=tracks.attack;
 return function(id,t){
   if(!tracks[id])return null;
   const keys=tracks[id],finished=keys[keys.length-1][0],powered=id.startsWith('giant');
   const time=max(0,min(t,duration)),q=sample(keys,time)[0];
   const s=powered?giantPose(id,q):id==='attack'?rig('attack',q):groundPose(id,q);
   s.sinceImpact=time-contact;
   s.cycle=time>=duration?0:time/duration;
   // Keep the ambient plates turning on a continuous clock between attacks.
   s.phase=TAU*s.cycle;
   if(time>finished&&time<duration){
     // Breath starts and ends at the exact weapon sockets from the attack.
     const u=(time-finished)/(duration-finished),v=TAU*u;
     const inhale=.5-.5*cos(v),roll=sin(v)*inhale;
     const k=powered?1.12:1,dy=-5.4*k*inhale,lean=2.1*k*roll-1.1*inhale;
     s.chest=add(s.chest,lean,dy);
     s.hip=add(s.hip,.34*lean,.21*dy);
     s.tilt-=1.55*inhale;s.look-=2.1*inhale+.87*roll;
     s.head=add(s.head,lean-1.94*inhale,dy-.9*inhale-1.4*roll);
     s.ear+=3.6*roll+1.1*inhale;s.tag+=5.4*roll;s.furLag+=3.8*roll;
     s.drag+=6.5*roll+3.1*inhale;s.tail+=7.8*roll;s.tassel-=6.5*roll+3.4*inhale;
     s.rod=staffPose(add(s.rod.o,lean-1.9*inhale,dy*.75+2.7*roll),s.rod.ang-1.67*inhale+.84*roll,1);
     s.left=polar(s.rod.o,-66,s.rod.ang);s.right=polar(s.rod.o,65,s.rod.ang);
   }
   return s;
 };
})();
