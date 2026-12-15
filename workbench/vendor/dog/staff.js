// The bronze astrolabe turns inside two fixed gilded supports.
const shaft=P('M-211 -8L178 -9L179 9L-211 8Z',lacquer,3.7)+
 L('M-210 -4L175 -5','#bda2ed',2.2)+L('M-184 4L176 4','#745288',2.3)+
 P('M-238 0L-214 -16L-194 -9L-185 0L-194 9L-214 16Z',brass,3.5)+
 P('M-229 0L-215 -10L-202 0L-215 10Z',jade,2.2)+P('M-225 0L-215 -7L-210 -4Z',ice)+
 P('M-171 -10L-142 -11L-81 -9L-81 9L-148 11L-171 10ZM59 -10L128 -10L149 -8L149 8L120 10L59 10Z',silk,2.5)+
 [-188,-170,-161,-92,-83,51,58,105,116,135].map(x=>G(x,0,0,P('M-3 -11L4 -11L4 11L-3 11Z',brass,1.75))).join('')+
 Array.from({length:10},(_,i)=>G(i<6?-151+10*i:67+10*(i-6),0,0,L('M4 -8L-4 8','#322756',2.6))).join('');
const strut=P('M-91 -5L-84 -16L-58 -20L-50 -34L-28 -50L-16 -51L-38 -26L-45 0Z',brass,3.2)+
 P('M-76 -9L-55 -16L-49 -30L-29 -43L-41 -25L-48 -10Z',darkbrass)+L('M-80 -14L-57 -18L-50 -31',glint,2.2);
const rim=E(0,0,55,55,ink)+E(0,0,52,52,darkbrass)+E(-1,-2,50,50,brass)+E(0,0,45.6,45.6,ink)+E(0,0,43,43,lapis)+
 Array.from({length:24},(_,i)=>G(0,0,i*15,L('M0 -41L0 -'+(i%3===0?31:36),i%3===0?glint:'#c2a3ee',i%3===0?3.4:2))).join('')+
 E(0,0,34,34,nightSilk)+G(0,0,45,stellate,1.94,1.66)+G(0,0,-45,stellate,1.94,1.66);
const ray=P('M-17 -38Q-7 -46 0 -70Q6 -46 17 -38L0 -28Z',brass,3.3)+P('M0 -61L0 -33L-12 -38Z',glint)+P('M1 -52L12 -39L0 -32Z',darkbrass);
const bezel=G(0,0,0,strut)+G(0,0,0,strut,1,-1)+P('M-98 -14L-85 -18L-78 -10V10L-85 18L-98 14Z',brass,3.2)+
 P('M-70 -19L-64 -24L-59 -20V20L-64 24L-70 19Z',brass,2.8);
const compass=G(0,0,0,ray)+G(0,0,180,ray)+G(0,0,90,ray,.85,.96)+
 P('M0 -38L12 -13L37 0L12 13L0 39L-13 13L-36 0L-12 -13Z',brass,3.7)+
 P('M0 -32V1L-31 0L-10 -9ZM0 33V0L32 0L9 10Z',glint)+
 P('M0 -20L17 0L0 21L-17 0Z',jewel,3.1)+P('M0 -17L0 -2L-13 -1Z','#fff9ec')+P('M0 16L0 -2L13 -1Z','#7541d5');
function staffArt(s){
 const {o,ang,proj,head}=s.rod;
 const q=s.charge,w=s.power,heat=s.effects?max(w*.71,q*.54):0;
 const wheel=bezel+G(0,0,-ang*.38+16*s.power+6*sin(s.phase),rim)+compass;
 const hot=heat?E(0,0,87,89,'url(#mint)',heat)+G(0,0,30,spark,1.28,1.25,.93*heat)+
  L('M23 -39Q56 -14 39 23M-16 42Q-42 34 -45 9','#fff5cc',4,heat):'';
 const knot=polar(o,131*proj,ang);
 const tassel=G(...knot,s.tassel,P('M-5 1Q2 29 -18 53L-8 52L-12 62L2 52L4 60Q18 36 5 0Z',silk,2.9)+
  L('M-1 14Q0 39 -7 47M4 22L2 43','#c196ff',2.2)+G(0,12,0,clasp,.69),.95,.91);
 return tassel+G(...o,ang,shaft+(heat&&q?L('M-96 0L145 0',ice,4,q):''),proj,1)+G(...head,ang,wheel+hot,.64+.36*proj,1);
}
function grip(a,facing){
 const knuckles=Array.from({length:4},(_,i)=>G(-18+i*12,-1+abs(1.5-i)*2,4-i*3,
 P('M-7 -10Q0 -17 7 -9L8 5L5 12L-4 13L-7 7Z',lacquer,2.6)+
 P('M-5 -6L0 -11L5 -7L4 0L-5 1Z','#7477ac')+
 L('M-3 6L4 6','#bb8752',1.7),1,1-i*.054)).join('');
 const thumb=P('M-20 8L-22 18L-4 22L11 16L12 4L3 0L-2 11Z',lacquer,2.8)+
 P('M0 12L4 4L9 6L9 12Z',brass);
 return G(...a,facing,knuckles+thumb,.93,1.015);
}
function sigilHand(p,r,f){
 const base=P('M-18 -18L12 -21L21 -7L17 14L-9 19L-25 3Z',lacquer,3.2)+P('M-15 -12L4 -15L14 -5L3 9L-13 4Z',jade,2)+L('M-8 -3L2 -8L7 -2',brass,3);
 let fingers='';
 for(let i=0;i<4;i++){
  const digit=P('M-3 -6L14 -6L18 -2L15 5L-4 5Z',lacquer,2.1)+L('M1 -2L13 -2','#7274b3',1.8);
  fingers+=G(11,i*9-13,62*(1-f)+f*(i-1.7)*22,digit+G(13,0,69*(1-f)-24*f,P('M1 -5L21 -6L9 5L0 5Z',brass,2.3)),.96-abs(1.4-i)*.081);
 }
 return G(...p,r,fingers+base+G(-1,-10,-35-27*f,P('M-6 -5L18 -9L26 -5L16 1L4 7Z',lacquer,2.6)));
}
