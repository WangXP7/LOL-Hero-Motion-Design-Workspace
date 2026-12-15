// Bones of each wing in projection. The leading edge, the distal fan and the short feathers
// use separate tracks, to keep the air resistance visible on changes of direction.
const quillKeys=[
 // growth, lateral reach, wing rise, primary rotation, feather fan, ember
 [.57,0,.13,-.06,54,.3,0],[.66,.16,.15,0,60,.3,.1],[.76,.47,.23,.2,54,.34,.34],
 [.86,.8,.48,.57,44,.47,.69],[.97,1,.82,.89,16,.67,.86],[1.07,1,1.03,1,-13,.96,1],
 [1.19,1,1.05,.84,-18,1,.85],[1.40,1,.93,.48,14,.94,.53],[1.60,1,.88,.72,16,.77,.56],
 [1.86,1,.98,.93,-2,1,.72],[2.15,1,.96,.55,5,.95,.56],[2.34,1,.86,.6,22,.84,.54],
 [2.68,1,.93,.94,4,.88,.79],[2.92,1,1,.8,-8,1,.74],[3.1,1,.91,.59,11,.84,.57],
 [3.27,1,.66,.42,37,.63,.64],[3.45,1,.55,.38,66,.57,.99],
 [3.51,1,.7,.66,51,.64,1],[3.60,1,1.11,.91,-5,1.07,1],
 [3.72,1,1.14,.95,-21,1.12,1],[3.86,1,1.06,.7,-9,1.03,.83],
 [4.07,1,.9,.42,21,.86,.58],[4.22,1,.91,.65,16,.87,.5],
 [4.49,1,.97,.89,-5,.92,.63],[4.75,1,.91,.58,14,.88,.55],
 [4.9,1,.82,.34,26,.73,.48],[5.04,.9,.65,.8,6,.61,.57],
 [5.17,.62,.4,.90,-24,.46,.86],[5.25,.34,.23,.8,-37,.43,.75],
 [5.37,0,.1,.49,-12,.32,.25]
];
const featherDefs=lin('silk','926184 523558 251b37 130e23',.14)+lin('shadowWing','5f365a 3c234b 251735 1a0f26',.25)+
 lin('covert','c26089 632e60 30183e 1a1129',.24)+lin('edgeEmber','3e1431 b81c3a ff3634 ffa753',.99)+
 '<radialGradient id="night"><stop stop-color="#ffc39b"/><stop offset=".55" stop-color="#db8b82"/><stop offset="1" stop-color="#674667"/></radialGradient>';
