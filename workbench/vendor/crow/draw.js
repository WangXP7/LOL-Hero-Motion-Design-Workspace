// World coordinates for the stage and both cameras.
const world={walk:[485,574],attack:[397,574]};
stage.querySelector('defs').insertAdjacentHTML('beforeend',
 '<linearGradient id="floorFade"><stop stop-color="white" stop-opacity="0"/><stop offset=".28" stop-color="white"/><stop offset=".72" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>'+
 '<mask maskUnits="userSpaceOnUse" id="floorMask" x="-474" y="-33" width="948" height="88"><rect x="-474" y="-33" width="948" height="88" fill="url(#floorFade)"/></mask>');
function road(t){
 let pavement=L('M-552 -20H545M-552 19H545','#c1a899',1.3,.55)+L('M-552 23H545','#d6c3b2',1.2,.57);
 for(let n=-4;n<=5;n++){
  const x=n*160-wrap(speed*t,160);
  pavement+=G(x,0,0,
   L('M-29 -20L-5 -3M8 5L29 19','#c6b3a5',1.4,.64)+
   P('M-24 0L-4 -4L14 0L-4 3Z','#ccb8a3',0,ink,.65)+
   P('M22 19L29 15L37 19L29 23Z','#b79e86',0,ink,.69)+
   L('M38 -6L50 -6M63 8L94 8M-68 -9L-52 -9','#d2bca8',1.25,.6));
 }
 return '<g mask="url(#floorMask)">'+pavement+'</g>';
}
function dust(s){
 let art='';
 for(const f of [s.near,s.far]){
  const age=f.timer-.66;
  if(age>0&&age<.42){
   const x=80-.66*speed+43+(f.near?-11:11)-age*speed;
   for(let i=0;i<6;i++){
    const u=cut((age-i*.021)/.286);
    if(!u||u>=1)continue;
    const v=sin(PI*u);
    art+=G(x-u*(31+i*4)+i*4,f.depth-4-(8+i*3)*v,20*i+u*94,
       P('M-6 0Q-1 -4 7 -1Q-1 4 -6 0Z',i%2?'#b98055':'#be8f75'),v*1.32,v,.48*(1-u));
   }
  }
 }
 return art;
}
function softShadow(){
 return E(4,0,211,20,'url(#contact)')+E(5,-3,143,10,'#492535',.13);
}
