// 原点为目标脚下，人物施法、光柱命中和圣剑落地分别计时。
function judgement(time) {
  const empty = {back:'', front:''};
  if (!(time >= .49 && time < 1.54)) return empty;
  const t = +time, impact = .68, dt = t - impact;
  const clamp = v => Math.max(0, Math.min(1, v));
  const u = (a,b) => clamp((t-a)/(b-a));
  const s = (a,b) => {const x=u(a,b); return x*x*(3-2*x)};
  const ease = x => 1-(1-x)**3;
  const env = (a,b,c,d) => s(a,b)*(1-s(c,d));
  const n = x => Math.round(x*100)/100;
  const tau = Math.PI*2;
  const g = (content, transform='', opacity=1) => !content || opacity<.003 ? '' :
    '<g'+(transform?' transform="'+transform+'"':'')+(opacity<1?' opacity="'+n(opacity)+'"':'')+'>'+content+'</g>';
  const paint = c => c.startsWith('@') ? 'url(#jd-'+c.slice(1)+')' : c==='none' ? 'none' : '#'+c;
  const path = (d,col,stroke='',width=1,alpha=1) => alpha<.003 ? '' : '<path d="'+d+'" fill="'+paint(col)+'"'+
    (stroke?' stroke="'+paint(stroke)+'" stroke-width="'+n(width)+'"':'')+(alpha<1?' opacity="'+n(alpha)+'"':'')+'/>';
  const oval = (x,y,w,h,color,alpha=1) => alpha<.003 ? '' :
    '<ellipse cx="'+n(x)+'" cy="'+n(y)+'" rx="'+n(w)+'" ry="'+n(h)+'" fill="'+paint(color)+'" opacity="'+n(alpha)+'"/>';
  const glint = (x,y,w,h,a=1,col='fffdec') => a<=0 ? '' :
    g(path('M0 -1C.045 -.12 .06 -.04 1 0C.06 .04 .045 .12 0 1C-.045 .12 -.06 .04 -1 0C-.06 -.04 -.045 -.12 0 -1Z',col),
      'translate('+n(x)+' '+n(y)+') scale('+n(w)+' '+n(h)+')',a);
  const gradient = (type,key,rule,stops) => {
    const name = type+'Gradient';
    return '<'+name+' id="jd-'+key+'" '+rule+'>'+stops.map(([at,col,a=1]) =>
      '<stop offset="'+at+'" stop-color="#'+col+'" stop-opacity="'+a+'"/>').join('')+'</'+name+'>';
  };
  const light = env(.49,.54,.61,.76), erupt = env(.49,.54,.60,.735);
  const blade = env(.57,.605,.76,1.02), burst=env(.676,.694,.714,.82);
  const shock=env(.68,.72,.775,1.04), ash=1-s(1.05,1.54);
  const defs='<defs>'+
    gradient('radial','aura','',[[0,'fffef0'],[.22,'fff598',.98],[.49,'ffcc27',.68],[.76,'ff8c12',.28],[1,'e26807',0]])+
    gradient('radial','dust','',[[0,'562935',.62],[.53,'955128',.46],[.78,'b9753b',.24],[1,'b47149',0]])+
    gradient('linear','column','',[[0,'ce6917',0],[.20,'ff9d10',.25],[.38,'ffce29',.72],[.5,'fffbd3'],[.61,'ffcd2e',.76],[.88,'ff9217',.23],[1,'eb7928',0]])+
    gradient('linear','bright','',[[0,'ec7513'],[.10,'ffa716'],[.16,'fff78a'],[.33,'fffffd'],[.68,'fffde4'],[.86,'ffe974'],[.97,'ffaf0d'],[1,'e8690a']])+
    gradient('linear','gold','x1=".18" y1="0" x2=".63" y2="1"',[[0,'fff8a1'],[.19,'fffddd'],[.33,'ffd52b'],[.57,'ff9810'],[.69,'fff47b'],[.85,'ffaa18'],[1,'d86612']])+
    gradient('linear','fire','x1="0" y1="0" x2="0" y2="1"',[[0,'ff9d25',0],[.33,'ffb20e',.59],[.77,'ffee37',.97],[1,'fffdd1']])+
    '</defs>';
  let back='', front='';
  // 地面没有预警环。第一束光冲上来时，天上三道锐光汇入同一点。
  if (light>0) {
    back+=oval(0,-43,163,139,'@aura',light*.95);
    back+=g(path('M-94 -556H105L51 0H-53Z','@column')+
      path('M-30 -544H37L12 -1H-11Z','@fire')+
      path('M-62 -582L-50 -582L-17 -14ZM68 -600L89 -600L29 -12ZM-13 -550L9 -546L3 -49Z','ffd326')+
      path('M-59 -570L-55 -573L-23 -80ZM71 -585L81 -570L27 0ZM-3 -567L5 -550L1 -11Z','fffef5'),
      'scale('+n(.53+.47*light)+' 1)',light*.88);
    for(let j=0;j<10;j++){
      const p=(j*.617+(t-.49)*3.5)%1, x=(j%2?-1:1)*(30+j*10), y=-615+720*p;
      back+=g(path('M0 -160L3 0L-1 82L-2 0Z',j%3?'ffbf12':'fffef0'),
        'translate('+x+' '+n(y)+')',light*Math.sin(Math.PI*p));
    }
  }
  if(erupt>0) {
    const h=ease(u(.49,.55)), k=1-.75*u(.6,.73);
    back+=oval(0,1,154,39,'@aura',erupt);
    for(const side of [-1,1]){
      back+=g(path('M0 9L5 -184L22 -68L54 -158L43 -65L81 -112L67 -41L106 -86L70 -11Z','ffae12','dc7416',1.6)+
        path('M0 6L13 -129L22 -41L49 -111L38 -34L85 -81L52 -10Z','ffe828')+
        path('M0 7L9 -80L20 -39L34 -69L27 -23L64 -58L38 5Z','fffddd'),
        'scale('+n(side*(.65+.45*h))+' '+n(h*k*(side===1?.72:1))+')',erupt);
    }
    front+=glint(0,-43,153,142,erupt*.98)+glint(0,-9,187,31,erupt,'fffefb');
  }
  // 裂纹从中心向外分叉并横向咬合。熔金先冷却，留下较深的破碎石面。
  if(dt>=0){
    const r=ease(u(.68,.854)), lava=1-s(.87,1.35);
    back+=oval(0,3,230*r,66*r,'@dust',ash);
    let veins='',branches='', web='';
    const point=(rr,ang)=>n(rr*Math.cos(ang))+' '+n(rr*Math.sin(ang));
    const roots=Array.from({length:11},(_,i)=>i*tau/11+.067*Math.sin(i*23.1));
    for(let i=0;i<11;i++){
      const a=roots[i], b=roots[(i+1)%11]+(i===10?tau:0), step=b-a;
      const length=166+i*29%50, d=(i%2===0?-1:1)*.092;
      const p=(f,v=0)=>point(f*length,a+v);
      veins+='M0 0L'+p(.24,d)+' '+p(.37,-d)+' '+p(.57,d*.25)+' '+p(.68,-d*.90)+' '+p(.79,d*.36)+' '+p(1,-d*.70);
      branches+='M'+p(.57,d*.25)+'L'+p(.69,.185)+' '+p(.85,.147)+' '+p(.94,.257)+
        'M'+p(.37,-d)+'L'+p(.47,-.19)+' '+p(.6,-.27);
      if(i%4!==2) web+='M'+p(.57,d*.25)+'L'+p(.52,step*.26)+' '+p(.58,step*.51)+' '+p(.49,step*.71)+' '+point((166+((i+1)%11)*29%50)*.57,b-d*.25);
      if(i%3!==0) web+='M'+p(.79,d*.36)+'L'+p(.88,step*.28)+' '+p(.74,step*.62)+' '+point((166+((i+1)%11)*29%50)*.79,b-d*.36);
    }
    const ground=path(veins,'none','774435',10,.70)+path(branches+web,'none','68402f',5,.92)+
      path(veins,'none','442231',6)+path(veins,'none','ff8d14',7,lava)+
      path(veins,'none','ffed6c',3.3,lava)+path(branches+web,'none','ffb017',2.8,lava)+
      path(web,'none','fff9a3',1.2,lava);
    back+=g(ground,'scale('+n(r)+' '+n(r*.34)+')',ash);
    back+=oval(0,0,148,47,'@aura',lava*.86);
  }
  if(shock>0){
    const grow=ease(u(.68,.767));
    back+=oval(0,-10,240,149,'@aura',shock);
    for (const side of [-1,1]){
      const fire=path('M0 0L12 -334L31 -108L77 -235L54 -87L98 -151L77 -77L168 -183L104 -64L201 -115L137 -47L225 -59L114 0Z','f79b11','dd6a13',1.6)+
        path('M0 0L20 -223L34 -92L67 -186L49 -58L84 -103L70 -40L145 -136L94 -41L176 -95L128 -26L207 -55L110 5Z','ffdf20')+
        path('M0 0L19 -154L36 -65L58 -123L43 -37L104 -93L77 -17L157 -72L95 -3Z','fffca1')+
        path('M0 0L36 -78L34 -18L103 -57L57 2Z','ffffff')+
        path('M103 -117L178 -246L133 -137ZM65 -141L99 -302L95 -217ZM143 -68L230 -162L189 -95ZM133 -29L229 -38L182 -18Z','ffaf0f');
      back+=g(fire,'scale('+n(side*(.68+.32*grow))+' '+n(grow*(1-.82*s(.754,1.02))*(side<0?.84:1))+')',shock);
    }
  }
  // 斜降的白金剑。轮廓由圣光勾勒，左右剑格向下成钩。
  if(blade>0) {
    const drop=u(.57,.68), y=-558*(1-drop*(.57+.43*drop))+15*ease(u(.68,.711))-6*s(.711,.77);
    const dissolve=s(.765,1.02), bright=1-dissolve;
    const base=path('M0 -526L18 -504L12 -487L18 -427H-18L-12 -487L-18 -504Z','@gold','c66a16',3)+
      path('M0 -519L10 -504L0 -492L-10 -504ZM-4 -485H5L9 -429H-8Z','fffbd8')+
      path('M-15 -484H15L12 -479H-12ZM-16 -458H16L20 -453H-20Z','ffca21','c57110',1.4);
    const edge=path('M0 0L-30 -86L-33 -326L-45 -357L-32 -405H32L45 -357L33 -326L30 -86Z','@bright','dd7912',3.2)+
      path('M0 -6L-24 -99L-26 -347L-11 -381H11L26 -347L24 -99Z','fffef4')+
      path('M0 -29L-11 -107L-13 -339L0 -324L13 -339L11 -107Z','fff295')+
      path('M0 -41L-5 -106L-6 -313L0 -300L6 -313L5 -106Z','ffffff')+
      path('M-33 -349L-31 -109L-22 -134L-22 -312ZM28 -112L27 -328L18 -214L21 -129Z','ffffff')+
      path('M-32 -405L0 -346L32 -405L0 -322Z','ffc116')+
      path('M-15 -314L0 -294L15 -314L0 -274Z','ffdb41')+
      path('M0 -292L5 -302L0 -282L-5 -302Z','ffffff');
    const hook=path('M6 -426C41 -418 83 -423 118 -390L108 -393Q130 -362 116 -305Q106 -362 47 -365L26 -351L8 -387Z','@gold','cf7111',3.8)+
      path('M17 -414C65 -407 117 -414 117 -337Q109 -393 14 -394Z','fffab2')+
      path('M19 -396Q104 -397 116 -321Q97 -374 44 -374L27 -355Z','ec8212')+
      path('M38 -395Q112 -388 116 -326Q105 -373 44 -381Z','ffd336')+
      path('M28 -420Q85 -412 104 -393L67 -404L31 -405Z','fffde4');
    let sword=oval(0,-274,95,356,'@aura',.98)+
      path('M-70 -642H70L23 -46L0 0L-23 -46Z','@fire','',1,.8*(1-drop))+
      base+edge+hook+g(hook,'scale(-1 1)')+
      path('M0 -461L42 -398L0 -337L-42 -398Z','@gold','b95b0b',3.2)+
      path('M0 -449L27 -398L0 -351L-27 -398Z','ffc01c','fffbb1',3)+
      path('M0 -444L0 -391L-23 -398Z','fff8aa')+
      path('M23 -398L0 -391L0 -354Z','e7760d')+
      glint(0,-399,90,69,.89,'fffde0')+glint(-29,-237,25,43,.92);
    sword+=path('M0 -12L-29 -94L-37 -353L-114 -382L-30 -406L0 -450L30 -406L114 -382L37 -353L29 -94Z','fffdd3','',1,dissolve*.84);
    back+=g(sword,'rotate(10) translate(0 '+n(y-76*dissolve)+') scale('+n(1-.34*dissolve)+' 1)',blade);
    back+=g(path('M-73 -624H70L25 -76L0 0L-25 -76Z','@column'),'rotate(10)',dissolve*bright);
  }
  if(dt>=0) {
    // 扁圆前后波分层。第一个光圈最亮，第二个很快跟上。
    for(let j=0;j<2;j++){
      const z=u(.68+.037*j,1.05+.09*j);
      if (z<=0 || z>=1)continue;
      const r=(.07+.93*ease(z))*(1-j*.06), tr='scale('+n(r)+' '+n(r*(1-j*.23))+')';
      const k=1-z**2.4;
      back+=g(path('M-233 0C-209 -99 211 -96 233 0C206 -77 -180 -79 -233 0Z','ffbc12','d68112',1.8)+
        path('M-224 -7C-193 -90 171 -92 219 -15C162 -78 -175 -85 -224 -7Z','fff4a6'),tr,k);
      front+=g(path('M-233 0C-216 86 210 109 233 0C180 69 -166 60 -233 0Z','ffb20d','e08812',1.5)+
        path('M-233 0C-194 86 212 98 233 0C158 76 -150 59 -233 0Z','fff8ad')+
        path('M-219 7Q-170 50 -61 47L-34 53L61 55C-91 58 -182 43 -219 7Z','ffffff'),tr,k);
    }
    if (burst>0) {
      front+=g(path('M-228 1L-75 -8L-150 -42L-41 -25L-91 -137L-18 -51L7 -172L27 -39L90 -121L60 -18L164 -48L74 -9L242 3L79 12L147 49L26 19L2 65L-26 18L-104 41L-71 10Z','ffe532','ff9d0c',1.8),'',burst);
      front+=glint(0,-4,244,121,burst,'fffdec')+glint(0,-38,125,131,burst,'ffffff');
    }
    if(t<1.50){
      const shape='M-69 11Q-48 7 -41 0Q-23 -15 -9 -17Q2 -45 30 -29Q43 -38 53 -21Q76 -16 77 -2Q104 0 112 11Q42 23 -69 11Z';
      for(let i=0;i<6;i++){
        const p=u(.708+i*.029,1.30+i*.044);
        if (p<=0||p>=1) continue;
        const dir=i%2===1?1:-1, x=dir*(35+(113+i*5)*ease(p)), y=-4-30*p+(i%3)*11;
        const tr='translate('+n(x)+' '+n(y)+') scale('+n(dir*(.35+.48*p))+' '+n(.26+(1-i%3*.20)*ease(p))+')';
        back+=g(path(shape,'ba772c')+path('M-35 -4Q-20 -18 -8 -14Q1 -37 26 -26Q42 -33 51 -18Q70 -17 74 -7L59 -9Q48 -20 36 -14Q19 -26 6 -9Z','ffe59b')+
          path('M-51 10Q16 13 29 2L52 5L91 2L76 13Z','864423'),tr,Math.sin(Math.PI*p)*.39);
      }
    }
    for(let i=0;i<26;i++){
      const p=(dt-(i*11%7)*.012)/(.33+(i*3%8)*.044);
      if (p<=0||p>=1)continue;
      const dir=i%2?1:-1,k=(i*7%26)/26,x=dir*(21+p*(85+129*k)),y=-4*p*(1-p)*(38+163*(1-k)*(.47+.45*Math.abs(Math.cos(i*2.62))))+p*(42*Math.cos(i*12.1));
      const rock=path('M-7 -5L2 -10L8 -2L4 7L-7 5Z','7c4531','5d3022',1.45)+
        path('M-7 -5L2 -10L8 -2L1 -4L-7 1Z','ffd159')+path('M-7 1L1 -4L4 7L-7 5Z','b16f37');
      const spark=path('M-3 -2L2 -13L5 4L-2 8Z','ffa61a','ed9410',1)+path('M-3 -3L2 -12L0 5Z','ffffbc');
      front+=g(i%3===0?rock:spark,'translate('+n(x)+' '+n(y)+') rotate('+n(dir*411*p+61*i)+') scale('+n((.31+.87*(i*13%17)/17)*(1-.33*p))+')',1-p**4);
    }
  }
  if(t>.758){
    for(let i=0;i<23;i++){
      const p=(t-.758-(i%9)*.029)/(.30+.21*((i*7)%23)/23);
      if(p<=0||p>=1)continue;
      const y=-(27+i*35%414)-p*(80+i%8*11);
      const x=-y*.176+(i%2?-1:1)*(7+(23+11*(i%7))*p);
      const k=Math.sin(p*Math.PI), w=2+i%5;
      back+=g(path('M0 -13L3 -1L-1 7L-4 0Z','ffb40e')+path('M0 -12L0 4L-3 0Z','fff8cb'),
        'translate('+n(x)+' '+n(y)+') rotate('+n(14+23*Math.sin(p*2+i))+') scale('+n(w*.16)+')',k);
      if(i%4===0)back+=glint(x,y,2*w,3*w,k,'ffef9d');
    }
  }
  const loc='translate(711 531)';
  return {back:back?defs+g(back,loc):'',front:g(front,loc)};
}