stage.querySelector('defs').insertAdjacentHTML('beforeend',featherDefs);
function quill(a,b,width,bow,fire,tier,i){
 // Cubic centre line lifted by bow. Shape divides into a shadowed vane, a lit leading edge,
 // and a split near the tip. Use local coordinates in percent of feather length.
 const u=bow,q=(x,y)=>N(x)+' '+N(y-u*4*x/100*(1-x/100));
 const path='M-4 6Q30 '+N(-67-2*u)+' 100 0Q'+q(83,-1)+' '+q(67,18)+'L'+q(71,10)+'Q'+q(50,34)+' '+q(28,32)+'L'+q(34,24)+'Q'+q(8,36)+' -4 6Z';
 const fill=tier===0?'url(#covert)':i%3===1?'url(#silk)':'url(#shadowWing)';
 const vein='M'+q(2,2)+'Q'+q(37,-25)+' '+q(60,-13)+'L'+q(48,-10)+'Q'+q(78,-11)+' 100 0Q'+q(72,-1)+' '+q(51,2)+'L'+q(56,-2)+'Q'+q(28,8)+' '+q(22,13)+'L'+q(29,3)+'Z';
 const sheen='M1 -2Q29 '+N(-59-1.8*u)+' 94 -6Q'+q(63,-15)+' '+q(44,-19)+'L'+q(55,-21)+'Q'+q(21,-26)+' -1 -4Z';
 const edge='M'+q(32,19)+'Q'+q(67,4)+' 100 0Q'+q(79,2)+' '+q(67,18)+'L'+q(71,10)+'L'+q(52,22)+'L'+q(58,15)+'Z';
 const glow='M'+q(61,8)+'Q'+q(85,2)+' 100 0Q'+q(86,2)+' '+q(80,6)+'Z';
 const stroked='<path d="'+path+'" fill="'+fill+'" stroke="#1d1126" stroke-width="'+(tier?3:2.25)+'" vector-effect="non-scaling-stroke"/>';
 const leading='M23 '+N(-24-u*.75)+'Q53 '+N(-45-1.15*u)+' 100 0Q'+q(76,-17)+' '+q(52,-22)+'L'+q(58,-24)+'L'+q(36,-27)+'Z';
 const details=stroked+P(vein,tier?'#1a1128':'#2b1535',0,ink,.8)+P(sheen,tier?'#936392':'#d17893',0,ink,.69)+
 P(edge,'url(#edgeEmber)',0,ink,N(fire))+P(glow,'#ffad69',0,ink,N(fire*fire))
    +(tier===2?P(leading,i%2?'#fd3e3e':'#ff6b49',0,ink,N(.08+.66*fire*fire)):'');
 return seg(a,b,details,100,width/64);
}
function wing(s,sign){
 const {t,chest}=s;
 const offset=t-(sign===1?.013:0);
 const [size,reach,up,twist,fan,glow]=strokeOf(s,sign,offset);
 if(size<.015)return '';
 const elbow=[66+46*reach,-5-48*up], wrist=[74+141*reach,-56-102*up];
 const [x,y]=wrist;
 const o=[0,0],k=between(elbow,wrist,.65);
 const edge=point(wrist,89,twist-8);
 const skeleton='M-5 22Q'+xy([elbow[0]-25,-7])+' '+xy(elbow)+'Q'+xy([x-29,y-12])+' '+xy([x+15,y-19])+'Q'+xy([x+64,y-39])+' '+xy(edge)+'L'+xy([x+80,y+119])+'Q'+xy([x-54,y+163])+' 17 95Z';
 let long='',mid='',short='';
 const ends=[];
 for(let i=0;i<11;i++){
  const n=i/10;
  const delay=(sign<0?.074:.068)*(1-n);
  const [,reach2,,roll,fan2]=strokeOf(s,sign,offset-delay);
  const amp=sin((s.ripple??10*t)+1.18*i)*1.65;
  const angle=roll*(.64+n*.34)+52+(n-.42)*86*fan2+amp;
  const joint=[x-68*n+5,y+4+74*n];
  const len=[328,346,356,357,343,326,293,263,218,164,132][i]*(
      .68+.32*reach2)*(.985+.015*sign);
  const p=point(joint,len,angle);
  ends.push({joint,p});
 }
 // The continuous layer of down under the fan prevents pinholes at the wrist.
 const inside=P('M'+xy(elbow)+' L'+xy(wrist)+' L'+ends.map(({joint,p})=>xy(between(joint,p,.58))).join(' L')+' L37 74Z','#21142f',2.5);
 for(let i=10;i>=0;i--){
  const {joint,p}=ends[i];
  long+=quill(joint,p,107-i*3,39-i*1.9,glow,2,i);
  if(i<9){
   const nw=ends[i+1],base=between(joint,nw.joint,.4),tip=between(base,between(p,nw.p,.43),.66);
   const midPoint=point(tip,27,twist-39+i*8);
   mid+=quill([base[0]-26,base[1]-12],midPoint,77-i*2,32-i*1.7,glow*.72,1,i);
  }
 }
 for(let j=0;j<7;j++){
   const d=j/6,origin=between([52,1],wrist,d);
   const end=point(origin,103+41*d,61-64*d+twist*(.3+.4*d));
   short+=quill(origin,end,63+d*17,33,glow*.49,0,j);
 }
 const ridge=seg([...elbow],wrist,P('M-74 -6Q-25 -16 -3 -24Q51 -43 117 -11L108 0Q71 -13 41 6L46 -7L-10 9L-7 2L-64 15Z','url(#plume)',3.5)+
 P('M-48 -12Q13 -25 22 -33L17 -25Q71 -28 117 -11L93 -9L53 -17L69 -9L17 -14L22 -19Z','#d56b83')+
 P('M-44 -5L7 -18L45 -19L12 -16L16 -10L-19 2Z','#ffb36c',0,ink,N(glow)),110,.9);
 const horn=G(...wrist,twist*.44,P('M-42 -3Q-12 -42 48 -44L33 -28Q65 -39 110 -28Q61 -22 50 -10L58 -9Q21 -6 6 5L4 0L-18 29Z',raven,3.9)+P('M-38 -4Q-11 -36 41 -40L22 -25L35 -26L0 -13L7 -23Z','#d77999')+P('M-28 -10L3 -25L-5 -15L28 -22L-4 -3Z','#ff493b',0,ink,N(glow)));
 return G(chest[0]+sign*14,chest[1]+11,0,P(skeleton,'#23132c',3.7)+inside+long+mid+ridge+short+horn,sign*size,size,eased(size*2.3));
}
function wings(s){return wing(s,-1)+wing(s,1)}
