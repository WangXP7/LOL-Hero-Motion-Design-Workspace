// Comet hound. Local coordinates are anchored at eye level.
// Independent pinnae, crest, ruff, lids, jaw hinge and brass pendulum.
const canine=(()=>{
 let defs='';
 function grad(key,col,tilt){defs+=lineGrad('hound'+key,col,tilt);return 'url(#hound'+key+')'}
 const night=grad('Night','656599 37355f 20203f 100f26',.2),
 blue=grad('Blue','a3a9de 656daa 40477d 33335f',.22),
 ruff=grad('Ruff','8f8bc3 414075 292550 1f1935',.47),
 shell=grad('Shell','7c637e 543445 321b35 271934',.45),
 snow=grad('Snow','fffdf2 f2f1ff c2d0ed 858cc0',.38),
 silver=grad('Silver','ded9f5 a3add9 7f79ac 4b436f',.24),
 frost=grad('Frost','fffbed fbf6f5 ddddf4 bcbbe2',.52),
 nose=grad('Nose','606186 322942 120f23',.2),
 iris=grad('Iris','471089 843bfc c397ff fbdcff',.25),
 tongue=grad('Tongue','8d2745 f15d75 ff9e8e'),
 bone=grad('Bone','cda8b2 fff9e0 ffffff'),
 violet=grad('Silk','ce9fff 874aec 532190 281550');
 defs+=glowGrad('houndGlow',[[0,'ffffff',1],[.22,'ffcaff',.97],[.45,'d867ff',.76],[1,'821bff',0]]);
 stage.querySelector('defs').innerHTML+=defs;
 const lit='#fffef7',rim='#e2dfff',nightInk='#131128',low='#39375d',amethyst='url(#houndGlow)';
 const darkMane=P('M-62 -65Q-83 -66 -104 -47L-94 -47Q-113 -36 -110 -23L-104 -27Q-110 -10 -125 -7L-112 -3Q-113 13 -122 25L-109 23Q-119 49 -129 52L-107 54L-116 66Q-96 69 -75 60L-80 72L-57 68L-68 84Q-46 87 -22 75L-22 85Q6 77 19 66L53 55L64 -45Q-10 -83 -62 -65Z',ruff,5)+
  P('M-99 -33Q-90 -44 -68 -47Q-76 -19 -89 -12L-90 -18Q-100 -11 -116 -8Q-105 -13 -99 -33Z',blue)+
  P('M-100 -11Q-105 5 -114 20L-106 17Q-109 26 -104 35L-88 20L-105 28Q-91 12 -100 -11Z',blue)+
  P('M-119 49Q-107 47 -90 31L-95 41Q-78 35 -68 19L-63 24Q-76 49 -107 59L-99 51Z','#63629c')+
  P('M-66 80Q-45 72 -32 55L-38 66Q-4 51 27 55Q-1 81 -36 77L-34 72Z',nightInk);
 const mane=P('M-66 -31Q-97 -18 -117 -28Q-115 -15 -92 -10L-105 -7Q-100 5 -84 8L-102 25L-89 22Q-94 37 -103 43Q-79 43 -67 32L-76 51Q-61 50 -50 44L-59 65Q-36 66 -11 53L-17 73Q21 67 40 54L33 61Q58 68 71 39L32 5Q-3 -21 -66 -31Z',snow,3.4)+
  P('M-113 -24Q-83 -13 -71 -24L-66 -17L-78 -11Q-100 -11 -113 -24Z',lit)+
  P('M-83 5Q-94 3 -99 -4Q-67 8 -51 -14L-56 -1Q-26 -11 11 11L-18 8Q-14 20 15 29L2 34L29 43Q-6 60 -10 63L-3 46Q-23 60 -48 60L-39 42L-69 47L-55 24L-88 39L-67 13L-83 17L-74 4Z',silver)+
  P('M-66 17Q-46 3 -31 4L-48 10Q-26 11 -26 26L-32 21Q-32 30 -50 35L-41 17Z',lit)+
  P('M-51 60Q-17 42 -8 18Q-9 30 10 34L-14 35L-9 41Q-25 57 -51 60Z',frost)+
  P('M-89 20Q-56 8 -49 -7L-63 1L-69 1L-74 8Z',lit);
 const ear=P('M-25 12Q-41 -4 -41 -34L-46 -29L-46 -46L-39 -51L-47 -52Q-48 -69 -57 -96Q-11 -82 16 -49L29 -17L22 -2Z',night,4.4)+
  P('M-52 -89Q-31 -80 -20 -57L-33 -65Q-7 -53 -1 -21L9 -29L6 -45L18 -32Q-2 -69 -52 -89Z',blue)+
  P('M-42 -72Q-6 -59 9 -15Q9 -5 -18 9Q-37 -11 -36 -41L-40 -39Z',shell,2.9)+
  P('M-38 -67L-25 -51L-27 -54L-17 -44Q-22 -44 -17 -33Q-30 -36 -34 -49L-33 -39Z','#b5879d')+
  P('M-30 -34Q-22 -22 -17 -25L-24 -42Q-6 -24 -10 -17L-7 -23L5 -13Q-6 -6 -20 3L-20 -7L-28 -12L-23 -15Z',silver)+
  P('M-48 -90Q-26 -77 -15 -62L-11 -65L-22 -76Z',rim);
 const skull=P('M-59 -44Q-66 -61 -88 -73Q-70 -80 -48 -73L-56 -84Q-26 -83 -9 -76Q29 -91 61 -64L58 -73Q77 -60 85 -37L91 -25L85 -26L89 -9Q89 18 78 31L34 53L11 55L15 63Q-12 60 -24 41L-24 50Q-52 38 -57 16L-64 25Q-67 8 -63 1L-85 2L-73 -8L-97 -6L-76 -20L-83 -28L-69 -28Z',night,3.7)+
  P('M-83 -72Q-44 -80 -20 -42L-35 -50Q-37 -27 -68 -17L-62 -12Q-43 -14 -28 -22Q-48 -5 -70 -4L-49 -2L-50 10Q-25 -8 -10 -24L23 -40Q58 -59 75 -39Q58 -57 40 -59L25 -67L1 -62L-24 -70L-38 -63Z',blue)+
  P('M-19 -28Q7 -30 50 -5L78 -29L85 -25L85 -4L61 9L51 27Q14 47 -4 32L-1 40Q-22 32 -29 21L-22 24Q-47 7 -47 -9L-33 -4L-37 -20Z',nightInk)+
  P('M-43 -12Q-38 8 -5 21L-11 13Q5 27 27 19L25 26Q-19 40 -43 -12Z',blue)+
  P('M-19 -36Q9 -59 40 -45L30 -47L36 -41Q14 -53 -19 -36Z','#9797ca');
 const forelock=P('M51 -11Q43 -34 20 -40L27 -42Q5 -56 -13 -49L-9 -57Q-35 -49 -55 -56Q-41 -60 -32 -73Q-58 -69 -76 -89Q-50 -84 -38 -94Q-3 -111 22 -91L19 -100Q68 -80 60 -25Z',snow,3.3)+
  P('M-67 -85Q-43 -76 -20 -95L-24 -90Q6 -102 29 -78L22 -89Q57 -65 56 -33Q41 -68 13 -68L24 -63Q5 -71 -14 -68L-6 -77Q-47 -67 -67 -85Z',lit)+
  P('M-38 -57Q-8 -61 -2 -77L-6 -66L9 -68L1 -63Q23 -62 36 -48L30 -56Q51 -42 52 -17L42 -35L28 -39L35 -42Q12 -55 -5 -54L-1 -60Z',silver)+
  P('M-32 -82Q8 -104 36 -63Q15 -81 -8 -76L-4 -82Z','#b5c8ea');
 function gaze(near,s){
  const {grit,blink}=s,power=s.effects?s.power:0,f=1-blink,id=near?'houndL':'houndR';
  const lid=7-20*f+4*grit;
  const field='M-29 -10Q-15 15 5 12Q18 11 24 4Q-12 '+n(lid)+' -29 -10Z';
  const x=near?6:-5;
  const pupil=E(x,0,13,15,nightInk)+E(x,0,10.5,13,iris)+E(x+1,1,3.7,8,nightInk)+E(x+5,-1,3.1,3.1,lit)+E(x-4,8,2,2,rim);
  const opening=P(field,frost,3)+
   '<clipPath id="'+id+'">'+P(field,'#fff')+'</clipPath><g clip-path="url(#'+id+')">'+pupil+P(field,'#fbd5ff',0,ink,power)+'</g>';
  const lash=P('M-39 -19Q-24 '+n(lid-9)+' 20 '+n(1+2*grit)+'L25 -1L25 6Q-10 '+n(lid+1)+' -23 -6L-18 4Z',nightInk);
  const brow=P('M-45 -36Q-35 -29 -12 -32Q3 -34 14 -18L23 -9L21 -19L29 -3L25 1Q-1 -18 -13 -18Q-33 -17 -45 -36Z',silver,2.5)+
   P('M-41 -32Q-27 -26 -13 -30Q4 -33 16 -13L0 -23L4 -19Q-23 -27 -24 -22Z',lit);
  const lining=P('M-31 1Q-16 16 10 16Q-4 23 -19 16L-17 21Z',blue)+L('M-26 -3Q-7 20 19 9',nightInk,2.6);
  return G(near?14:74,near?-5:-10,near?1:-4,lining+
   (f>.2?G(0,0,0,opening,1,1,sat((f-.2)*4)):'')+lash+G(0,1+4*grit,4*grit,brow)+
   E(0,1,57,30,amethyst,(.12+.72*power)*f)+L('M-31 -10Q-17 16 24 5','#7673ac',2.5,blink),
   near?1:-.48,near?1:.82);
 }
 const bridge=P('M-28 4Q-13 21 14 17L8 21Q39 18 45 0L51 -17L57 -4L61 -14L65 -3Q72 4 84 5L118 11L119 32Q118 49 94 51L83 48L75 50L43 43L21 34Q7 34 -7 28L-2 33Q-26 24 -28 4Z',snow,3)+
  P('M-21 13Q-5 25 14 21L12 24Q33 23 45 8L50 2L46 13Q28 25 25 31Q-3 33 -21 13Z',lit)+
  P('M42 20Q51 14 54 -5L56 1L62 -1Q68 7 83 9L108 12L102 27Q72 18 58 23L62 18Z',lit)+
  P('M13 31Q42 28 66 38L63 34L98 40L108 31L117 29Q117 46 95 48L83 45L76 48L48 41Z',silver)+
  L('M102 34Q105 42 99 46',ink,2.3)+E(77,27,2,1.8,low)+E(84,32,2,1.8,low)+E(70,32,1.7,1.6,low);
 const sniffer=P('M90 15Q90 8 103 8L117 9Q129 11 125 21L116 32Q109 37 101 33Q92 26 90 15Z',nose,3.4)+
  P('M92 15Q96 8 120 13Q115 17 98 18Z','#9599bd')+
  P('M95 22Q99 15 106 26Q99 23 98 28ZM122 19Q116 17 115 28L121 23Z','#08091c')+
  P('M97 14Q100 10 110 12L106 15Z',lit);
 function jaw(s){
  const f=s.jaw,r=29*f;
  const q=polar([13,14+14*f],84,r+12);
  const cavity=P('M9 21L107 34L100 48Q90 '+n(q[1])+' '+pt(q)+'Q23 '+n(q[1]+3)+' -2 33Z','#3c0e25',3.5);
  const chin=P('M-25 2L-6 -6L90 12Q92 28 78 32L63 38L66 34Q27 39 10 25L11 31Q-9 27 -25 2Z',night,3.2)+
   P('M-5 2L87 13Q88 23 77 25L44 25L8 16Z','#5d1830',0,ink,at(f,.05,.3))+
   P('M-2 5Q20 -1 45 14Q66 17 78 23L58 29L23 24Z',tongue,0,ink,at(f,.08,.29))+
   P('M45 19L55 7L59 22ZM70 22L78 12L82 22Z',bone,2.1,ink,f)+
   P('M-21 6Q22 25 65 22L64 25L89 20Q88 38 73 40L56 44L58 40Q36 45 4 28L6 32Z',silver,2.3)+
   P('M22 29Q47 34 83 25Q76 33 59 36L48 34L53 36Q30 34 22 29Z',frost);
  const teeth=P('M37 34L46 35L43 46Z M46 37L58 36L52 49Z M57 35L77 38Q74 57 63 68Q58 58 57 35Z M78 43L82 51L87 43Z M85 42L92 55L99 41Z',bone,2.1);
  return cavity+G(13,17+14*f,r,chin)+G(0,38*(1-f),0,teeth,1,f,at(f,.12,.28));
 }
 const hoop=L('M-72 -27C-91 -37 -98 -7 -82 -6Q-72 -6 -72 -13',ink,9)+
  L('M-72 -27C-91 -37 -98 -7 -82 -6Q-72 -6 -72 -13',brass,5.3)+L('M-88 -20Q-84 -28 -80 -27',glint,2);
 const tassel=P('M-5 18Q-6 31 -13 51L-6 46L-5 63L1 55L6 66Q13 46 4 19Z',violet,2.9)+
  P('M-2 28L-4 43L1 38L2 57L5 42L1 25Z','#c091ff')+
  P('M-1 -2L3 6L12 11L5 14L3 22L7 28L-8 28L-4 22L-6 14L-13 11L-4 7Z',brass,2.7)+
  P('M0 4L5 11L0 18L-5 11Z',iris,1.4)+L('M-3 10L0 6',lit,1.8);
 return function canine(s){
  const {ear:e,tag,furLag:w}=s;
  return G(34,-42,4-e*.37,ear,-.72,.78)+G(0,0,w*.29,darkMane)+
   G(-51,-27,e*.69,ear)+G(0,0,w*.22,mane)+skull+
   G(0,0,w*.14,forelock)+gaze(false,s)+gaze(true,s)+jaw(s)+bridge+sniffer+
   G(-51,-27,e*.69,G(51,27,0,hoop+G(-82,-6,tag-e*.65,tassel)));
 }
})();
