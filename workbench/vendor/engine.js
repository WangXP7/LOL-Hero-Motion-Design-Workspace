// Built from src/ by tools/build.py. All drawing state belongs to this instance.
function yiqiEngine(canvas,cfg,art){
'use strict';
// 雪桥 · 夜战。所有时间均按秒计算，画布逻辑尺寸 1280 × 720。
const W=1280,H=720, pi=Math.PI, tau=pi*2, deg=pi/180, {sin,cos,sqrt,abs,max,min,atan2,hypot}=Math;
let c=canvas.getContext('2d',{alpha:true}),pixel=canvas.width/W;
const ink='#170f21', gold='#ffcb72', violet='#d483ff', white='#fff7ef';
const clamp=(x,a=0,b=1)=>max(a,min(b,x)),lerp=(a,b,t)=>a+(b-a)*t, smooth=t=>(t=clamp(t),t*t*(3-2*t)),ramp=(t,a,b)=>smooth((t-a)/(b-a)),pulse=(t,a,b,d,e)=>ramp(t,a,b)*(1-ramp(t,d,e)),sqr=x=>x*x;
const cache=new Map();function path(s){if(typeof s!='string')return s;if(!cache.has(s))cache.set(s,new Path2D(s));return cache.get(s)}
function paint(p,f,s,w){if(f){c.fillStyle=f;c.fill(p)}if(s&&w>0){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}}
function P(d,f,s=ink,w=6){paint(path(d),f,s,w)}function F(d,f){P(d,f,null)}function L(d,s,w=3){P(d,null,s,w)}
function poly(a,f,s=null,w=1,close=true){let p=new Path2D();p.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)p.lineTo(a[i],a[i+1]);if(close)p.closePath();paint(p,f,s,w)}
const line=(a,s,w)=>poly(a,null,s,w,false);function oval(x,y,a,b,col,s,w,rot=0){if(a<=0||b<=0)return;let p=new Path2D();p.ellipse(x,y,a,b,rot,0,tau);paint(p,col,s,w)}
const dot=(x,y,r,col)=>oval(x,y,r,r,col);function box(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function stops(g,colors){colors.forEach((s,i)=>Array.isArray(s)?g.addColorStop(...s):g.addColorStop(i/(colors.length-1),s));return g}
const G=(x,y,x2,y2,...col)=>stops(c.createLinearGradient(x,y,x2,y2),col),V=(y,h,...col)=>G(0,y,0,y+h,...col),R=(x,y,r,...col)=>stops(c.createRadialGradient(x,y,0,x,y,r),col);
function glow(x,y,r,col,op=1,wide=1){if(op<=0||r<.01)return;c.save();c.globalAlpha*=min(op,1);c.translate(x,y);c.scale(wide,1);box(-r,-r,2*r,2*r,R(0,0,r,col,[.33,col+'88'],col+'00'));c.restore()}
function start(x=0,y=0,angle=0,sx=1,sy=sx){c.save();c.translate(x,y);if(angle)c.rotate(angle*deg);if(sx!=1||sy!=1)c.scale(sx,sy)}function pivot(x,y,r,sx=1,sy=sx){start(x,y,r,sx,sy);c.translate(-x,-y)}const end=()=>c.restore(),alpha=a=>{c.save();c.globalAlpha*=clamp(a)};
function screen(x,y){let m=c.getTransform();let X=(m.a*x+m.c*y+m.e)/pixel;return [640+((reverse?W-X:X)-640)/worldScale,floorY+((m.b*x+m.d*y+m.f)/pixel-floorY)/worldScale]}
function intp(t,table){if(t<=table[0][0])return table[0].slice(1);for(let i=1;i<table.length;i++){let b=table[i],a=table[i-1];if(t<=b[0]){let k=smooth((t-a[0])/(b[0]-a[0]));return b.slice(1).map((v,j)=>lerp(a[j+1],v,k))}}return table[table.length-1].slice(1)}
function cross(x,y,l,col,w=.14,ang=0){start(x,y,ang,l);poly([0,-1,w,-w,1,0,w,w,0,1,-w,w,-1,0,-w,-w],col);end()}
function gem(x,y,l,h,col,border=ink,w=3){poly([x,y-h,x+l,y,x,y+h,x-l,y],col,border,w)}
function label(str,x,y,size,col='#fff',align='center',weight=800,outline=0){c.font=weight+' '+size+'px "Segoe UI","Microsoft YaHei UI","Microsoft YaHei",sans-serif';c.textAlign=align;c.textBaseline='middle';if(outline){c.strokeStyle='#12132a';c.lineWidth=outline;c.strokeText(str,x,y)}c.fillStyle=col;c.fillText(str,x,y)}
function pen(){c.lineJoin='round';c.lineCap='round'}function rng(k){return ()=>((k=Math.imul(k,1664525)+1013904223>>>0)/4294967296)}
let clean=false, damageOn=true, sceneTime=0;
// 红黑羽翼，根部、腕部和扇形羽列分别跟随拍翼节奏。
function wing(dir,o){let a=o.spread*.934;if(a<.003)return;let flap=o.wing;
 start(288,329,0,dir*a,a);c.rotate((-flap*.49+13+dir*o.tilt*.48)*deg);
 P('M-8 -17 C72 -9 109 -111 169 -119 L215 -26 Q90 10 13 87 L27 46 L0 60Z',G(35,43,100,-96,'#22122d','#510e2c','#df1138'),ink,9);
 F('M16 -9 Q60 -4 130 -101 Q105 -30 38 0Z','#e6223c');
 start(138,-78,10-flap*.12+sin(o.t*9-.6)*4);for(let i=8;i>=0;i--){const u=i/8;
 start(25-39*u,-6+38*u,-20+u*106+sin(3.8*u+o.t*9)*3,1-.46*u,1-.27*u);
 P('M-32 5 Q52 -84 156 -55 Q235 -41 284 -5 Q206 -26 125 20 Q21 73 -32 5Z',V(-62,103,i%2?'#531330':'#321127','#1f142a','#0c0b1d'),ink,8);
 F('M32 -34 Q126 -88 271 -9 Q164 -48 114 -26 L135 -38Z',i%2?'#ac1834':'#62102b');
 F('M0 30 L180 -10 L118 15 L149 14 L73 28 L95 29 L36 44Z','#100d22');end()}
 P('M-64 22 Q27 -130 197 -75 L145 -69 Q217 -64 259 -26 Q138 -53 81 -20 L104 -13 L24 0 L51 9 L-20 37 L-9 21Z',G(62,-100,88,20,'#fd3646','#90112d','#301025'),ink,7);
 F('M-26 -6 Q27 -105 185 -78 Q91 -85 65 -56 L123 -61 L32 -34 L52 -48Z','#fb2941');F('M-30 13 Q44 -43 123 -35 L78 -26 L12 -3 L39 -4Z','#53112a');L('M20 -52 Q73 -85 131 -82','#ff7975',3);end();end()}
// Webbed feet use a single ankle pivot. 丝带和肩甲不参与足部解算。
function foot(x,y,r,m,far,contact){start(x,y,r,far?.94:1,1);
 P('M-16 -28 L14 -27 15 -12 Q33 -8 42 4 L21 5 11 11 0 6 -21 7 Q-32 5 -25 -5 L-15 -12Z',G(-8,-33,6,9,'#c15113','#ffcb35','#f78308'),ink,6);
 F('M-22 -3 L-8 -8 -1 2 -8 6 -5 -5Z M7 -8 L22 5 15 1Z','#cb5b17');L('M-18 -5 L-10 -8 M13 -8 L23 -4','#ffe674',3);
 P('M-24 -39 L-17 -15 1 -10 20 -18 25 -39Z',V(-37,27,m?'#3a1468':'#37233f','#100e1e'),ink,5);
 F('M-21 -33 L-2 -24 21 -34 18 -24 0 -17 -19 -23Z',V(-35,17,'#ffda81','#b65d21'));if(far){oval(-2,-20,16,6,'#3417484a')}end()}
function limb(x,y,X,Y,lenA,lenB,bend){let dx=X-x,dy=Y-y,d=max(.01,hypot(dx,dy)),k=clamp((d*d+lenA*lenA-lenB*lenB)/(2*d),1,lenA),h=sqrt(max(0,lenA*lenA-k*k))*bend;return [x+(dx*k-dy*h)/d,y+(dy*k+dx*h)/d]}
function link(a,b,ra,rb,fill,border=ink,w=6){let dx=b[0]-a[0],dy=b[1]-a[1],d=hypot(dx,dy);start(...a,atan2(dy,dx)/deg);let p=new Path2D();p.moveTo(0,-ra);p.lineTo(d,-rb);p.arc(d,0,rb,-pi/2,pi/2);p.lineTo(0,ra);p.arc(0,0,ra,pi/2,pi*1.5);paint(p,fill,border,w);end()}
function legs(o,m,far){let a=m?800:300,side=far?1:-1,fx=a+side*(m?29:47),fy=m?490:509,ang=far?-4:1;
 let q=o.step+(far?.5:0);q-=Math.floor(q);let swing=sin(pi*clamp((q-.5)*2)),flight=o.flight;
 if(!m){
 let stride=22,groundStep=q<.5?stride-4*stride*q:-stride+2*stride*smooth((q-.5)*2);
 fx+=o.walk*(groundStep-side*39);fy-=o.walk*(swing*31+(far?3:0));ang+=o.walk*(q<.5?(-ang+14*ramp(q,.38,.5)-9*(1-ramp(q,0,.1))):intp(q,[[.5,14],[.64,37],[.85,-16],[1,-9]])[0]);
 }
 fx+=flight*(side*3-18+sin(o.t*6+side)*8)+o.kick*side*12;fy+=flight*(far?-12:3)+o.kick*(-25+side*9);ang+=flight*((far?18:48)+8*sin(o.t*6+side))+o.kick*14;
 if(m){fx+=sin(o.t*tau/3.2+side)*4+flight*9+side*9+o.walk*(18*cos(o.t*tau/1.6+side));fy+=sin(o.t*tau/1.6+side)*4+11+flight*(24+side*9)+o.walk*6;ang=12+side*6+5*cos(o.t*tau/3.2+side)+flight*14+o.walk*11}
 let hip=[a+side*(35-15*o.walk),443+o.down],ankle=[fx,fy-19],knee=limb(...hip,...ankle,28,29,-1);
 link(hip,knee,21,18,far?'#271b2e':'#543749');link(knee,ankle,18,14,far?'#291b2a':'#483248');foot(fx,fy,ang,m,far,q<.5)}

// 乌鸦。发梢、头骨、眼睑和下喙分层。
function bill(o){let b=o.open;start(0,0);pivot(353,271,b*20);P('M353 267 Q362 309 437 279 Q456 268 456 255 L422 247Z','#67152b',ink,7);F('M363 277 Q393 271 407 285 Q377 293 363 277Z','#ed4356');P('M353 268 Q358 299 418 286 Q452 275 455 255 Q397 273 353 268Z',V(265,25,'#fb8c18','#bc4008'),ink,6);end();P('M354 271 C354 258 369 258 376 239 Q388 217 405 235 Q413 245 436 244 Q460 245 456 258 Q454 267 436 274 Q372 287 354 271Z',V(228,45,'#ffea71','#ffc226','#ff9511'),ink,7);F('M387 243 Q393 228 413 247 L393 242Z','#fff5b2');L('M359 273 Q395 281 447 262','#a9410c',4);end()}
function ravenFace(o){let k=o.hair;start(o.nodX,o.breath*-3);pivot(308,285,o.head);
 P('M248 205 L227 227 167 238 Q192 278 230 274 L199 289 Q225 299 265 285Z','#ada3bd',ink,7);F('M173 251 Q211 264 240 243 L201 265Z','#ebe6ee');
 P('M398 230 Q406 161 334 154 Q230 133 240 245 L229 262 249 261 231 280 267 273 257 287 286 285 Q329 332 395 273Z',G(287,193,344,306,'#fff7e7','#fff5e9','#d4b8b4'),ink,8);
 F('M240 259 L271 173 336 173 278 243 292 241 253 276Z','#e6d5d2');F('M255 255 L297 224 282 247 308 239 278 267 313 283 278 282 262 280 283 271Z','#fffafb');
 P('M255 273 L270 252 M248 278 L268 274 257 289 288 282 280 297 322 289',null,ink,5);
 F('M300 278 L316 254 328 263 310 283 314 268Z','#bf655f');F('M298 271 L316 250 314 259Z','#e69f90');
 pivot(341,232,0,1,max(.025,1-o.blink));P('M306 202 C310 271 368 286 378 211Z','#fffdf5',ink,6);
 oval(357,226,17.5,24,'#280d2c',ink,3,-.14);F('M345 226 Q362 242 370 224 Q367 253 352 245 Q344 240 345 226','#ff143b');dot(362,226,5.3,'#fff');end();
 P('M291 198 L304 205 291 214 Q348 215 382 226 L385 207 375 211Z',V(199,29,'#3a253e','#1b1027'),ink,5);
 pivot(330,183,k);P('M238 245 Q227 221 243 206 Q185 204 169 159 Q187 166 209 166 Q194 152 193 137 Q233 158 272 139 Q241 132 227 112 C310 128 343 100 377 134 Q393 148 396 165 Q419 164 424 185 L412 215 Q404 181 386 181 L376 200 Q307 150 267 201 L266 189 Q251 203 253 227Z',V(114,127,'#fffdf8','#fffafd','#c2b5d3'),ink,8);
 F('M245 119 Q284 133 330 124 Q365 120 384 156 Q354 130 315 138 L278 138 287 133Z','#c1b5cd');F('M200 149 Q219 168 275 151 Q336 137 381 173 Q331 150 280 175 L298 162 Q230 194 200 149Z','#c2b7ce');F('M177 165 Q201 182 236 192 L223 193 Q214 194 190 182Z','#b5a9c3');F('M202 145 Q241 166 284 137 Q258 162 217 157Z','#fff');L('M275 143 Q310 136 331 140','#fffffb',4);end();
 bill(o);o.eye=screen(358,230);if(o.power&&!clean){glow(358,229,64,'#ff0834',o.power);alpha(o.power);cross(357,230,35,'#fff7bd',.105,-19);L('M358 231 Q321 239 295 258','#ff1747',4);L('M358 229 L326 240','#ffb285',2);end()}end();end()}
function ravenCape(o){let w=o.flow;pivot(259,329,w*-.26);let tail=new Path2D('M306 319 L224 296 Q179 326 145 460 L179 485 Q198 469 221 467 L201 501 Q233 482 275 465 L323 380Z');
 // 绕肩部摆动，第二层披风有独立相位。
 pivot(236,311,w);paint(tail,V(321,151,'#4a202e','#1a1429','#270e20'),ink,7);F('M218 314 Q182 342 145 461 L178 485 Q175 395 218 314Z','#863248');L('M220 307 Q179 336 146 464 L176 484','#ecaa59',4);F('M182 477 L230 417 215 463 Q191 463 182 477 M207 496 L265 419 242 475Z','#b31432');end();end()}
function ravenBody(o){
 P('M248 369 L210 458 263 471 292 466 322 481 353 464 374 468 423 456 381 369Z',G(208,398,429,398,'#5c394b','#28172b','#160f1e'),ink,7);
 F('M279 389 L270 459 219 456 241 417Z','#543246');L('M223 456 L291 462 302 434 M368 438 L381 465 414 456','#d29145',4);P('M291 411 L335 425 344 457 324 477 296 463Z','#6c1025',ink,4);L('M306 453 L322 465 337 448','#ffb749',3);
 P('M239 285 L279 298 376 263 428 247 397 314 426 310 390 349 Q403 391 384 429 L265 438 Q245 422 238 375 L221 329Z',G(234,340,377,370,'#46243c','#321932','#161226'),ink,8);
 F('M266 297 L350 278 410 264 374 318 323 350Z','#432039');F('M356 285 L405 266 389 308 360 320Z','#a57c68');F('M386 324 L425 306 403 329Z','#e09541');
 L('M267 350 L331 399 390 366 M298 347 L344 374 389 337',G(250,360,378,380,'#a5512e','#ffcf79','#b87338'),4);
 P('M258 404 Q317 424 391 403 L397 426 Q313 443 255 423Z','#301a29',ink,5);F('M270 411 L318 418 313 425 275 420 M361 418 L387 413 389 420 362 424Z','#fcaf50');
 P('M318 409 L350 411 359 424 341 436 313 430 307 419Z',V(411,21,'#ffe8a3','#be6229'),ink,4);F('M324 415 L350 418 340 427 317 425Z','#591932');
 F('M291 300 L345 340 380 315 367 331 337 359Z','#d59043');gem(343,348,20,20,'#73162d',ink,4);gem(343,346,14,15,V(332,28,'#ff7541','#fa002f'),null,0);gem(340,343,7,6,'#fff5af',null,0)}
function ravenGuard(o){pivot(244,339,(o.near[0]-253)*-.095);
 P('M254 308 L177 278 192 319 166 310 191 336 162 331 215 360 251 353Z','#34243d',ink,7);F('M190 299 L220 314 201 312 216 331 185 320 207 344 233 341 246 315Z','#917082');F('M188 290 L224 305 246 302 213 320Z','#e2a14a');
 P('M211 323 L247 295 285 300 302 315 310 338 266 367 226 349Z',V(295,62,'#8c6471','#36233a','#150f20'),ink,7);F('M216 323 L248 299 281 303 295 314 253 309Z',V(296,22,'#ffe891','#bc5e30'));
 P('M232 329 L284 319 267 343 239 342Z','#0b0915',ink,4);F('M237 331 L270 325 254 337Z','#ff1e48');F('M252 347 L280 340 265 357Z','#edaf5a');P('M204 365 L220 343 242 342 248 366 224 364 219 388 205 384Z',V(340,40,'#805b63','#1b1023'),ink,5);F('M213 359 L235 348 240 366 229 358Z','#ffb15e');end()}
function claw(o){let power=o.flare;glow(36,0,67,'#ff003c',.28+.36*power);
 P('M-17 -20 L3 -28 38 -25 69 -10 61 17 20 30 -11 17Z',V(-26,55,'#f52244','#c00437','#590823'),'#490826',6);
 for(let k of [-1,1]){pivot(0,k*15,k*(o.open*10+power*5+sin(o.t*tau/1.6)*2));start(0,0,0,1,k);P('M-5 11 L18 18 49 17 72 27 48 34 17 31 3 24Z','#c4002d','#6a0728',4);F('M11 18 L44 21 63 27 35 24 27 28Z','#ff3950');L('M26 21 L50 24','#ff9365',2.5);end();end()}
 P('M-11 -15 L24 -24 56 -15 88 1 53 11 23 15 2 8Z',V(-18,32,'#ff2452','#f7062c','#9e0929'),'#8a0127',5);F('M-6 -15 L31 -15 81 1 29 5Z','#ff5838');F('M-8 -14 L19 -9 48 1 16 0Z','#ffdb73');F('M6 -9 L32 -2 15 -2Z','#fff7be');L('M28 -17 L59 -9 72 -2','#ff7747',2.4);o.tip=screen(84,0);if(!clean&&power>0){glow(72,0,73,'#ff2036',power);cross(76,0,power*32,'#fff6b6',.14,23)}}
function ravenArm(o,far){let [x,y,a]=far?o.far:o.near,A=far?[367,338]:[236,338],B=limb(...A,x,y,59,59,1),C=[x,y];link(A,B,20,18,far?'#211629':'#54172c');link(B,C,19,17,far?'#291f39':'#ad062e');
 if(!far){let k=atan2(y-B[1],x-B[0])/deg;start(...B,k);let len=hypot(y-B[1],x-B[0]);poly([-16,-7,4,-18,len,-13,len,13,8,13,-15,5],'#ed0031');poly([-10,-12,13,-8,len,4,len,10,1,5],'#ff3356');end();start(x,y,a);claw(o);end();ravenGuard(o)}
 else{start(x,y,a);P('M-9 -14 L15 -12 32 0 34 18 23 28 10 28 3 22 -9 20Z','#3f2c42',ink,6);L('M12 4 L15 18 M22 3 L26 15','#a67885',3);P('M-17 -20 L9 -20 12 -10 -14 -5Z','#eaad60',ink,4);end()}}

// 马尔扎哈。帽尖跟随，围巾拖尾，左右袖口按前臂骨向旋转。
function voidFace(o){start(o.nodX,-2*o.breath);pivot(808,291,o.head);
 pivot(775,151,o.hair*2.5);P('M715 219 Q705 141 624 170 C668 74 762 66 846 143 L773 242Z',G(665,115,771,204,'#b264ff','#6734b5','#281337'),ink,8);
 F('M635 161 Q680 85 817 130 L764 125 Q741 155 699 165 L715 137 Q668 139 635 161Z','#ae60fa');F('M636 159 Q661 129 719 138 L693 185 Q661 138 636 159Z','#33134e');L('M659 135 Q700 98 754 111','#f8c7ff',4);end();
 P('M656 277 C656 227 709 145 794 132 C851 120 897 155 897 206 Q894 260 858 296 L720 311Z',G(710,158,836,280,'#7630d7','#441574','#1b102d'),ink,9);
 P('M696 280 Q705 214 854 178 L887 200 Q885 265 850 290 L748 309Z','#190f2a',ink,6);F('M708 279 L728 229 759 217 737 230 753 226 742 255 760 270 740 274 737 262Z','#c1bad4');F('M709 275 L724 240 731 260 724 267 741 267 723 277Z','#fffaff');
 P('M754 221 L837 172 868 189 Q881 228 866 276 L809 301 764 272Z',V(186,95,'#341946','#100d20'),ink,5);
 pivot(816,232,0,1,max(.04,1-o.blink));P('M769 220 Q780 287 817 257 Q826 249 826 232Z',V(219,44,'#fffaff','#ffc2ff'),ink,5);oval(812,240,12,17,'#73229e',ink,3);dot(816,239,5,'white');P('M846 227 Q858 259 868 245 L872 206Z','#ffd4ff',ink,4);oval(862,232,5,10,'#7a2ca1');dot(863,230,3,'white');end();
 P('M763 217 L776 207 832 224 825 236Z M841 225 L869 203 871 217 846 236Z','#3a1948',ink,5);
 if(o.channel&&!clean){glow(818,239,47,'#cf4cff',o.channel*.86);glow(862,232,36,'#e2b8ff',o.channel);cross(814,241,16*o.channel,'#fff',.14,0)}
 P('M662 281 Q671 201 800 148 Q846 129 889 184 L896 211 C873 168 819 188 759 218 Q691 251 706 292Z',G(707,206,733,252,'#af49fc','#dc84ff','#8830fb'),ink,7);
 F('M682 246 Q758 132 865 165 Q791 153 682 246Z','#ebc3ff');L('M730 206 Q765 181 796 171','#fff6ff',4);F('M722 180 Q742 136 814 135 Q762 143 722 180Z','#9143de');
 gem(823,167,23,28,'#ffc966',ink,5);gem(823,167,15,20,V(150,37,'#fc99ff','#ac2ae2','#4b007b'),'#711058',2);poly([823,152,831,166,823,171,814,166],'#fff2fe');
 start(476,21,0,.95,.94);bill(o);end();o.eye=screen(861,233);
 P('M692 286 Q740 256 810 285 Q846 295 868 281 Q856 312 801 336 L725 316Z',V(269,72,'#bf338d','#7d165e','#3b1044'),ink,7);
 F('M708 283 Q744 267 808 288 L837 292 Q805 296 738 284 L760 295Z','#f96eb5');F('M725 303 Q770 306 807 323 L839 306 801 344Z','#4c0f3d');end();end()}
function scarf(o){let k=o.flow;for(let j of [1,0]){pivot(720,317,k*(j?.92:.72)-j*16);P('M733 320 Q666 294 644 315 Q622 328 600 365 L646 346 Q702 366 733 320Z',V(302,57,'#fd69b1','#8b196d','#400c35'),ink,7);F('M610 354 Q640 284 706 322 Q676 318 666 330 L643 323 659 337 641 331Z',j?'#b84fb1':'#ef57ac');end()}}
function voidBody(o){let k=sin(o.t*tau*2/3.2);pivot(795,396,k*2.3+o.tilt*.23);
 P('M734 324 L864 315 Q839 391 885 455 L889 468 821 482 772 467 677 477 Q729 436 734 324Z',G(700,440,877,427,'#6132ac','#2f1258','#150e29'),ink,8);
 F('M688 465 Q735 435 748 392 L775 418 743 460Z','#993ff3');F('M837 380 Q860 446 880 455 L854 451Z','#351263');
 P('M688 473 Q738 427 813 458 L873 439 882 451 817 476 Q764 456 688 473Z',V(445,29,'#fff79a','#edac48','#a84a10'),ink,5);
 L('M727 389 Q779 406 847 385 M726 414 L750 418','#f1bf60',5);
 P('M711 312 L789 304 837 301 867 321 842 372 806 361 758 374 722 344Z','#341451',ink,6);P('M737 338 L760 351 805 333 839 348 860 321 873 335 841 361 806 347 758 367 738 359Z',V(321,42,'#ffec88','#eea139','#a55722'),ink,4);
 P('M788 341 L820 342 840 423 810 459 771 424Z',V(344,113,'#be56fe','#5420ac','#340d51'),ink,7);F('M797 348 L781 417 809 442 838 416 809 455 773 422Z','#a352ff');F('M780 419 L793 377 805 357 836 419 809 445Z','#210e38');gem(807,410,12,16,'#d084ff',null,0);end();
 oval(806,343,19,19,'#efab49',ink,5);oval(806,342,13,13,V(329,27,'#fffaa3','#d57420'),'#944316',3);F('M796 335 L805 332 816 342 806 340 800 345Z','#fff9cf')}
function hand(x,y,a,o,near){start(x,y,a);
 P('M-13 -16 Q5 -21 13 -27 C18 -58 38 -45 29 -20 Q58 -36 57 -22 Q60 -19 51 -12 Q74 -17 61 1 Q39 22 6 17 L-13 12Z',V(-30,49,'#f9f5ff','#e4d9ff','#aa97df'),ink,6);
 F('M-3 7 Q24 17 51 1 Q33 24 3 17Z','#b29ddd');L('M16 -20 L19 -12 M48 -10 L40 -5','#977abf',2.5);if(!near){o.tip=screen(43,-39);o.palm=screen(35,-1)}end()}
function sleeve(o,near){let [x,y,a]=near?o.near:o.far;let A=near?[721,333]:[862,331],B=limb(...A,x,y,62,62,1),u=atan2(y-B[1],x-B[0])/deg,len=hypot(y-B[1],x-B[0]);
 link(A,B,23,20,near?'#53239a':'#361464');hand(x,y,a,o,near);start(...B,u,len/66,1);
 P('M-14 -12 Q-5 -23 18 -21 L71 -37 62 0 72 35 10 23 Q-15 22 -14 -12Z',V(-33,67,'#7724be','#562194','#230f4a'),ink,6);
 F('M-5 -10 L40 -24 53 -17 41 -3 11 3Z','#9f48de');F('M15 11 L51 5 67 33 12 21Z','#341255');P('M49 -31 L71 -37 64 0 72 35 48 27 42 0Z',V(-37,72,'#ffe48b','#d7781e','#ffdb69'),ink,5);F('M54 -24 L63 -29 56 0 63 26 55 22 49 0Z','#2f114b');end();
 if(near){pivot(717,333,-(o.near[0]-700)*.07);P('M682 331 L697 310 727 299 758 314 751 349 722 368 694 352Z',V(300,65,'#de76ff','#501897','#1d102e'),ink,6);P('M686 328 L700 309 728 303 755 315 752 326 723 319Z',V(302,25,'#fff398','#de8a22'),ink,4);F('M692 339 L728 325 749 332 726 331 702 345Z','#ba66fa');end()}}
function actor(o){let m=o.id===1,ax=m?800:300;start(o.x,o.y,o.rot,(o.facing??(m?-1:1))*o.scale,o.scale);c.translate(-ax,-517);
 function trunk(){start(0,o.down);pivot(ax,427,o.tilt,1+o.squash*.15,1-o.squash*.18)}
 trunk();if(!m){wing(-1,o);wing(1,o);ravenCape(o)}else scarf(o);end();end();
 legs(o,m,true);legs(o,m,false);trunk();o.core=screen(ax+12,331);o.hit=screen(ax+35,325);
 if(m){sleeve(o,false);voidBody(o);voidFace(o);sleeve(o,true)}else{ravenArm(o,true);ravenBody(o);ravenFace(o);ravenArm(o,false)}end();end();end()}

// 分镜表。shot 记录的是离手时刻，pulse 记录的是实际命中时刻。
function sequence(title,duration,shots=[],ray=-10,demon=-10,enter=0){let s={title,duration,shots,ray,demon,enter,hits:[]};
 for(let q of shots){let [t,id,variant,travel,power]=q;s.hits.push([t+travel,1-id,power,'bolt',q])}
 if(ray>0)[0,.625,1.25,1.875].forEach((dt,k)=>s.hits.push([ray+dt,0,k===3?104:78,'ray']));
 if(demon>0){[.8,1.56,2.32,3.36].forEach((dt,k)=>{s.hits.push([demon+dt,1,[85,54,54,172][k],'storm']);if(k>0)s.hits.push([demon+dt+.16,0,-[0,32,32,103][k],'heal'])})}
 s.hits.sort((a,b)=>a[0]-b[0]);return s}
const clips=[sequence('雪桥对战',18.8,[[2.39,0,0,.43,92],[3.35,1,0,.44,88],[4.38,0,1,.44,92],[5.37,1,1,.45,101],[6.25,0,2,.41,97],[11.44,0,0,.35,88],[12.09,1,1,.38,98],[14.78,1,0,.43,93],[15.66,0,1,.4,94],[16.16,1,1,.41,106],[16.69,0,2,.42,172]],7.12,9.84,1),
 sequence('待机呼吸',6.4),sequence('行走',3.2,[],-10,-10,2),sequence('普攻交锋',6.4,[[.74,0,0,.46,92],[1.91,1,0,.43,88],[3.04,0,1,.42,92],[4.23,1,1,.44,101],[5.42,0,2,.41,97]]),sequence('乌鸦大招',5.6,[[2.27,0,0,.37,88]],-10,.51),sequence('马尔扎哈大招',4,[],.86)];
let mode=4,seq=clips[4];const hitTotal=(t,id)=>seq.hits.reduce((sum,[time,index,pow])=>sum+(id===index&&t>=time?pow:0),0),health=(t,id)=>clamp(1-hitTotal(t,id)/1000);
function stepLabel(t){if(mode)return seq.title;return t<1.93?'踏雪入场':t<6.77?'普攻交锋':t<9.65?'禁忌魔音':t<12.83?'恶魔升华':t<14.43?'鸦群爆发':t<17.11?'决胜一击':'战斗结束'}
function pose(t,id){let m=id===1,u=t+id*.85,p=u*tau/3.2,breath=sin(p)*(.79+.21*cos(.5*p))-.12*sin(2*p),down=-8*breath,walk=seq.enter===2?1:seq.enter?pulse(t,.38,.58,1.87,2.08):0,step=(t-.43)/.8+20,slide=seq.enter===1?clamp((t-.43)/1.6):1;
 let x=(m?1:-1)*(322+(m?115:141.152)*(1-slide))+640,y=573-(m?24+9*breath:0), tilt=(m?-1:1)+1.15*cos(p-.35),rot=0,head=-1.6*sin(p-.45),squash=0,flow=-3-4*cos(p-.55),lift=0,channel=0,wing=0,spread=0,flight=0,kick=0,open=.02,power=0,flare=0,nodX=0;
 let near=m?[684+5*sin(p),427-breath*4,99+6*cos(p)]:[248+5*sin(p-.65),416-4.5*breath,26+3*sin(p-.65)];
 let far=m?[925+6*cos(p),332-7*sin(p-.67),-13+4*sin(p)]:[399-3*sin(p),401-breath*5,13];
 function blend(arr,d,k){for(let j=0;j<d.length;j++)arr[j]=lerp(arr[j],d[j],k)}
 let blink=max(...[1.15,3.86,5.81].map(z=>pulse(u%6.4,z,z+.067,z+.08,z+.16)));
 if(walk){let v=-cos(step*tau),rock=cos(step*tau*2);if(!m){down+=walk*(-7+6*rock);tilt+=walk*(4-5*v);head-=walk*(4-2*v);flow-=walk*(12-6*cos(step*tau-.7));blend(near,[254+38*v,405-13*v,23-26*v],walk);blend(far,[392-37*v,401+7*v,15+27*v],walk)}else{flow+=walk*(17+7*sin(p*2));tilt+=walk*7;head-=walk*5;y-=walk*(6+2*sin(p*2))}}
 let z=t-seq.ray,tm=t-seq.demon;
 if(m&&z>-.6&&z<2.65){let gather=pulse(z,-.47,-.17,-.1,.18),high=pulse(z,-.29,.2,1.94,2.53),r=0;
 for(let j=0;j<4;j++){let d=z-j*.625;r+=pulse(d,-.09,.01,.06,.24)}
 channel=pulse(z,-.34,-.04,2,2.38);lift+=high*(57+4*sin(z*6)+7*r);flight=high;kick=high*.6;squash+=.56*gather;tilt+=14*gather+high*(-5+7*r);head-=13*gather+high*6;flow+=high*(20+9*cos(z*10));
 blend(near,[797,360,-33],gather);blend(far,[878,333,-16],gather);
 let fan=pulse(z,-.18,.02,.06,.52);blend(far,[970-29*fan-15*r,345-99*fan-10*r,-1-37*fan],high);blend(near,[613+15*fan,315-59*fan+23*sin(z*5)-12*r,172+20*fan],high);}
 if(!m&&tm>=0&&tm<4.66){let v=tm,hold=pulse(v,.08,.22,.59,.77),cast=pulse(v,.60,.79,.91,1.17),rec=pulse(v,2.88,3.14,3.18,3.32),burst=pulse(v,3.15,3.32,3.45,3.84),landing=pulse(v,4.05,4.26,4.31,4.62);
 flight=pulse(v,.205,.62,3.96,4.25);let f=flight;spread=pulse(v,.59,.83,4.07,4.25);power=pulse(v,.16,.45,4.06,4.24);kick=pulse(v,.16,.5,.56,.88)+.55*rec;
 wing=14+28*cos((v-.82)*tau/.68)+cast*8-burst*18;lift+=intp(v,[[0,0],[.205,0],[.44,56],[.65,85],[.86,76],[1.12,63],[3.11,64],[3.33,88],[3.65,58],[4.05,59],[4.26,0]])[0]+f*10*cos((v-1.05)*tau/.68);
 let crouch=pulse(v,0,.195,.215,.401)+landing;squash+=crouch;down+=crouch*20;tilt+=crouch*13+hold*5-12*cast+rec*13-burst*10;head+=crouch*9-13*hold-16*cast-8*burst-4*f;open+=max(cast,burst)*.88;flow-=f*(28+8*sin(v*tau/.68))+.4*landing*40;
 x+=110*pulse(v,.08,.81,4.12,4.58);blend(near,[222,415,70],f);blend(far,[436,378,20],f);
 blend(near,[288,360,-57],max(hold,rec));blend(near,[130,331,162],max(cast,burst));blend(far,[472,310,-42],max(cast,burst));flare+=hold*.85+rec*.85;
 }
 for(let [at,who,k] of seq.shots){if(id!==who)continue;let s=t-at;if(s<-.57||s>.60)continue;
 let prep=pulse(s,-.51,-.245,-.19,-.014),strike=pulse(s,-.19,-.002,.049,.39),ease=pulse(s,-.01,.12,.16,.55);
 let reach=pulse(s,-.185,.018,.081,.49);flare=max(flare,pulse(s,-.38,-.108,.01,.16));
 squash+=prep*.52;tilt+=(k===1?10:-8)*prep+12*strike-6.4*ease;head+=prep*(k===1?-13:6)-12*strike+3*ease;nodX+=4*prep-4*strike;flow+=(m?1:-1)*(-4*prep+14*strike+6*ease);
 if(!m){blend(near,[[270,382,-52],[156,381,118],[215,433,27]][k],prep);blend(near,[[351,327,-12],[351,363,-6],[350,312,-8]][k],reach);blend(near,[302,391,32],ease*.59);blend(far,[387,367,-18],prep);blend(far,[377,408,47],reach);open+=.23*strike}
 else{blend(near,k===0?[797,368,-21]:[641,325,172],prep);blend(far,k===0?[889,344,-30]:[933,254,-29],prep);
 blend(far,[978,k?314:343,k?-14:4],reach);blend(near,k===0?[647,404,136]:[777,370,-25],reach);lift+=prep*(-9)+strike*(k?22:12);}}
 let recoil=0;for(let [at,who,pow,kind] of seq.hits){if(id!==who||pow<0)continue;let s=t-at;if(s<0||s>.47)continue;let amp=(kind==='ray'?.67:1)*clamp(pow/92,.6,1.52),jerk=pulse(s,0,.062,.071,.32)*amp;recoil+=amp*(1-ramp(s,0,.165));head-=jerk*7;tilt+=-jerk*9+3*pulse(s,.1,.28,.28,.44);rot-=(m?-1:1)*jerk*2.4;x+=(m?1:-1)*jerk*14;blink=max(blink,pulse(s,.015,.065,.078,.155));flow-=jerk*9;lift+=jerk*6;}
 let ko=!mode&&m?ramp(t,17.11,17.79):0;tilt+=ko*22;head+=ko*11;blink=max(ko,blink);y+=ko*13;lift+=ko*9;squash+=ko*.8;blend(far,[905,409,63],ko);
 return {id,t,x,y:y-lift,ground:573,tilt,head,down,near,far,blink,lift,rot,breath,walk,step,squash,flow,hair:1.9*cos(p-.55)-tilt*.31+flight*2*sin(t*9),open,flare,channel,wing,spread,flight,kick,power,nodX,recoil,scale:mode===1||mode===2?.96:.802,ko}}

// 手绘雪桥。静态几何体只在换分辨率时重建，飘雪和灯火按时间绘制。
let landscape;const lamps=[73,1207];function drawMountains(){let rnd=rng(93);
 box(0,0,W,H,V(0,393,'#09142c','#193560','#4875a0','#96c6dd','#bedced'));
 glow(646,175,254,'#92cef5',.65);glow(1017,211,137,'#5c93ff',.48,2);
 for(let i=0;i<228;i++){let x=rnd()*W,y=24+rnd()*263;dot(x,y,rnd()*1.6,'#d8f6ff95');if(i%15===0)cross(x,y,3+rnd()*4,'#b7deffc4')}
 for(let n=0;n<2;n++){alpha(.65);start(0,68+n*24,0,1,1-n*.2);F('M-50 145 Q195 168 432 72 T880 39 Q1034 61 1300 -55 L1300 -92 Q1000 24 868 7 T403 35 Q164 132 -50 115Z',V(0,130,'#88eaf600','#71d8fb3b','#88eaf600'));end();end()}
 dot(640,183,65,V(117,127,'#e9f8ff','#a9d9f2'));glow(640,183,112,'#e7fffb',.31);
 for(let i=0;i<10;i++)oval(589+rnd()*72,158+rnd()*51,3+rnd()*9,4+rnd()*7,'#8cabc220');
 for(let [x,y,z] of [[-30,134,1.18],[384,119,1.05],[817,152,.84],[1097,87,1.28],[545,225,.85],[210,201,1.03],[943,211,.95],[1297,179,1.1]]){start(x,y,0,z);F('M-295 201 L-230 140 -200 148 -112 72 -93 73 -8 1 0 0 90 71 122 78 182 116 240 138 289 263 -300 270Z',V(0,218,'#577ba5','#8faeca'));F('M-285 197 L-203 147 -165 121 -113 73 -93 73 -8 1 0 0 -13 49 -5 45 -51 103 -97 103 -90 89 -143 124 -146 117Z','#a7c6db');F('M0 0 L16 46 63 60 106 108 85 98 163 164 15 113 -26 135 16 55 -5 60Z','#3d5b84');F('M0 0 L16 46 51 53 28 43 67 54Z','#d6e6f4');F('M-107 152 L-67 121 -51 124 -22 97 -37 135 -48 129Z','#d4e6f45e');end()}
 for(let i=0;i<11;i++){let x=rnd()*1280,y=200+rnd()*150;oval(x,y,50+rnd()*225,rnd()*6,'#dbefff13')}
 for(let j=0;j<3;j++){for(let x=-50;x<W+45;){let z=.45+j*.19+rnd()*.47;start(x,379+rnd()*27,0,z*.84,z);let a=['#4d7295','#2f5076','#19375b'][j],b=['#7e9fbc','#557998','#3b5c80'][j];F('M0 -178 L20 -125 11 -129 38 -81 26 -87 51 -40 38 -46 59 11 -62 11 -39 -48 -52 -38 -27 -86 -39 -77 -13 -126 -19 -123Z',a);F('M0 -178 L-2 -132 9 -117 -9 -124 -24 -105 -13 -126 -19 -123Z M-8 -109 L-2 -100 -21 -86 -14 -88 -35 -64 -26 -84 -37 -78Z M-23 -67 L-9 -56 -29 -45 -43 -28 -37 -48 -49 -40Z',b);end();x+=22+z*26}}
 // Stone arches and snow caps
 box(0,355,W,115,V(354,105,'#304977','#223453','#172840'));
 for(let x=-50;x<W;x+=149){box(x,362,145,73,V(362,73,'#526b89','#364567'));box(x+3,371,137,2,'#cee7fd33');box(x+47,400,99,2,'#1e32556e');start(x,358);F('M-3 3 L-1 -8 Q30 -19 71 -10 Q86 -23 115 -14 Q127 -15 149 -6 L151 4 102 5 90 23 88 4 54 7 53 14 49 5Z',V(-13,32,'#defaff','#7d9fc1'));end()}
 for(let x of [73,384,640,896,1207]){start(x,382);P('M-30 -35 L30 -35 36 63 -35 63Z',V(-35,110,'#324669','#577096','#263957'),'#213351',4);gem(0,13,16,22,'#2e4967','#6984ac',2);gem(0,13,7,12,'#f1c18b',null,0);P('M-39 -40 L38 -40 38 -20 31 -14 -30 -14 -38 -21Z','#4c6387','#253a54',4);F('M-41 -32 Q-41 -55 -20 -52 Q-8 -62 10 -55 Q43 -57 41 -35 L12 -35 2 -39 -8 -34Z',V(-58,25,'#e0faff','#96bad9'));end()}
 box(0,436,W,287,V(436,283,'#425b78','#647e9e','#436180','#1c355c'));
 for(let row=0,y=437;y<730;row++){let h=48+14*row,wd=200+row*36;for(let x=640-(row%2)*wd/2-4*wd;x<W;x+=wd){let a=x+2,b=x+wd-2,j=y+h-2;poly([a,y+8,a+6,y,b-7,y,b,y+7,b,j-8,b-7,j,a+7,j,a,j-6],V(y,h,'#809cc242','#182c4d52'),'#182f5044',4);line([a+3,y+9,a+9,y+1,b-8,y+1,b-2,y+7],'#b0d6f557',2.5);for(let n=0;n<8;n++){let nx=x+14+rnd()*(wd-49),ny=y+8+rnd()*(h-16);oval(nx,ny,2+rnd()*19,.5+rnd()*.9,'#c2e8ff25')}if(rnd()>.52){start(x+wd*rnd(),j);poly([0,2,14,-12,7,-19,30,-34,14,-18,20,-11,5,3],'#0d244831');end()}}y+=h}
 for(let x of [-57,224,551,970,1230]){start(x,436,0,.82+rnd()*.3,1);F('M-169 4 Q-92 1 -61 -10 Q-34 -21 -14 -6 Q4 -3 33 -14 Q54 -16 78 -5 Q94 2 168 4 Q126 15 82 10 Q9 25 -37 16Z',V(-18,40,'#e4f8ff','#89aac9','#6b89ab'));end()}
 for(let x of lamps){start(x,370);P('M-11 -17 L-14 -77 14 -77 12 -17 25 -5 -25 -5Z','#263451','#12243c',5);F('M-7 -73 L4 -71 2 -24 -6 -21Z','#625357');P('M-32 -77 L-45 -173 -20 -218 20 -218 44 -173 32 -77 0 -60Z',V(-220,150,'#4a5674','#15233c','#1a2337'),'#0b152b',7);P('M-19 -95 L-28 -170 27 -170 19 -93 0 -85Z',V(-173,89,'#ffd774','#f57533','#ffca57'),'#967048',4);gem(0,-128,10,34,'#fffac2',null,0);F('M-57 -172 L-26 -212 -10 -238 8 -240 30 -207 56 -173Z','#17263c');F('M-55 -167 Q-55 -180 -35 -201 Q-7 -230 28 -209 Q51 -195 58 -169 L39 -175 35 -159 30 -175 11 -172 4 -181 -16 -176 -25 -166 -41 -174Z',V(-215,50,'#ddf7ff','#81aace'));glow(0,-127,117,'#ff922b',.52);end()}
 box(0,0,W,H,R(640,354,728,'#03112700',[.62,'#08193204'],'#04112784'));box(0,0,W,154,V(0,154,'#061333c5','#0a153000'))}
function scenery(t){if(!landscape||landscape.width!==canvas.width){landscape=document.createElement('canvas');let tmp=c;landscape.width=canvas.width;landscape.height=canvas.height;c=landscape.getContext('2d');pen();c.scale(pixel,pixel);drawMountains();c=tmp}
 c.drawImage(landscape,0,0,W,H);for(let x of lamps)glow(x,242,88+5*sin(t*8), '#ffad3d',.32+.055*cos(t*17+x));}
function snow(t,front){let r=rng(front?7643:897),n=front?43:184;
 for(let i=0;i<n;i++){let z=r(),x=(r()*1390+1390-t*(14+z*22)+sin(t*1.6+i)*12)%1390-26,y=(r()*750+t*(18+41*z))%750-10;
 if(front&&y>125&&y<535&&x>115&&x<1165)continue;dot(x,y,(front?2.6:1.6)*z+.55,front?'#ecf9ffac':'#e0f6ff9c')}
}

// 符印、虚空引导、鸦群、吸魂。除伤害事件外不保留粒子状态，可倒拖时间轴。
function sigil(x,y,r,angle,strength=1){if(strength<=0||r<=0)return;alpha(strength);start(x,y,angle,r/40);glow(0,0,87,'#8b06ff',.82);glow(0,0,39,'#fa82ff',.84);gem(0,0,10,10,'#ffadff','#fffaff',2);for(let i=0;i<4;i++){c.rotate(pi/2);P('M0 -44 L12 -18 0 -13 -12 -18Z',V(-44,27,'#eb8aff','#7000e5','#b137ff'),'#fff2ff',2.1)}end();end()}
function glyph(x,y,t,size,flat,op,col){if(op<=0)return;let red=col==='red',hi=mixHex(fx,'#ffffff',.27),lo=red?'#9c0f29':'#7525eb';alpha(op);start(x,y,0,1,flat);glow(0,0,size*1.24,lo,.54);start(0,0,t*26,size/140);oval(0,0,139,139,null,hi,1.8);oval(0,0,121,121,null,lo,6);c.setLineDash([3,7]);oval(0,0,113,113,null,hi,2);c.setLineDash([]);for(let j=0;j<8;j++){c.rotate(pi*.25);gem(0,-136,11,18,lo,hi,2);gem(0,-136,4,7,'#fff',null,0);L('M17 -125 L50 -113 79 -95 M41 -89 L30 -83 87 -56',hi,1.6);if(!(j%2))L('M-20 -128 L0 -167 20 -128',hi,2)}end();end();end()}
function ravenBird(x,y,s,a,f,op){alpha(op);start(x,y,a,s);F('M-27 2 L-10 -4 Q-3 -9 13 -6 L24 -5 18 -2 Q6 11 -7 6 L-23 10 -18 6Z','#100d20');pivot(-6,1,3,1,f);P('M6 0 L-12 -23 -39 -34 -28 -21 -40 -27 -31 -15 -39 -19 -25 -2Z','#130f20','#85334b',1.3);end();pivot(-3,1,-12,1,-f*.75);F('M5 0 L-16 -23 -37 -35 -28 -19 -36 -22 -20 -1Z','#17112a');end();dot(12,-4,1.7,'#ff4d4c');end();end()}
function zone(t,a,b,front){let v=t-seq.demon,h=t-seq.ray,z=pulse(v,.42,.84,4.03,4.38),p=pulse(h,-.33,.12,1.99,2.36);
 if(!front){if(stageLayer==='full'&&cfg.scene!=='none')box(0,0,W,H,'rgba(21,5,44,'+(.26*z+.22*p)+')');if(p){glyph(b.x,b.y-164,t,185,1,p*.78,'violet');glyph(a.x,572,t*1.6,187,.29,p,'violet');glow(a.x,552,96,fx,p*.57,1.9)}
 if(z){alpha(z);glow(a.x,410,405,'#7a0924',.57,1.5);glow(a.x,488,243,fx,.32);start(a.x,565,0,1,.29);oval(0,0,475,475,null,'#250d29a0',11);oval(0,0,467,467,null,'#ff1844af',2);for(let k=0;k<3;k++){start(0,0,t*105+120*k);F('M-230 128 Q-74 322 199 156 Q-21 297 -230 128Z',fx);end()}end();end()}}
 if(z){for(let i=0;i<14;i++){let q=t*(i%2?.92:1.14)+i*2.37,rx=312+(i%5)*55,sy=sin(q);if((sy>.53)!==front)continue;let x=a.x+cos(q)*rx,y=398+sy*175+sin(i*22+t*4)*34;let op=front?.82:.67;if(front&&abs(x-a.x)<138)op*=.42;ravenBird(x,y,.44+.23*(sy+1),atan2(cos(q)*.48,-sy)/deg,cos(i*13+t*14),z*op)}
 if(front)for(let [at,index,pow,kind] of seq.hits){if(kind!=='storm')continue;let u=(t-at)/.54;if(u<0||u>1)continue;for(let k=-1;k<=1;k++){let j=clamp(u-.05*k),x=lerp(b.hit[0],a.core[0],j),y=lerp(b.hit[1],a.core[1],j)-sin(pi*j)*(72+47*k);alpha(sin(j*pi));glow(x,y,40,fx,.81);ravenBird(x,y,.54,183+25*cos(j*pi),cos(24*j),.92);end()}}}
}
function beam(t,a,b){let u=t-seq.ray,s=pulse(u,-.001,0,2,2.19),burst=0,anchor=b.tip;
 for(let i=0;i<4;i++){let k=u-i*.625;if(k>=0&&k<.26)burst=1-ramp(k,0,.24)}
 let on=pulse(u,-.35,.012,2.05,2.48);if(on){let sign=[b.eye[0]-109,b.eye[1]-4];anchor=sign.map((v,i)=>lerp(anchor[i],v,on))}
 if(s>0){let [x,y]=anchor,[X,Y]=a.hit,d=hypot(X-x,Y-y);alpha(s);start(x,y,atan2(Y-y,X-x)/deg);let env=(phase,freq,amp)=>{let ar=[];for(let i=0;i<=44;i++){let q=i/44;ar.push(d*q,amp*sin(pi*q)*sin(freq*q-t*14+phase))}return ar};let center=env(.3,8,4);line(center,'#6216ff52',47+13*burst);line(center,'#bd20ff70',28+13*burst);line(center,fx,14+8*burst);for(let i of [1,-1])line(env(i*2,18,20+burst*8),i>0?'#69f6ff':'#fda8ff',3.3+burst);line(center,'#fff8ff',8+burst*5);for(let i=0;i<4;i++){let q=(u*2.44+.25*i+2)%1;cross(q*d,0,6+burst*8,'white',.16,t*220)}end();glow(X,Y,78+burst*34,fx,.85);cross(X,Y,26+burst*41,'#fff',.12,t*115);end()}
 let strength=1-b.ko;if(strength>0){let visible=s>0?1:1-.82*pulse(u,-.29,-.16,-.15,.01);sigil(...anchor,28+sin(t*tau*5/6.4)*2+on*21+b.flare*9,(t*84.375)%360,strength*visible);if(s>0){alpha(s);line([...b.eye,...anchor],'#8e38f9',6);line([...b.eye,...anchor],'#f2bfff',2);end()}}
}
function ring(x,y,elapsed,span,radius,tint){if(elapsed<0||elapsed>span)return;let u=elapsed/span,r=(1-(1-u)**2)*radius;alpha((1-u)**1.5);glow(x,y,r+7,tint,.35);oval(x,y,r,r,null,tint,16*(1-u)+1);oval(x,y,r*.94,r*.94,null,'#fff8e3',3);for(let j=0;j<23;j++){let a=j*tau/23;start(x,y,a/deg);let l=(.88+.22*cos(j*20))*r;poly([l,-3,l+34+21*sin(j*8),0,l,3,l-44,0],j%3?tint:'#fff1af');end()}end()}
function impact(x,y,s,m,big){if(s<0||s>.43)return;let z=s/.43,hit=1-ramp(z,.12,.73),tint=m?fx:fx;glow(x,y,104+36*big,tint,hit*.86);alpha(1-z);start(x,y,z*14,1+big*.44);for(let i=0;i<14;i++){start(0,0,i*137);let u=16+(50+8*(i%5))*(1-(1-z)**3);poly([u-17,-1,u,-5,u+19,1,u,3],i%2?(m?'#ecabff':'#ff9738'):m?'#7834ff':'#791529');end()}cross(0,0,hit*41+13,'#fff9dd',.22,-18);cross(0,0,hit*62,'white',.08,14);end();end()}

const sockets=new Map();let trace=[];
// 采样每次离手时的指尖和命中时的胸口坐标。
function socket(t,id,name){let key=[mode,t,id,name].join('/');if(!sockets.has(key)){let o=pose(t,id);c.save();c.beginPath();c.rect(0,0,0,0);c.clip();actor(o);c.restore();sockets.set(key,o[name])}return sockets.get(key)}
function projectile(t,event,actors){let [at,id,variant,span]=event,s=t-at;if(s<-.18||s>span+.05)return;
 let A=s<0?actors[id].tip:socket(at,id,'tip'),B=socket(at+span,1-id,'hit'),m=id===1,shade=m?fx:fx;
 if(s<.14){let k=pulse(s,-.18,-.01,.012,.14);glow(...A,68,shade,k);cross(...A,k*41,'#fff7be',.17,120*s)}if(s<0||s>span)return;
 let u=s/span,arc=[10,-23,34][variant],x=lerp(A[0],B[0],u),y=lerp(A[1],B[1],u)+sin(u*pi)*arc;
 trace.push({id,at,x,y,A,B,u});start(x,y,atan2(B[1]-A[1]+arc*pi*cos(u*pi),B[0]-A[0])/deg);let len=min(hypot(x-A[0],y-A[1]),180);glow(0,0,65,shade,.86,1.34);
 if(m){poly([-len,0,-3,-16,24,0,0,16],G(-len,0,5,0,'#ad4bff00',fx,'#fffaff'));for(let i of [-1,1]){let points=[];for(let j=0;j<=27;j++){let k=j/27;points.push(-len*k,sin(k*pi)*16*sin(k*10+i*2-t*19))}line(points,i===1?'#f6acff':'#67fcff',2.4)}
 P('M-41 0 L-5 -27 43 0 -5 27Z','#932aff96','#f5ceff',2.2);P('M-22 0 L-4 -19 33 0 -4 19Z','#fff','#d3ffff',3);cross(0,0,30,'white',.14,0)}
 else{for(let j=-1;j<=1;j++){start(0,j*5,-j*(7+3*cos(30*t)));poly([-len,0,-len*.56,-8,-len*.65,-14,-12,-10,19,0,-14,14,-len*.57,13,-len*.43,5],G(-len,0,0,0,'#17081d19','#250a22','#dd0a2d'));poly([-len*.74,0,-9,-6,27,0,-13,5],'#ff2f1c');end()}
 F('M-61 0 L-16 -13 8 -11 33 0 0 11 -22 8Z','#ffac19');F('M-40 0 L-7 -6 24 0 -7 6Z','#fffcd4');cross(6,0,25,'#fff9b4',.1,0)}end()}
function air(t,o){if(o.ko||o.channel||o.power||o.flare)return;let dt=(t+.63)%3.2;if(dt>.99)return;let side=o.id?-1:1;alpha(.39*sin(dt*pi));let x=o.eye[0]+side*(53+dt*55),y=o.eye[1]+33-dt*37;for(let i=0;i<4;i++)glow(x+side*9*i,y+6*sin(i*5+t*3),13+dt*15,'#eefaff',.61);end()}


// Character construction. One origin on the floor, pelvis/chest hierarchy, two-bone solves.
const who=cfg.hero, pl=cfg.plan, kind=cfg.kind, action=cfg.action, fx=cfg.color, style=cfg.style,
 duck=style==='duck', toy=style==='toon', brave=style==='hero', idx=Number(who.num), role=who.role, hat=who.hat;
let reverse=false, stageLayer='full', detail=false, poseOnly=false;
function mixHex(a,b,k){
 let A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16);
 return '#'+[16,8,0].map(s=>Math.round(lerp((A>>s)&255,(B>>s)&255,k)).toString(16).padStart(2,'0')).join('');
}
const pale=(a,k=.4)=>mixHex(a,'#fff8f0',k), deep=(a,k=.5)=>mixHex(a,'#090b26',k);
const coat=cfg.art?.coat||who.coat, trimColor=cfg.art?.trim||who.fx, hair=cfg.art?.hair||who.hair,
 enamel=pale(coat,.26), night=deep(coat,.67), light=pale(trimColor,.67), shade=deep(trimColor,.43),
 metal=idx%4===1||role==='翎'?'#b6dbff':'#f5ba62', darkMetal=deep(metal,.62),
 edge=duck?ink:deep(coat,.84), weight=duck?6:brave?3.2:3.5;
const skin=['#f8bd91','#ffcead','#ca7c51','#f5b887','#ec9c75'][idx%5];
const theme=(y,h,col=coat)=>V(y,h,pale(col,.38),col,deep(col,.55)),
 steel=(y,h,col=metal)=>V(y,h,'#fffce4',pale(col,.3),col,deep(col,.47),col),
 bodyFill=(x,y,r,col)=>R(x,y,r,pale(col,toy?.5:.34),[.51,col],deep(col,.54)),
 outline=(d,f,w=weight)=>P(d,f,edge,w);
function ornament(x,y,r,col=trimColor){
 gem(x,y,r,r*1.32,metal,edge,weight*.66);gem(x,y,r*.69,r*.94,theme(y-r,2*r,col),deep(col,.62),1.8);
 poly([x,y-.83*r,x+r*.53,y,x,y+.16*r,x-r*.5,y],pale(col,.7));dot(x-r*.16,y-r*.36,r*.18,'#fffef8')
}
function IK(A,B,u,v,side=1){
 const d=max(.001,hypot(B[0]-A[0],B[1]-A[1])),cap=clamp(d,abs(u-v)+.01,u+v-.01);
 const dx=(B[0]-A[0])/d,dy=(B[1]-A[1])/d,l=(cap*cap+u*u-v*v)/(2*cap),h=sqrt(max(0,u*u-l*l))*side;
 return [[A[0]+dx*l-dy*h,A[1]+dy*l+dx*h],[A[0]+dx*cap,A[1]+dy*cap]];
}
function tapered(a,b,r,s,col,accent=false){
 let len=hypot(a[0]-b[0],a[1]-b[1]);
 start(...a,atan2(b[1]-a[1],b[0]-a[0])/deg);
 let path=new Path2D();path.moveTo(0,-r);path.lineTo(len,-s);path.arc(len,0,s,-pi/2,pi/2);path.lineTo(0,r);path.arc(0,0,r,pi/2,1.5*pi);
 paint(path,theme(-r,r*2,col),edge,weight*.81);
 poly([-r*.28,-r*.71,len*.8,-s*.7,len*.56,-s*.41,0,-r*.36],pale(col,.34));
 if(accent){
  poly([len*.37,-r,len*.64,-r*.95,len*.94,s*.86,len*.67,r*.94],steel(-r,r*2),edge,1.65);
  line([len*.34,-r*.6,len*.54,r*.58],light,1.7)
 }
 end()
}
function headTop(p){
 if(signatureHead(p))return;
 const hairHi=pale(hair,.48), low=deep(hair,.46), col=deep(hair,.21);
 if(hat==='帽'){
  pivot(-19,-55,p.flow*.35);
  outline('M-95 -5 Q-102 -69 -162 -59 Q-125 -120 -56 -115 Q4 -125 48 -43 L66 -8Z',theme(-125,119));
  F('M-154 -63 Q-120 -105 -52 -105 L-86 -93 -58 -90 Q-104 -99 -154 -63',enamel);ornament(-159,-56,9);end();
  outline('M-104 1 Q-82 -95 14 -82 Q60 -73 94 -20 L65 -21 Q12 -47 -67 0Z',bodyFill(-26,-74,105,coat));
  outline('M-115 9 Q-52 -57 31 -47 Q82 -38 108 -10 Q66 -33 10 -24 Q-53 -19 -101 27Z',steel(-50,65));
  ornament(36,-38,14);return
 }
 if(hat==='兜'||hat==='巾'){
  outline('M-99 56 Q-130 -24 -71 -104 Q-31 -94 11 -88 Q72 -86 87 -8 Q41 -47 -24 -26 L-64 3 -68 66Z',bodyFill(-59,-77,118,coat));
  F('M-101 30 Q-106 -50 -67 -97 Q-28 -75 14 -81 Q-59 -68 -101 30',enamel);
  L('M-73 48 Q-92 -17 -23 -38 Q31 -55 77 -23',metal,5);
  if(hat==='巾')outline('M-100 -5 Q-48 -51 71 -36 L82 -12 Q-8 -30 -73 14Z',steel(-39,55,trimColor),3);
  ornament(26,-39,13);return
 }
 if(hat==='盔'){
  outline('M-88 37 L-112 -43 -68 -33 Q-59 -100 8 -93 Q68 -82 81 -12 L53 -9 24 6 -23 -17 -55 42Z',steel(-92,130,coat));
  outline('M-82 -40 L-59 -57 25 -29 77 -46 87 -25 23 -1Z',steel(-54,69),4);
  outline('M12 -13 L-6 -117 31 -93 46 -37 29 -10Z',steel(-112,112),4);
  ornament(25,-27,12);return
 }
 if(hat==='角'||hat==='耳'||hat==='羽'){
  for(let s of [1,-1]){
   start(0,0,0,s,1);
   if(hat==='角'){
    outline('M48 -42 Q113 -71 118 -115 Q154 -57 70 -13Z',steel(-112,104,darkMetal));
    F('M57 -43 Q115 -72 119 -106 Q120 -57 67 -31Z',metal);
    L('M82 -59 L100 -42 M104 -73 L116 -58',darkMetal,4)
   }else if(hat==='耳'){
    start(0,0,p.hair*s);
    outline('M27 -55 Q68 -103 109 -108 L88 -32 58 -14Z',bodyFill(81,-89,77,hair));
    outline('M53 -51 L98 -95 79 -34Z',theme(-94,60,trimColor),3);
    F('M73 -33 L57 -63 83 -48 78 -60 83 -48 72 -14Z',hairHi);end()
   }else{
    outline('M46 -42 L70 -101 70 -76 118 -121 101 -80 141 -89 97 -38 118 -43 61 -3Z',theme(-110,93,coat));
    F('M66 -32 L105 -92 89 -58 127 -82Z',light)
   }
   end()
  }
 }
 if(hat==='束'||hat==='双'||hat==='鬃'){
  for(const j of hat==='双'?[1,-1]:[-1]){
   start(j*58,-56,5-p.flow*.2,j,1);
   if(hat==='双'){
    oval(20,-13,36,34,bodyFill(26,-31,44,hair),edge,weight);
    L('M7 -30 Q23 -45 38 -27',hairHi,4);ornament(9,-2,11)
   }else{
    outline('M-22 9 Q39 -93 132 -47 L103 -44 141 -25 Q107 -28 93 -3 Q45 12 30 40Z',theme(-73,111,hair));
    F('M-5 6 Q51 -75 110 -47 Q58 -53 22 7Z',hairHi);ornament(5,3,14)
   }
   end()
  }
 }
 pivot(-12,-38,p.hair*.73);
 outline('M-89 30 Q-113 8 -97 -42 L-126 -36 Q-102 -64 -61 -68 L-84 -84 Q-39 -106 5 -83 Q77 -93 91 -20 Q48 -32 25 -47 Q2 -14 -40 -4 L-31 -26 Q-60 -21 -68 43Z',bodyFill(-44,-75,114,hair));
 F('M-99 -41 Q-57 -84 12 -74 Q-60 -70 -75 -48 L-59 -53 -93 -15Z M-45 -9 Q-8 -39 5 -62 Q-2 -30 -45 -9',col);
 F('M-94 -53 Q-41 -93 5 -74 L-19 -70 6 -62 -21 -64 -9 -59 Q-56 -65 -94 -53Z',hairHi);
 L('M-75 -53 Q-53 -66 -35 -65 M25 -74 Q55 -72 69 -52',pale(hair,.8),toy?4:2.5);end();
 if(hat==='冠'||role==='甲'||hat==='羽'){
  outline('M-84 -44 L-53 -56 7 -32 30 -76 52 -34 84 -57 76 -24 31 -10 -24 -24Z',steel(-76,72),3.6);
  ornament(29,-30,12)
 }else if(idx%3===0){
  L('M-84 -16 Q-52 -55 -16 -48',metal,6);ornament(-71,-28,9)
 }
}
function eyeDraw(x,y,size,p,far=false){
 start(x,y,0,size*(far?.56:1),size*max(.035,1-p.blink));
 const iris=deep(trimColor,.2), luminous=hat==='盔'||hat==='巾';
 if(toy){
  oval(0,0,22,27,V(-26,54,'#e4c7c2','#fff5e8','#fff9ff'),edge,3);
  oval(5,1,16.5,23,bodyFill(10,15,25,iris),edge,2.3);
  oval(6,-3,10,16,ink);dot(1,-13,6,'#fffefa');dot(12,-5,2.5,'#fff');L('M-19 -12 Q-2 -40 23 -13',edge,4.8)
 }else{
  outline('M-27 -12 Q-21 23 6 19 Q23 14 23 -4Z',V(-14,38,luminous?light:'#fff5fc','#edecfe'),3.4);
  oval(8,3,10,14,iris,edge,2.4);oval(10,3,5.4,10,ink);dot(5,-2,4,'#fff');
 }
 end();
 start(x,y,brave?4:2,size*(far?.49:1),size);
 if(!toy)outline('M-35 -21 L-19 -24 30 -8 26 -2 -20 -11Z',deep(hair,.58),3);
 else L('M-25 -34 Q-16 -43 9 -37',deep(hair,.55),5);
 end()
}
function face(p){
 const mask=hat==='盔'||hat==='巾',skinTone=mask?deep(coat,.58):skin;
 if(duck){
  outline('M-87 -18 Q-75 -84 11 -78 Q85 -71 74 21 Q76 55 41 70 Q-14 91 -71 48 L-86 54 -79 21 -96 18Z',V(-46,140,mask?deep(coat,.34):'#fffefa',mask?night:'#fff5e6',mask?ink:'#c4b2c3'));
  if(!mask)F('M-69 -9 Q-67 59 7 69 Q-61 70 -83 9 L-57 27Z','#e1d8dd');
  eyeDraw(-4,10,1,p);eyeDraw(56,8,.83,p,true);
  start(-274,-182,0,.9,.85);bill({open:p.shout});end()
 }else{
  const long=brave?1:.97;
  start(0,0,0,1,long);
  outline(toy?'M-80 -26 Q-59 -81 20 -65 Q84 -52 77 7 Q89 51 49 72 Q-3 95 -54 57 Q-81 30 -80 -26Z':'M-75 -34 Q-42 -77 24 -70 Q80 -58 76 -8 L73 19 80 32 64 38 56 67 33 83 -25 68 -68 24Z',bodyFill(29,-8,105,skinTone),weight+1);
  oval(-66,23,18,24,bodyFill(-62,14,32,skinTone),edge,weight);
  L('M-73 23 Q-62 8 -59 29',deep(skinTone,.36),3);ornament(-67,46,7);
  if(toy){
   eyeDraw(-11,8,.96,p);eyeDraw(52,5,.87,p,true);
   if(!mask){glow(-32,33,23,'#fa706e',.39,1.29);glow(63,29,17,'#f66563',.26);oval(26,30,9,6,bodyFill(27,26,10,skin));L('M14 50 Q26 59 43 45','#782f34',3.5)}
  }else{
   F('M-53 12 L-14 34 3 53 28 79 -23 66 -54 46Z',deep(skinTone,.16));
   eyeDraw(0,8,.77,p);eyeDraw(57,5,.68,p,true);
   if(!mask){poly([40,7,51,31,33,35,39,29],deep(skinTone,.29));L('M20 51 L34 48 52 49','#7f3336',3);L('M28 57 L39 57',pale(skin,.68),2.7)}
  }
  if(hat==='巾'||hat==='盔')outline('M-56 16 L13 39 37 22 76 29 60 67 28 86 -23 66Z',steel(18,75,coat),3.5);
  if(p.shout>.35&&!mask)oval(30,52,12,4*p.shout,'#7d383e');
  end()
 }
 headTop(p);accessory(p);
 if(art&&cfg.art?.patch){
  const a=cfg.art;start(5,4,0,1,1);
  oval(0,0,77,79,night,metal,4);c.beginPath();c.ellipse(0,0,74,76,0,0,tau);c.clip();
  const w=(art.naturalWidth||art.width),h=(art.naturalHeight||art.height),s=155/min(w,h)*a.zoom;
  c.drawImage(art,-a.x*w*s,-a.y*h*s,w*s,h*s);end()
 }
 p.eye=screen(52,7);
}

function mantle(p,ys){
 if(signatureBack(p,ys))return;
 start(-33,ys+8,p.flow*.53-4);
 if(role==='翎'||kind==='翼'&&p.flying>.02||kind==='变'&&p.flying>.02){
  for(let d of [1,-1]){
   start(d*37,10,0,d,1);
   const amp=p.flying;
   start(0,0,133-amp*139+sin(p.time*9)*12*amp,.45+.56*amp);
   for(let i=0;i<6;i++){
    start(0,0,-39+i*12+cos(i*.84+p.time*8)*3,1-i*.045,1);
    outline('M0 0 Q98 -84 222 -28 Q169 -26 154 -8 L181 -10 Q101 54 0 0Z',theme(-44,69,i%2===1?night:coat),5);
    F('M13 -9 Q123 -72 207 -32 L146 -32 169 -29 Q84 -14 55 -3Z',i%2===1?trimColor:enamel);end()
   }
   end();end()
  }
 }
 if(role==='灵'||role==='杖'||hat==='耳'){
  for(let j=0;j<(hat==='耳'?4:2);j++){
   start(0,8,-16+j*10+sin(p.time*tau/1.6+j)*7,.93+j*.068);
   outline('M0 0 C-68 57 -151 -5 -191 65 L-142 47 Q-169 56 -175 85 Q-131 54 -76 60 Q-16 68 0 0Z',theme(11,68,j%2?coat:trimColor),4);
   F('M-17 21 C-70 69 -144 16 -177 57 Q-139 30 -80 46 Q-34 50 -17 21',pale(j%2?coat:trimColor,.58));
   end()
  }
 }else{
  outline('M23 -14 Q-59 0 -89 96 L-133 131 -83 119 -84 150 -41 131 -45 150 18 138 65 122Z',theme(0,145,idx%2?deep(coat,.22):shade));
  F('M4 -4 Q-57 31 -84 111 L-44 74 -57 114Z',enamel);L('M-88 110 L-65 100 -72 127 -41 111 -36 120 7 115',metal,4);
 }
 end()
}
function body(p,ys){
 const wide=role==='甲'||role==='拳',y=ys;
 start(0,0,0,wide?1.17:brave?.87:1,1);
 if(role==='杖'||role==='灵'||role==='翎'){
  pivot(-4,-11,p.flow*.19);
  outline('M-39 -43 L42 -38 Q49 14 78 47 L20 39 9 53 -41 39 -87 48 Q-63 25 -39 -43Z',theme(-33,90));
  F('M-37 -13 L-63 39 -32 28 -12 43 -16 7Z',enamel);L('M-74 37 L-40 28 8 41 21 29 65 38',metal,4);end()
 }
 start(0,0,0,1,-y/100);
 outline('M-67 -94 Q-31 -117 40 -107 L71 -89 50 -56 38 5 -40 6 -50 -55Z',bodyFill(-24,-87,96,coat));
 F('M-61 -92 L-33 -94 -4 -43 -6 -14 -36 -26Z',deep(coat,.49));
 outline('M-65 -98 L-28 -111 19 -74 46 -105 65 -95 44 -66 18 -48 -27 -64Z',steel(-112,69,wide?metal:enamel),weight*.8);
 F('M-54 -97 L16 -62 49 -93 17 -56 -21 -72Z',night);
 L('M-40 -48 L1 -28 27 -34 46 -50',metal,4);
 if(wide)outline('M-40 -50 L16 -37 48 -50 39 -20 11 -11 -38 -27Z',steel(-52,47,coat),3);
 ornament(16,-66,15);
 outline('M-43 -20 L11 -12 41 -22 40 -4 8 5 -41 -3Z',V(-24,30,metal,darkMetal,night),3.8);
 ornament(10,-7,10);
 if(role==='刃'||role==='弓'||role==='拳'){
  outline('M-73 -116 L-43 -121 Q-4 -101 54 -120 L65 -97 Q36 -86 3 -81 Q-51 -91 -73 -116Z',theme(-120,44,shade),4);
  L('M-42 -110 Q0 -92 49 -108',trimColor,3)
 }
 end();end()
}
function limbFoot(p,far,y){
 const d=far?1:-1,base=[d*(brave?28:33),y],step=(p.cycle+(far?.5:0))%1;
 const run=p.walk, swing=sin(pi*clamp((step-.5)*2)),len=brave?43:29;
 let x=d*(brave?47:43)+run*((step<.5?1-4*step:-1+2*smooth(2*step-1))*len-d*28);
 let footY=-18-run*swing*34-p.flying*(far?19:43)-max(0,p.wind)*4*(far?0:1);
 x+=p.drive*(far?25:-22)+p.flying*(far?22:-11);
 let extent=brave?85:toy?62:53;
 const [knee,ankle]=IK(base,[x,footY],extent,extent,-1);
 tapered(base,knee,brave?23:24,19,far?night:deep(coat,.46));
 tapered(knee,ankle,21,15,far?deep(coat,.53):coat,true);
 if(!duck){
  ornament(...knee,9);
  start(...ankle,(run*swing*25+p.flying*20)*(far?1:.75));
  outline('M-19 -19 L12 -19 17 -5 37 3 Q44 6 39 16 L-18 16Z',theme(-17,39,far?night:deep(coat,.27)),4.1);
  F('M-16 8 L38 9 38 15 -15 15Z',metal);
  L('M-15 -10 L10 -5 17 -9',metal,4);end()
 }else foot(ankle[0],ankle[1]+7,run*swing*24+p.flying*19,false,far,!swing);
 p.joints.push([base,knee,ankle].map(a=>screen(...a)))
}
function weapon(p,a){
 const r=role, ac=trimColor, k=p.charge;
 if(r==='刃'){
  outline('M-45 -6 L-44 7 29 8 30 -9Z',steel(-10,21,darkMetal),4);
  outline('M23 -12 L86 -16 152 -11 191 1 145 18 111 14 86 20 25 12Z',V(-17,38,'#fffdef',metal,deep(coat,.25),light),4.3);
  poly([32,-5,112,-7,178,1,107,6,47,5],theme(-7,15,ac));line([58,0,99,0,115,-3,158,1],light,2.5);
  outline('M11 -19 L8 -49 24 -34 32 -10 53 0 30 12 19 45 11 56 11 15Z',steel(-40,87),4);ornament(23,0,12);
  p.tip=screen(186,0)
 }else if(r==='弓'){
  L('M19 -107 L-20 2 19 106',light,2.2);
  for(let s of [-1,1]){start(0,0,0,1,s);
   outline('M9 2 Q49 21 44 64 L72 56 18 118 24 89 5 96 25 54 Q31 28 -8 14Z',steel(1,113,coat),4);
   L('M9 7 Q47 29 34 65 L50 62 25 96',metal,5);end()}
  ornament(13,0,15);
  if(k&&!poseOnly){alpha(k);line([-38,0,105,0],light,4);gem(92,0,22,9,light,metal,1.6);end()}
  p.tip=screen(21,0)
 }else if(r==='铳'){
  // Stylised light emitter with a suspended energy cell.
  outline('M-10 -17 L20 -29 75 -27 109 -13 107 12 68 17 46 25 -7 15Z',steel(-28,54,coat),4.2);
  outline('M-18 -6 L4 -37 59 -30 44 -18 73 -8 24 12 -3 7Z',steel(-38,56),3.8);
  poly([49,-3,111,-9,109,3,76,11],night);line([35,-1,101,-2],light,4);ornament(26,-4,13);
  gem(112,-2,11,15,trimColor,light,2);p.tip=screen(117,-2)
 }else if(r==='杖'){
  outline('M-121 -7 L132 -9 138 7 -110 9 -138 1Z',steel(-10,20),4.5);
  for(let s of [-1,1]){start(0,0,0,1,s);outline('M76 4 Q103 61 174 31 Q129 35 115 -5Z',steel(0,47),3.8);end()}
  ornament(139,0,23);cross(134,-8,10,white,.26,18);p.tip=screen(161,0)
 }else if(r==='拳'||r==='甲'){
  outline('M-30 -22 L-2 -39 36 -31 45 -6 37 19 12 31 -24 20Z',steel(-34,64,coat),4.4);
  L('M29 -24 L36 -3 30 12 22 17 M13 -29 L21 -6 15 21',metal,4);ornament(-4,-4,15);
  p.tip=screen(46,0)
 }else{
  if(!poseOnly){
   start(49,0,p.time*96,1+k*.25);
   for(let i=0;i<4;i++){c.rotate(pi/2);gem(0,19,4,9,ac,light,1.9)}
   end();glow(49,0,27+k*24,ac,.55);gem(49,0,11,15,theme(-14,27,ac),light,2.3)
  }
  p.tip=screen(49,0)
 }
}
function armFull(p,far,y){
 const d=far?1:-1,large=role==='甲'||role==='拳',w=large?27:22;
 const A=[d*(large?63:brave?52:61),y+9],target=far?p.far:p.near, sz=brave?88:duck?75:81;
 const [B,C]=IK(A,[A[0]+target[0],A[1]+target[1]],sz,sz,1);
 p.joints.push([A,B,C].map(a=>screen(...a)));
 tapered(A,B,w,w-3,far?night:deep(coat,.43));
 tapered(B,C,w+2,w-3,far?deep(coat,.39):coat,true);
 start(...C,target[2]);
 if(!heldItem(p,far)&&!far)weapon(p,target[2]);
 if(far||!['甲','拳'].includes(role)){
  const feel=duck?'#fff6ed':skin;
  outline('M-11 -16 L4 -23 20 -19 25 -10 23 8 12 17 -12 14Z',bodyFill(7,-11,30,far?deep(feel,.36):feel),weight*.76);
  if(role==='灵'||role==='翎'){
   for(let i=0;i<3;i++)link([6,-11+i*8],[24+7*cos(i*3.7),-19+i*12],5,4,far?deep(feel,.4):feel,edge,2);
  }else L('M9 -7 L20 -3 M7 1 L20 4',deep(feel,.41),2.6);
  outline('M-21 -22 L-6 -18 -7 18 -24 21Z',steel(-24,48),3)
 }
 end();
 start(...A,(C[0]-A[0])*.095,far?.86:1);
 if(large||role==='刃'||role==='翎'){
  outline('M-50 -10 L-34 -39 4 -42 32 -26 43 -2 7 33 -25 26Z',steel(-45,80,far?night:coat),weight);
  F('M-47 -10 L-30 -34 6 -39 30 -23 6 -28 -23 -23Z',metal);
  if(!far)ornament(-3,-8,12)
 }else{
  oval(0,0,30,27,bodyFill(-7,-13,40,far?night:coat),edge,4);
  L('M-24 0 Q-1 16 26 -5',metal,4)
 }
 end()
}
function drawRig(p){
 const height=brave?160:toy?116:92;
 const ys=brave?-115:toy?-103:-98;
 const thick=duck?.99:toy?.95:.98;
 const mag=thick*(p.mag||1);
 start(p.x,p.y,p.rot,mag*(p.faceDir||1),mag);
 underFeet(p);
 const hipY=-height+p.lower;
 limbFoot(p,true,hipY);limbFoot(p,false,hipY);
 start(0,hipY,p.bend,1+p.wind*.031,1-p.wind*.059);
 const shoulder=ys-p.breath*4;
 mantle(p,shoulder);armFull(p,true,shoulder);body(p,shoulder);collar(p,shoulder);
 p.core=screen(3,shoulder+30);p.hit=screen(18,shoulder+18);
 start(brave?10:8,shoulder-(brave?54:toy?71:76),p.head,duck?1:brave?.62:1.06);
 face(p);end();
 armFull(p,false,shoulder);frontItem(p,shoulder);
 end();end()
}



// Pose and event clocks. Positions are evaluated from absolute time, including on reverse seeks.
const auth=duck&&!cfg.art&&['swain','malzahar'].includes(who.id), isMage=who.id==='malzahar',
 baseMove=action!=='skill', closeMove=baseMove?action==='attack'&&('刃甲拳'.includes(role)||who.id==='belveth'):'突影跃斩劈刺旋'.includes(kind),
 supportive=pl.self||baseMove&&action!=='attack', solo=action==='idle'||action==='walk'||action==='hurt',
 hitSpot=972, floorY=578;
if(pl.special&&!baseMove){mode=kind==='翼'?4:5;seq=clips[mode]}
else{
 mode=action==='idle'?1:action==='walk'?2:3;
 seq=sequence('独立动作',pl.len,action==='attack'&&auth?pl.shots.map((t,i)=>[t,isMage?1:0,i,.445,pl.damage[i]]):[],-10,-10,action==='walk'?2:0);
 if(action==='hurt')seq.hits=[[pl.hit,isMage?1:0,133,'bolt']];
}
function tableTime(t,pairs){
 if(t<=pairs[0][0])return pairs[0][1];
 for(let i=1;i<pairs.length;i++){
  let a=pairs[i-1],b=pairs[i];if(t<=b[0])return lerp(a[1],b[1],clamp((t-a[0])/max(.00001,b[0]-a[0])))
 }
 return pairs.at(-1)[1];
}
function sampleSpecial(t){
 if(kind==='握')return tableTime(t,[[0,0],[pl.hit,.86],[pl.finish,2.86],[pl.len,4]]);
 return tableTime(t,[[0,0],[pl.cast,1.14],[pl.hit,1.31],[pl.finish,4.89],[pl.len,5.6]])
}
function reaction(t,hits){
 let z=0,v=0;
 for(let at of hits){let d=t-at;if(d<0||d>.5)continue;z+=pulse(d,0,.057,.07,.34);v+=1-ramp(d,0,.2)}
 return [min(1.24,z),min(1,v)]
}
function position(t,stand=false){
 const T=pl.len;
 const idle=stand||action==='idle', stride=action==='walk'&&!stand, hurt=!stand&&action==='hurt';
 const isAA=!stand&&action==='attack', skill=!stand&&action==='skill';
 const k=isAA?(closeMove?'斩':role==='弓'?'矢':'弹'):kind;
 const q=t*tau/3.2, cycle=(t/.8+32)%1, breath=(.87+.13*cos(q*.5))*sin(q)-.12*sin(2*q);
 const u=stand?.31:t%6.4, wob=sin(q-.53);
 let x=stand||solo?640:supportive?620:closeMove?398:330, y=floorY,
  lower=0,bend=2.8+1.1*wob,head=-1.8*wob,flow=-4-3.5*cos(q-.36),rot=0,
  blink=max(...[1.3,3.37,5.9].map(z=>pulse(u,z,z+.05,z+.087,z+.16))),
  walk=0,drive=0,flying=0,charge=0,wind=0,shout=.035,push=0,alphaBody=1,ff=0,reel=0;
 const restAngle=role==='杖'?-58:role==='刃'?-33:role==='弓'?-9:role==='铳'?-12:role==='甲'?21:-18;
 let near=role==='杖'?[126+4*wob,66-5*breath,restAngle+wob*2]:
 role==='弓'?[121,59-4*breath,-10+wob*3]:
 [role==='甲'?36:role==='刃'||role==='铳'?83:45+4*wob,89-breath*6,restAngle+2*wob];
 let far=[69+wob*4,53-breath*6,-8+wob*3];
 const blendPose=(ar,b,f)=>{for(let i=0;i<3;i++)ar[i]=lerp(ar[i],b[i],clamp(f))};
 if(isMage||role==='灵'&&idx%2===0)y-=16+7*breath;
 if(stride){
  walk=1;let z=-cos(cycle*tau);
  lower+=6*cos(cycle*tau*2)-6;bend+=5-z*6;head-=3-z*4;flow-=17-z*4;
  const dist=brave?172:auth?84.48:116;
  if(cfg.travel!==false)x=640+(t-1.6)/.8*dist*(duck&&!auth?.99:brave?.98:toy?.95:1);
  blendPose(near,[72+48*z,76-19*z,restAngle+z*16],1);blendPose(far,[20-z*65,89+11*z,8-z*24],1)
 }
 if(hurt){
  let [j,z]=reaction(t,pl.hits);x-=24*j;blink=max(j,blink);rot-=8*j;head-=13*j;lower-=j*11;
  bend-=10*j;flow+=j*15;reel=z;blendPose(near,[-54,44,42],j);blendPose(far,[116,10,-34],j);
 }
 if(!idle&&(isAA||skill)&&!pl.signature){
  const rests=isAA?pl.shots:[pl.cast];
  for(const [ix,at] of rests.entries()){
   const hit=isAA?pl.hits[ix]:pl.hit, stop=isAA?hit+.19:pl.finish, lead=isAA?at-.56:max(.045,min(.22,at*.21)),
    endAt=isAA?stop+.55:T-.05;
   if(t<lead||t>endAt)continue;
   let squeeze=pulse(t,lead,lerp(lead,at,.52),lerp(lead,at,.7),at),
    release=pulse(t,lerp(lead,at,.67),at,at+.053,min(endAt,at+.46)),
    full=pulse(t,lerp(lead,at,.71),at,max(at+.058,stop-.04),min(endAt,stop+.37)),
    stay=pulse(t,at-.10,at+.1,max(at+.12,stop-.07),min(endAt,stop+.32)),
    bodyPulse=0;
   const dates=isAA?[hit]:pl.hits.length?pl.hits:[at];
   for(let dt of dates)bodyPulse+=pulse(t,dt-.084,dt+.017,dt+.047,dt+.21);
   bodyPulse=min(1.17,bodyPulse);
   charge=max(charge,pulse(t,lead,at-.11,at+.02,at+.24));
   wind=max(wind,squeeze);push=max(push,release,bodyPulse);drive=max(drive,.72*release+.24*stay);
   shout+=.45*release+.35*bodyPulse;
   const pow=cfg.force, variant=isAA?ix:cfg.seed%3;
   bend+=(-12*squeeze+13*release-5.7*bodyPulse+5*stay)*pow;
   head+=(6*squeeze-10*release+2*bodyPulse)*pow;
   lower+=(squeeze*16-6*release+bodyPulse*6)*pow;
   flow-=pow*(15*release+7*stay+(squeeze*7));
   x+=pow*(-13*squeeze+16*release-9*bodyPulse);
   let startHand=[[47,39,-40],[-64,68,63],[13,114,19]][variant],go=[147,-15,0];
   if(k==='矢'){startHand=[95,7,-9];go=[147,2,-2];blendPose(far,[69,-4,-23],squeeze);blendPose(far,[-68,19,-43],release)}
   if('弹贯扇回连涌线引锁握汲'.includes(k)){
    if(role==='铳'){startHand=[62,54,-53];go=[145,-2,0]}
    if(role==='杖'){startHand=[34,93,-18];go=[128,17,-11]}
    if(k==='线'||k==='贯'){startHand=[12,110,32];go=[146,-9,-2];head-=7*squeeze;bend-=7*bodyPulse}
    if(k==='扇'){startHand=[2,101,66];go=[146,-4,-2];bend+=6*stay}
    if(k==='回'){startHand=[-72,68,75];go=[145,-31,-9];bend+=13*squeeze}
    if(k==='连'){go=[148-25*bodyPulse,2-17*bodyPulse,-8*bodyPulse];head-=5*bodyPulse}
    if(k==='引'||k==='握'||k==='汲'){
     go=[144-19*bodyPulse,15-12*bodyPulse,-8];
     flying=pulse(t,at-.36,at+.20,stop-.1,endAt-.06);
     y-=flying*(66+8*sin(8*t));bend-=flying*(7-5*bodyPulse);
     blendPose(far,[-106,-46-54*release,182],full);
    }
    if(k==='锁'){go=[136-29*bodyPulse,-20,0];bend-=15*bodyPulse}
   }
   if('落流域爆墙召阵印'.includes(k)){
    const lift=pulse(t,lead,at-.12,at-.08,at+.22);
    startHand=[-113,-20,164];go=[143,24+10*bodyPulse,-9];
    if(role==='杖'){startHand=[90,22,-73];go=[135,22,-28]}
    head-=12*lift;bend-=3*lift;
    blendPose(far,[57,-111,-53],lift);blendPose(far,[90,63,27],release*.75);
    if(k==='流'||k==='召'||k==='域'){flying=.73*full;y-=longLift(full,34);go=[123,-38,-29]}
    if(k==='墙'||k==='阵'){go=[126,-52,-42];bend-=7*full}
   }
   if('护疗能隐变环翼'.includes(k)){
    startHand=[90,36,-38];go=[-98+12*sin(t*7),-49-26*release,-154-11*release];
    const z=pulse(t,at-.1,at+.16,stop-.09,endAt-.12);
    const burst=k==='翼'?pulse(t,hit+(stop-hit)*.53,hit+(stop-hit)*.63,hit+(stop-hit)*.66,hit+(stop-hit)*.76):0;
    if(k==='护')go=[130,-10,-10];if(k==='环'){go=[100,97,63];lower+=release*21}
    if(k==='隐'){go=[-62,68,99];alphaBody=1-.71*z;x+=230*z}
    if(k==='变'||k==='翼'||k==='疗'){
     flying=z; y-=z*(57+9*cos(t*8));head-=15*z;flow-=22*z;
     if(k==='翼')x+=z*65;
     bend-=10*z;go[0]+=burst*163;go[1]+=burst*68;
     if(k==='疗')go=[-91,-42,-159];
    }
    blendPose(far,[105,-50-27*release,-32],full);
   }
   if('突跃移刺斩劈旋影'.includes(k)){
    let advance=pulse(t,at-min(.26,(at-lead)*.45),hit,stop+.07,endAt);
    const dest=(role==='刃'?hitSpot-228:hitSpot-164);
    if(isAA)advance=pulse(t,at-.38,hit,stop+.04,endAt-.02);
    if(k!=='移')x+=advance*(dest-x);
    else{x+=238*advance;alphaBody=1-.85*pulse(t,at-.06,at+.06,hit-.06,hit+.08)}
    if('突影移'.includes(k)){bend+=17*release;flow-=33*release;startHand=[-88,43,120];go=[139,18,12]}
    if(k==='跃'){
     let u=clamp((t-at)/max(.09,hit-at));
     y-=164*sin(pi*u);flying=sin(pi*u);bend-=24*flying;lower+=21*bodyPulse;
     startHand=[-89,37,-122];go=[108,89,34];
    }
    if(k==='劈'||k==='斩'||k==='旋'||k==='刺'||k==='影'){
     const blade=role==='刃', prep=k==='刺'?[23,88,19]:k==='劈'?[-75,-51,-121]:[-103,6,-152];
     let follow=0,retract=0;
     for(const atHit of dates){follow+=pulse(t,atHit-.13,atHit+.019,atHit+.084,atHit+.3);retract+=pulse(t,atHit-.33,atHit-.18,atHit-.129,atHit+.01)}
     startHand=prep;go=k==='刺'?[146,-2,0]:[132,20,blade?19:0];
     if(k==='旋'){let ang=clamp((t-at)/max(.01,stop-at))*tau*dates.length;go=[90*cos(ang)+43,58*sin(ang)+24,-32*cos(ang)];bend+=11*sin(ang)}
     else {blendPose(near,prep,clamp(retract));full=clamp(follow);bend+=10*follow;lower+=4*follow}
    }
   }
   blendPose(near,startHand,squeeze);
   blendPose(far,[28,89,31],squeeze*.69);
   blendPose(near,go,full);
   if(!'握引汲翼疗护隐变能环'.includes(k))blendPose(far,[14,99,58],release*.91);
  }
 }
 const out={x,y,lower,bend,head,flow,rot,blink,walk,drive,flying,charge,wind,shout,push,alphaBody,ff,reel,far,near,breath,cycle,time:t,hair:2*cos(q-.7)-bend*.31,joints:[]};
 outfitPose(out,stand);
 if(!stand&&pl.signature)specialPose(out,t);
 if(Scast&&role==='刃'){
   // The wrist counter-rotates as the chest leans over a grounded foot.
   const limit=22+out.flying*16-out.bend-out.rot;
   if(out.near[2]>=-20&&out.near[2]<135)out.near[2]=min(limit,out.near[2]);
   if(who.id==='yone'&&out.far[2]>=-20&&out.far[2]<128)out.far[2]=min(limit,out.far[2])
 }
 return out
}
function longLift(a,h){return a*(h+6*sin(a*pi))}
function drawSource(t,standing=false){
 const p=position(t,standing);
 alpha(p.alphaBody);
 if(auth){
  let o=pose(t,isMage?1:0);
  o.x=p.x;o.y=p.y;o.facing=1;o.scale=.96;
  if(standing){o.walk=0}
  if(!standing&&action==='skill'){
   o.tilt=p.bend;o.head=p.head;o.down=p.lower-7*p.breath;o.flow=p.flow;o.flight=p.flying;
   o.squash=.68*p.wind;o.flare=p.charge;o.channel=kind==='握'?p.flying:0;o.open=p.shout;
   o.near=isMage?[721+p.far[0]*.73,333+p.far[1]*.83,124-p.push*53]:[236+p.near[0]*.83,338+p.near[1]*.84,p.near[2]];
   o.far=isMage?[862+p.near[0]*.77,331+p.near[1]*.73,p.near[2]]:[367+p.far[0]*.76,338+p.far[1]*.76,p.far[2]]
  }
  actor(o);Object.assign(p,{tip:o.tip,core:o.core,eye:o.eye,hit:o.hit});if(isMage&&!poseOnly)sigil(...o.tip,27+sin(t*tau/1.6)*3,t*90,.9)
 }else drawRig(p);
 end();return p
}
function targetPoint(t){
 const [jerk,flash]=reaction(t,pl.hits), pulled=kind==='锁'&&action==='skill'?pulse(t,pl.hit,pl.hit+.31,pl.finish,pl.len-.08):0;
 let x=hitSpot+jerk*26-pulled*201,y=floorY-176+sin(t*tau/3.2)*7;
 if('跃环劈'.includes(kind))y-=jerk*27;
 const b={x,y,hit:[x,y],jerk,flash,turn:0,front:false};
 if(pl.signature)specialTarget(b,t);
 b.hit=[b.x,b.y];return b
}
function dummy(t){
 const b=targetPoint(t);start(b.x,b.y,7*b.jerk+b.turn);
 const blue='#53ceeb';
 if(!clean)glow(0,0,143,blue,.33);
 for(let d of [-1,1]){
  start(0,0,0,d,1);pivot(38,12,4*sin(t*tau/3.2)-14*b.jerk);
  P('M34 -34 L66 -96 84 -37 108 -59 89 14 51 54 41 13Z',V(-95,149,'#b0deff','#4777a8','#222750'),ink,6);
  F('M64 -83 L65 -12 98 -49 72 7 54 22 40 -14Z','#68bbdc');L('M40 -4 L57 25 83 -2','#f8d897',4);end();end()
 }
 P('M0 -114 L31 -57 61 -32 52 37 0 113 -52 37 -61 -32 -31 -57Z',V(-115,232,'#91caff','#2d476e','#141933','#415680'),ink,6);
 P('M0 -81 L51 -17 0 59 -51 -17Z',V(-80,134,'#effffc','#58daff','#1750b9'),'#e9c981',6);
 poly([0,-74,1,-13,-42,-18],'#bffbff');poly([0,-11,45,-15,0,52],'#1977c7');
 glow(0,-10,59,blue,.74);gem(0,-10,15,27,'#f0ffff',null,0);
 if(b.flash&& !clean)glow(0,0,140,'#fff5eb',b.flash);
 end();return b
}



// The S cast share the armature. Their silhouettes, props and follow-through live here.
const id=who.id;
const Scast='yasuo belveth fiora kayle xinzhao yone sona zaahen ambessa ivern gwen janna twistedfate ryze volibear yuumi masteryi viego'.split(' ').includes(id);
function outfitPose(o,stand){
 if(!Scast)return;
 const t=o.time,breath=o.breath,phase=t*tau/3.2;
 // Distinct stances even with all emitters and the background disabled.
 let free=stand||action==='idle'||action==='walk'||!!pl.signature&&action==='skill';
 const poseData={
  yasuo:[54,97,-16,93,57,6,3],belveth:[-25,84,-143,81,47,-4,-5],
  fiora:[105,61,-17,47,83,32,-3],kayle:[63,97,-27,95,32,-15,-4],
  xinzhao:[56,92,-13,89,47,-12,1],yone:[83,86,-26,87,54,-34,3],
  sona:[94,37,16,69,37,13,-5],zaahen:[46,103,-22,62,69,9,-4],
  ambessa:[77,76,-16,98,55,-32,4],ivern:[125,57,-59,68,31,1,-4],
  gwen:[62,96,-21,84,41,12,1],janna:[128,61,-55,59,46,20,-5],
  twistedfate:[71,75,-12,56,43,-17,-3],ryze:[65,73,-15,84,43,-20,3],
  volibear:[28,96,20,105,66,10,8],yuumi:[70,45,-28,81,36,-34,-5],
  masteryi:[65,92,-23,78,48,-17,5],viego:[59,91,-19,75,46,-23,-5]
 }[id];
 if(free){
  const [a,b,r,d,e,f,g]=poseData,z=o.walk*cos(tau*o.cycle);
  o.near=[a+3*sin(phase)-z*29,b-5*breath+z*12,r-2*cos(phase)-z*7];
  o.far=[d+4*cos(phase)+z*53,e-4*breath-17*z,f+z*13];o.bend+=g;
  if(stand&&id==='xinzhao')o.near[2]=-19
 }
 o.mag=({ambessa:1.046,volibear:1.085,ivern:1.025,yuumi:.9,gwen:.968,sona:.96,ryze:1.01})[id]||1;
 if(['belveth','sona','janna','yuumi','kayle'].includes(id)){
   o.y=floorY-({belveth:34,sona:35,janna:23,yuumi:47,kayle:24})[id]-9*breath-(floorY-o.y)*(action==='skill'&&!pl.signature?1:0);
   if(o.walk){o.walk=.12;o.near[2]=poseData[2]+sin(phase)*6;o.lower*=.44}
   o.flying=max(o.flying,.28);
 }else if(role==='灵'&&idx%2===0)o.y+=16+7*breath;
 if(stand||action!=='attack')return;
 const engaged=maxPulse(t,pl.shots,.62,.84);
 for(let j=0;j<3;j++){
  o.near[j]=lerp(poseData[j],o.near[j],engaged);
  o.far[j]=lerp(poseData[j+3],o.far[j],engaged)
 }
 o.bend+=poseData[6]*(1-engaged);
 let melee=closeMove;
 for(const [i,v] of pl.shots.entries()){
  let age=t-v;if(age<-.65||age>.92)continue;
  const cycle=pulse(age,-.59,-.24,.16,.74),back=pulse(age,-.53,-.27,-.17,.016),hit=pulse(age,-.17,-.013,.078,.42);
  const swing=[-16,20,-42][i],side=i===1?1:-1;
  if(melee){
   let reach={belveth:212,xinzhao:285,fiora:278,gwen:270,ambessa:220,volibear:197,zaahen:280,viego:265}[id]||251;
   const step=pulse(age,-.4,-.02,.205,.69);
   o.x=lerp(o.x,hitSpot-reach,step);
   let pick=i===0?[-98,17,-142]:i===1?[-19,67,17]:[-17,-81,-114];
   if(['xinzhao','fiora'].includes(id))pick=i===1?[-96,45,31]:[-63,83,-18];
   let aim=[141,12+swing*.47,swing*.61];
   if(['xinzhao','fiora'].includes(id)&&i!==1)aim=[149,-1,-2];
   if(id==='ambessa'||id==='volibear')aim=[147,21,-5];
   if(id==='belveth')aim=[128,-15,6];
   for(let j=0;j<3;j++){
    o.near[j]=lerp(lerp(o.near[j],pick[j],back),aim[j],hit);
    if(id==='yone'||id==='ambessa')o.far[j]=lerp(o.far[j],i===1?[135,-8,4][j]:[43,67,11][j],cycle)
   }
   o.bend+=side*back*7+(i===2?12:4)*hit;
   o.lower+=i===2?hit*9-14*back:4*back;
   o.sweep=hit;
   if(i===2){let a=pulse(age,-.41,-.16,-.14,.078);o.flying=max(o.flying,a);o.y-=46*a}
  }else if(['sona','yuumi'].includes(id)){
   o.near=[92+47*hit,41+25*hit-67*back,17+31*hit];o.far=[66+31*hit,36-45*hit,14-28*back];
  }
 }
}
// Scalloped plumes, layered locks and metal inlays attach to the head pivot.
function lockSpray(x,y,r,scale,tone,n,move=0){
 start(x,y,r,scale);
 for(let j=n-1;j>=0;j--){
  start(0,0,-23+47*j/(n-1)+move*(.3+j/n),1-.072*j,1-j*.055);
  outline('M17 7 C-18 -33 -75 -71 -164 -37 Q-124 -38 -105 -22 L-137 -21 C-74 -19 -71 31 -6 29Z',theme(-47,78,deep(tone,j*.059)),weight*.87);
  F('M-151 -38 Q-62 -61 -7 5 Q-78 -38 -151 -38Z',pale(tone,.35));
  L('M-103 -31 Q-65 -31 -31 -9',pale(tone,.52),2.5);end()
 }
 ornament(0,-2,13);end()
}
function signatureHead(p){
 if(!Scast)return false;
 let tone=theme(-98,112,hair),hi=pale(hair,.48);
 function front(variant=0){
  pivot(-32,-42,p.hair*.7);
  outline(variant===1?'M-82 44 C-134 -33 -81 -105 0 -89 Q87 -96 91 -15 Q62 -43 45 -42 Q10 -36 -49 18 L-45 -12 -70 58Z':
    variant===2?'M-84 30 L-120 -5 -82 -8 Q-132 -68 -124 -116 L-73 -79 -93 -128 -40 -86 -38 -135 -5 -98 40 -128 29 -94 Q91 -77 80 -16 L48 -32 39 -14 18 -47 -26 -20 -18 -43 -68 33Z':
    'M-84 33 L-115 -4 -93 -8 C-102 -81 -36 -97 2 -83 Q73 -93 91 -18 L52 -40 33 -22 31 -46 -8 -23 -3 -47 Q-62 -29 -71 53Z',tone);
  F('M-89 -28 Q-74 -92 1 -77 L-32 -66 -12 -63 Q-57 -62 -89 -28Z',hi);
  L('M-67 -52 Q-50 -66 -34 -67 M21 -76 Q57 -73 75 -48',pale(hair,.69),3);end()
 }
 function crown(col=metal){
  outline('M-91 -48 L-67 -62 -35 -43 -7 -55 20 -30 31 -89 46 -46 75 -74 80 -25 31 -8 -32 -26Z',steel(-81,79,col),4);
  F('M-64 -53 L26 -21 31 -70 40 -22 70 -52 64 -29 26 -15Z',deep(col,.38));ornament(32,-30,13)
 }
 function horns(long=false){
  for(let j of [-1,1]){
   start(0,0,0,j,long?1.21:.9);
   outline('M47 -42 Q99 -86 104 -128 L119 -83 122 -113 Q138 -51 89 -3Z',steel(-107,95,coat));
   F('M63 -35 Q103 -76 104 -110 Q116 -58 77 -25Z',trimColor);
   L('M91 -27 Q116 -55 119 -80',light,3);end()
  }
 }
 switch(id){
  case 'yasuo':
   lockSpray(-59,-73,18-p.flow*.6,1.01,hair,4,p.hair);front();
   outline('M-100 -24 Q-56 -99 34 -61 Q-10 -51 -41 -19 L-27 -45 -68 2 -53 -25Z',tone,4);
   F('M-81 -47 Q-31 -80 12 -64 Q-27 -63 -81 -47',hi);
   L('M-66 -88 L-82 -55 M-76 -92 L-90 -63',metal,6);break;
  case 'belveth':
   horns(true);
   outline('M-93 51 L-130 -19 -101 -35 -91 -85 -52 -77 -11 -136 22 -78 81 -76 85 -24 39 -17 19 -29 -34 -10 -67 61Z',V(-126,184,light,coat,night,coat));
   F('M-93 29 L-113 -13 -66 -53 -61 -20 -4 -97 -21 -28 -65 -3Z',trimColor);
   outline('M-48 -42 L-6 -76 43 -53 3 -25Z',night,3);ornament(-2,-49,12,'#fc83ee');
   for(let j=0;j<3;j++)gem(-81+j*18,-25-j*10,4,10,light,null,0);break;
  case 'fiora':
   front(1);start(0,0,p.hair*.67);
   outline('M-88 54 Q-140 -58 -49 -95 Q5 -110 58 -74 Q-3 -78 -54 5 L-71 83Z',V(-87,149,'#f279ad',hair,night),4);
   F('M-101 3 Q-89 -81 11 -90 Q-72 -60 -83 21Z','#ff88bd');L('M-81 -16 Q-50 -52 -21 -62','#fff3ea',5);end();
   ornament(-75,29,10,'#ef4486');break;
  case 'kayle':
   for(let j of [-1,1]){
    start(0,0,0,j,1);
    outline('M38 -30 L77 -140 81 -97 128 -132 100 -76 150 -87 95 -22 118 -22 73 12Z',steel(-121,125,'#ffe19a'),5);
    F('M75 -28 L109 -106 87 -56 134 -79 91 -32Z','#fff8dc');end()
   }
   outline('M-91 51 L-113 -6 -88 -58 Q-28 -122 51 -74 L80 -34 87 -13 39 -23 29 19 11 -13 -35 -24 -67 46Z',steel(-82,129,'#c68d3d'));
   outline('M-64 -38 L-36 -75 12 -35 33 -127 52 -39 90 -66 75 -27 31 -6Z',steel(-116,108,'#ffdf79'),4);
   ornament(33,-40,12,'#ffab28');break;
  case 'xinzhao':
   lockSpray(-61,-46,41-p.flow*.39,.84,hair,3,p.hair);front();
   outline('M-101 5 Q-131 -94 -31 -108 L46 -76 68 -41 -32 -54Z',steel(-98,106,'#53698d'),4);
   outline('M-93 -33 L-59 -57 30 -37 74 -51 65 -27 25 -13Z',steel(-52,46),4);
   lockSpray(-29,-97,13,.61,'#d5323c',3,p.flow*.34);ornament(30,-36,14,'#e42640');break;
  case 'yone':
   horns(false);front(1);
   outline('M-93 25 L-106 -61 -50 -42 0 -71 44 -39 87 -67 76 -26 30 -5 -8 -15 -5 -34 -54 19Z',V(-62,87,'#ff765b','#9d0e31','#310e2b'),4.3);
   F('M-76 -23 L-40 -26 -11 -31 -29 -9Z','#fffbd2');L('M-77 -35 L-48 -43 -22 -35','#ffae8d',4);
   outline('M-45 -41 Q-36 -86 -70 -139 Q-9 -117 -10 -36Z',steel(-128,92,'#c13e47'),4);break;
  case 'sona':
   for(let j of [-1,1]){
    start(j*69,-47,0,j,1);oval(16,0,32,39,theme(-39,80,hair),edge,5);
    outline('M2 -33 Q-15 -73 41 -94 L18 -54 41 -56 19 -26Z',steel(-83,55));ornament(13,-27,11);end()
   }
   front(1);L('M-69 -48 Q-21 -93 54 -54',metal,6);ornament(-72,-38,14);break;
  case 'zaahen':horns(true);front(2);crown('#d38549');break;
  case 'ambessa':
   lockSpray(-70,-65,-11,.76,hair,5,p.flow*.34);front(2);
   for(let j=0;j<3;j++){
    start(-82+j*18,-23-j*19,-25);
    outline('M-12 -37 L13 -38 16 -7 10 9 -14 -1Z',steel(-38,49,'#b17b45'),3);end()
   }
   L('M-33 19 L-50 45 M-22 27 L-27 38','#ac484e',4);break;
  case 'ivern':
   for(let j of [-1,1]){
    start(0,0,0,j,1);
    outline('M35 -52 L88 -103 63 -152 105 -125 129 -165 120 -110 153 -121 119 -83 77 -31Z',theme(-151,119,'#99613e'));
    for(let k=0;k<3;k++){start(93+k*18,-116+k*12,-44+k*35);outline('M0 0 Q-19 -32 31 -51 Q39 -12 0 0Z',theme(-50,50,k===1?'#d1ed5c':'#73c940'),3.7);end()}end()
   }
   for(let j=0;j<7;j++){let x=j*24-78,y=-30-42*sin(j*.51);oval(x,y,32,35,bodyFill(x-8,y-13,44,j%2?'#66a83c':coat),edge,4.5)}
   flower(-43,-59,18,21,'#fff8df');flower(-78,-26,11,9,'#ffbc5e');
   outline('M-76 26 Q-46 48 -3 41 L48 71 3 108 -4 88 -36 112 -58 77 -65 90Z',theme(23,82,hair),4);break;
  case 'gwen':
   front(1);
   for(let j of [-1,1]){
    start(j*68,-64,8*j,j,1);
    outline('M-9 -16 L54 -48 48 -15 67 16 6 8 -14 19Z',theme(-46,74,'#213873'));
    F('M4 -6 L45 -36 30 -5 55 8Z','#8cecff');ornament(0,0,14,'#ff94cd');end()
   }
   outline('M-72 -45 Q-28 -112 65 -61 L45 -27 -1 -18 -25 -46 -44 -15Z',tone,4);
   L('M-51 -53 Q-13 -84 34 -68',hi,5);
   L('M-57 -7 L-31 -32 M-56 -27 L-34 -6','#ffe7e5',5);break;
  case 'janna':
   lockSpray(-35,-62,8-p.flow*.17,.82,hair,3,p.hair);front(1);
   outline('M-94 -18 L-154 -95 -118 -77 -125 -119 -70 -62 -48 -92 -57 -27Z',steel(-100,91,'#eefaff'),4);
   L('M-53 -49 Q-4 -65 36 -22 L71 -45',metal,5);ornament(35,-38,13,'#46eaff');break;
  case 'twistedfate':
   start(5,-12,-5);
   outline('M-93 -40 L-68 -109 Q-54 -123 5 -105 Q59 -121 66 -98 L88 -43Z',theme(-114,78,deep(coat,.44)));
   F('M-72 -54 L-64 -103 -23 -101 -39 -53Z',enamel);
   outline('M-86 -69 Q-5 -44 76 -72 L85 -36 -93 -32Z',steel(-68,35,'#ce6932'),4);
   outline('M-176 -53 Q-124 -23 23 -44 L174 -66 Q117 -12 33 -6 Q-129 -4 -176 -53Z',theme(-66,61,deep(coat,.32)));
   L('M-147 -37 Q-29 -3 146 -50',metal,3);ornament(32,-42,15,'#da5734');end();break;
  case 'ryze':
   outline('M-78 42 Q-122 -26 -50 -76 Q-23 -94 17 -80 L58 -67 76 -36 Q-1 -54 -31 -27 L-56 45Z',theme(-91,136,'#5863b8'),4.5);
   L('M-52 -52 L-26 -35 -10 -63 6 -38 36 -64 M-82 -23 L-64 -9 -81 14',light,4.6);
   outline('M-74 12 Q-45 44 5 46 L68 50 31 107 19 86 -12 108 -45 72 -61 82Z',theme(12,103,'#302d62'),4);
   F('M-57 36 L-13 78 -26 47 23 80 38 61 -1 101Z','#665398');break;
  case 'volibear':
   for(let j of [-1,1]){
    start(j*70,-62);
    oval(0,-7,33,34,theme(-43,68,hair),edge,6);
    oval(0,-5,19,19,night,shade,3);end()
   }
   front(2);outline('M-76 23 L-103 7 -94 48 -112 54 -57 93 -61 71 -14 92 -21 62Z',theme(8,92,hair),5);
   L('M-67 -30 L-32 -11 -52 7 -34 27 M17 -89 L5 -52 36 -45 22 -20','#18a3e4',6);break;
  case 'yuumi':
   for(let j of [-1,1]){
    start(0,0,-3*p.hair*j,j,1);
    outline('M33 -43 L88 -123 Q122 -113 103 -32 L72 8Z',theme(-110,125,hair));
    F('M59 -49 L89 -106 96 -37 86 -46 78 -23Z','#ffa2bf');end()
   }
   front(1);ornament(-44,-56,12,'#ffd53b');
   start(9,-112+4*sin(p.time*tau/3.2),10+p.hair);
   outline('M-13 -35 Q-34 -4 -10 11 Q8 27 34 -2 Q22 42 -13 33 Q-65 19 -36 -25Z',steel(-34,68,'#ffca46'),4);
   cross(8,-4,15,'#fff5ab',.25);end();
   for(let j=0;j<3;j++)line([-40,24+j*8,-101,13+j*16],'#504782',3);break;
  case 'masteryi':
   outline('M-99 44 L-104 -25 -73 -74 -28 -91 31 -91 76 -52 85 -6 38 -14 -16 -10 -60 33Z',steel(-88,122,'#6c842e'));
   for(let j=0;j<3;j++){start(-74+j*30,-43-j*8,-13);outline('M-16 0 L-86 -94 -11 -60 11 -21 6 3Z',steel(-89,100,'#dfa427'),4);end()}
   outline('M-70 -42 L-17 -67 63 -39 81 -17 26 -7 -65 -12Z',steel(-55,60,'#c2932c'),4);
   for(let [x,y,r] of [[-54,-26,12],[-24,-42,13],[9,-46,11],[41,-39,11],[64,-22,9],[-42,0,11],[8,6,17]]){
    oval(x,y,r,r,night,'#ffde81',3);dot(x,y,r*.7,'#bfff35');dot(x-2,y-4,r*.25,'#fff')
   }break;
  case 'viego':
   front(1);start(0,-16+4*sin(p.time*tau/3.2));
   outline('M-97 -91 L-44 -60 -39 -97 3 -64 23 -147 40 -77 69 -120 77 -46 34 -22 -42 -41Z',steel(-116,89,'#21584f'),4);
   F('M-72 -74 L-16 -50 14 -43 23 -122 36 -48 66 -92 64 -53 29 -33Z','#2ef7ac');ornament(30,-48,14);end();break;
 }
 return true
}
function flower(x,y,r,a,tone){
 start(x,y,a,r/18);
 for(let i=0;i<6;i++){c.rotate(pi/3);oval(0,-13,7,13,tone,edge,1.9)}
 dot(0,0,9,'#ffb731');dot(-2,-4,4,'#ffeb84');end()
}
function accessory(p){
 if(!Scast)return;
 if(['fiora','janna','sona','gwen','yuumi','belveth','kayle'].includes(id)){
  L('M-26 -1 L-38 -9 M-24 5 L-39 0',edge,3.4);
  if(duck)for(let i=0;i<3;i++)line([-39+i*8,27,-42+i*8,33],'#ef8690',2.9)
 }
 if(id==='yasuo'||id==='xinzhao'||id==='zaahen')L('M-35 -13 L-56 22 M-47 12 L-40 18','#984657',3.8)
}

function signatureBack(p,y){
 if(!Scast)return false;
 const beat=p.time*tau/3.2,w=p.flow;
 start(-26,y+3,.42*w);
 switch(id){
 case 'belveth':case 'kayle':case 'zaahen':{
  let holy=id==='kayle',manta=id==='belveth';
  const f=p.spread||0;
  for(let s of [1,-1]){
   start(s*45,0,0,s,1);
   start(0,0,59-f*(manta?60:80)+7*cos(beat*2)+f*10*sin(p.time*9),.69+.54*f,.71+(manta?.29:.44)*f);
   if(manta){
    outline('M-6 -10 Q96 -144 267 -151 Q185 -52 228 9 L191 5 224 78 Q119 18 75 107 L47 56 25 99 -7 39Z',G(-2,41,241,-109,'#25113d',coat,'#c460ff','#220d44'),6);
    outline('M9 -22 Q141 -146 278 -165 L190 -87 212 -93 86 -30 101 -48Z',theme(-156,122,'#432457'),4);
    F('M44 22 Q104 -34 197 -84 L165 -46 196 -27 119 -22 154 -3 100 7 132 21 85 32 71 62Z','#d28eff');
    for(let j=0;j<5;j++){start(56+j*26,22-j*13,-32);gem(0,0,9,14,'#291137',light,1.7);dot(0,0,4,'#ffb6f2');end()}
   }else{
    for(let j=6;j>=0;j--){
     start(0,0,-49+j*14+sin(beat*2+j)*3,1-j*.064);
     const q=holy?(j%2?'#f4e3ff':'#fff6c9'):(j%2?'#8f192e':'#3c172c');
     outline('M4 -22 Q102 -61 232 -49 Q168 9 95 7 L111 18 40 21 2 9Z',theme(-51,76,q),4.6);
     F('M26 0 L216 -44 95 -2 109 7 44 8Z',holy?'#ffcb55':'#ec6538');L('M19 -6 L175 -37',holy?'#fffdeb':'#ffbeb1',3);end()
    }
    outline('M-7 -9 L100 -56 79 -26 127 -31 67 19 19 37Z',steel(-46,71,holy?'#df9d29':coat),5);
    ornament(43,-4,15)
   }
   end();end()
  }
  end();return true
 }
 case 'yasuo':case 'yone':case 'xinzhao':case 'masteryi':
 case 'janna':case 'sona':case 'gwen':case 'fiora':case 'viego':{
  let hue=id==='yasuo'?'#318bee':id==='xinzhao'?'#db3541':id==='yone'?'#ff364f':id==='masteryi'?'#faaf29':id==='fiora'?'#b42064':hair;
  if(['gwen','sona','viego','janna','yone'].includes(id)){
   for(let j of id==='gwen'||id==='sona'?[1,-1]:[-1]){
    start(j*53,-86,w*.54,j,1);
    if(id==='gwen'){
     for(let n=0;n<4;n++){
      start(37+sin(beat*2+n*.7)*8,n*47,13,1-n*.102);
      outline('M-19 -24 Q73 -59 83 -16 L81 12 Q59 40 -21 17 L-30 9Z',theme(-31,62,hair),5);
      F('M-13 -18 Q56 -47 74 -24 L12 -8Z',light);L('M24 21 Q61 18 73 1',shade,4);end()
     }
    }else{
     for(let m=0;m<3;m++){
      start(0,0,-17+m*11+3*sin(beat*2+m),1.05-m*.094);
      outline('M0 -9 Q101 -3 107 95 C118 164 76 196 162 244 L127 236 Q136 263 163 277 Q47 256 50 141 C49 77 33 64 -8 41Z',theme(-3,277,m%2?deep(hair,.21):hair),4.4);
      F('M11 4 C155 53 16 173 139 262 Q74 227 74 143 Q86 57 11 4Z',pale(hair,.47));end()
     }
    }
    end()
   }
  }
  if(!['sona','gwen'].includes(id)){
   for(let j=0;j<2;j++){
    start(0,0,-18+j*21+7*sin(beat*2+j),1-j*.12,1);
    outline('M28 -6 Q-44 -7 -80 39 Q-139 87 -223 42 L-195 77 -221 81 Q-147 134 -66 73 L-19 41 -2 67Z',theme(0,101,hue),5);
    F('M0 0 Q-30 0 -83 59 Q-129 95 -213 53 Q-136 109 -79 72Z',pale(hue,.4));
    L('M-202 82 Q-137 117 -83 77',metal,3.1);end()
   }
  }
  end();return true
 }
 case 'ivern':case 'volibear':case 'ambessa':
  for(let j=0;j<6;j++){
   start(-41,20,-69+j*22+4*sin(j+beat),.98-j*.057);
   if(id==='ivern'){
    outline('M-1 -8 Q-50 -70 -145 -26 Q-132 14 -77 24 L-86 38 Q-18 49 -1 -8Z',theme(-32,70,j%2?'#578734':'#87bd46'));
    L('M-13 -7 L-129 -24 M-83 -19 L-98 -2 M-65 -15 L-75 -29',light,3)
   }else{
    outline('M-2 2 L-142 -43 -107 -18 -155 -3 -66 23 -84 33 -28 43Z',theme(-36,77,id==='ambessa'?deep(coat,.41):hair),4.3);
    if(id==='volibear')F('M-136 -36 L-76 -29 -41 5 -87 1 -107 -12Z',trimColor)
   }
   end()
  }end();return true;
 case 'ryze':
  start(-79,42,12);
  outline('M-31 -104 L30 -105 30 128 -31 128Z',theme(-91,183,'#d88244'));
  for(let s of [-1,1]){
   start(0,0,0,1,s);
   outline('M-38 62 L39 62 36 99 18 119 -12 119 -36 98Z',steel(63,51,'#c7995c'),4);
   ornament(1,88,15);end()
  }
  L('M-24 -44 L24 -14 -22 10 22 39',light,5);end();end();return true;
 case 'yuumi':
  start(-58,74,w*.45);
  L('M1 0 C-174 4 -177 -118 -109 -103 C-71 -94 -86 -51 -117 -67',edge,42);
  L('M1 0 C-174 4 -177 -118 -109 -103 C-71 -94 -86 -51 -117 -67',hair,31);
  L('M-26 -9 C-124 -8 -168 -90 -118 -110',light,6);ornament(-112,-66,13);
  end();end();return true;
 default:end();return false
 }
}
function collar(p,y){
 if(!Scast)return;
 start(1,y,-1);
 if(['yasuo','xinzhao','masteryi','fiora','yone','ryze','viego'].includes(id)){
  let q=({yasuo:'#287eee',xinzhao:'#cf2732',masteryi:'#dda731',fiora:'#cb3174',yone:'#9d163e',ryze:'#64368a',viego:'#143c41'})[id];
  outline('M-79 -35 Q9 8 69 -23 L50 9 12 31 -46 18 -74 7Z',theme(-22,54,q),4);
  L('M-53 -10 Q-21 11 34 9',pale(q,.45),4);
  if(id==='fiora')flower(27,14,14,p.hair*3,'#ff639f');
  if(id==='viego')gem(14,30,27,37,night,'#66ffb5',3)
 }else if(id==='volibear'||id==='ambessa'){
  for(let j=0;j<7;j++){
   start(-71+j*23,-9+9*sin(j/2),45-15*j,.79);
   outline('M-20 -16 L23 -14 19 22 11 12 3 45 -16 19 -26 27Z',theme(-16,55,id==='ambessa'?'#b07f5c':hair),3.5);end()
  }
  ornament(19,22,19)
 }else if(id==='ivern'||id==='gwen'||id==='yuumi'){
  flower(15,19,15,p.hair,id==='gwen'?'#ff93d5':'#ffcf40')
 }else{L('M-51 -17 Q-8 11 56 -10',metal,7);ornament(10,10,17)}
 end()
}
function arcBlade(hilt,ac,wide=1){
 start(0,0,0,1,wide);
 outline('M-54 -7 L39 -7 39 8 -54 8Z',theme(-7,17,hilt),4);
 for(let j=0;j<4;j++)line([-48+16*j,-5,-40+16*j,5],metal,3);
 outline('M26 -12 Q141 -1 218 -38 Q204 2 118 9 L26 14Z',steel(-32,43,ac),4.8);
 F('M47 3 Q160 0 210 -31 Q171 2 55 9Z',light);
 oval(29,0,9,33,steel(-30,66),edge,4);ornament(29,0,10,ac);end()
}
function fortuneCard(x,y,r,s,i){
 start(x,y,r,s);const q=['#ed4f59','#4183f8','#ffbd36'][(i+30)%3];
 panel(-25,-34,50,68,6,night,'#fff4cc');
 panel(-21,-30,42,60,4,q,metal);gem(0,0,17,24,night,white,2);
 if(i%3===1){cross(0,0,15,white,.42);dot(0,0,6,q)}else if(i%3===2){oval(0,0,9,12,q,'#fffab5',2)}else gem(0,0,9,13,'#ff7062',white,1.6);
 for(let d of [-1,1])dot(d*15,d*22,2.4,white);end()
}
function underFeet(p){
 if(id!=='yuumi')return;
 start(0,-14,3*cos(p.time*tau/3.2),1.04);bookArt(p.time,p.turnPage||0);end()
}
function bookArt(t,q){
 for(let j of [-1,1]){
  start(0,0,j*4,j,1);
  outline('M-4 -15 Q48 -58 131 -36 L147 2 10 29 -5 22Z',theme(-34,58,'#48307e'),5);
  outline('M1 -17 Q32 -53 125 -43 L136 -13 Q53 -18 1 13Z',V(-43,58,'#fff7cd','#ffe279','#da7a31'),4);
  for(let m=0;m<4;m++)L('M14 -13 Q46 -33 118 -30',white,2);
  line([19,16,130,-2,127,-12],metal,4);ornament(116,-5,10);end()
 }
 if(q){const a=(t*2.8)%1;start(0,-4,-14,cos(pi*a),1);outline('M0 -3 Q35 -45 120 -96 L115 -43 Q82 -40 0 5Z','#fff6b5',3);end()}
 ornament(0,8,17,'#ef6fab')
}
function heldItem(p,far){
 if(!Scast)return false;
 if(far&&!['yone','ambessa','volibear'].includes(id))return false;
 let x=0,y=0;
 switch(id){
 case 'yasuo':case 'masteryi':case 'yone':
  arcBlade(night,id==='yone'&&far?'#a4d3fd':trimColor,id==='masteryi'?1.42:1);x=216;y=-37;break;
 case 'fiora':
  outline('M-45 -5 L40 -6 250 0 45 9 -44 7Z',steel(-8,16,'#b9dafa'),4);
  L('M-25 4 Q18 64 47 6 M-17 -8 Q-15 -56 57 -14',edge,15);
  L('M-25 4 Q18 64 47 6 M-17 -8 Q-15 -56 57 -14',metal,8);
  outline('M22 -29 L70 0 20 32 36 0Z',steel(-28,53,metal),3);ornament(39,0,11);x=245;break;
 case 'kayle':case 'zaahen':case 'viego':{
  const tone=id==='kayle'?'#ffca49':id==='zaahen'?'#e15d42':'#45efb4';
  start(0,0,0,id==='kayle'?.87:1);
  outline('M-59 -8 L36 -8 36 9 -57 9Z',steel(-9,18),4);
  if(id==='viego'){
   outline('M27 -19 L74 -36 145 -14 213 -24 260 0 211 25 148 17 88 33 39 23Z',steel(-32,69,'#668885'),5);
   poly([47,0,96,-21,140,-3,226,-12,245,0,143,9,100,2,67,14],night);
   line([47,1,102,-8,147,2,235,-3],tone,5)
  }else{
   outline(id==='kayle'?'M19 -14 L92 -25 153 -18 249 0 153 18 92 25 19 14Z':'M19 -14 L87 -26 97 -16 224 -47 258 -25 212 24 138 34 82 16 64 33 25 19Z',steel(-41,80,tone),5);
   line([43,0,108,-4,132,4,231,id==='kayle'?0:-16],id==='kayle'?white:night,7)
  }
  for(let j of [-1,1]){
   start(0,0,0,1,j);
   outline('M16 0 L17 -50 -4 -77 48 -51 53 -29 91 -44 79 -11 63 3Z',steel(-69,74,id==='viego'?coat:metal),4);
   F('M28 -20 L16 -59 46 -34 63 -21Z',tone);end()
  }
  ornament(43,0,20,tone);end();x=id==='kayle'?213:256;y=id==='zaahen'?-24:0;break
 }
 case 'xinzhao':
  outline('M-170 -7 L193 -8 193 8 -169 7 -186 0Z',steel(-8,16,'#8e683c'),4);
  outline('M162 -11 L199 -26 291 0 201 24 160 11 187 0Z',steel(-23,51,'#abd9f5'),5);
  poly([184,0,208,-9,280,0,207,12],light);
  start(161,0,-p.flow*.36);
  outline('M8 -14 Q-35 -34 -82 8 L-41 1 -71 37 Q-33 13 6 14Z',theme(-19,60,'#d53632'),3.7);end();ornament(165,0,13);x=289;break;
 case 'gwen':{
  const gap=6+(1-(p.sweep||p.push||0))*7+2*Math.cos(p.time*tau/3.2);
  for(let s of [-1,1]){
   start(46,0,s*gap);
   oval(-53,s*13,33,19,night,edge,16);oval(-53,s*13,33,19,null,metal,9);
   outline('M-31 -6 L42 -18 198 -7 220 0 154 13 6 14Z',steel(-18,31,'#5bf7ff'),4);
   poly([13,-3,200,-3,103,9,42,4],shade);end()
  }
  ornament(49,0,18,'#ff6bc2');x=263;break
 }
 case 'ambessa':case 'volibear':case 'belveth':{
  outline('M-29 -36 L9 -47 43 -21 40 18 9 35 -30 17Z',steel(-41,79,coat),5);
  if(id==='ambessa'){
   outline('M-19 -47 Q68 -76 116 -33 L70 -26 49 33 80 56 Q19 63 -24 12 L21 9 30 -29Z',steel(-56,119,'#b0673a'),5);
   L('M-12 -47 Q56 -55 88 -39',light,4);x=109;y=-31
  }else if(id==='belveth'){
   outline('M-39 8 L48 -44 171 -51 98 -13 117 -10 39 15 -28 21Z',theme(-42,67,coat),4.5);
   F('M11 -12 L154 -49 76 -17Z',trimColor);x=164;y=-49
  }else{
   for(let k=0;k<3;k++){start(30,-20+k*17,3*k);outline('M-5 -7 Q51 -12 60 18 L38 11 3 11Z',steel(-10,32,hair),3);end()}
   x=91
  }
  ornament(4,0,16);break
 }
 case 'ivern':case 'janna':
  outline('M-122 -6 L113 -8 152 0 120 6 -118 9 -144 0Z',steel(-9,19,id==='ivern'?'#88572f':'#cef5fe'),4);
  if(id==='ivern'){
   start(134,0,53);
   for(let i=0;i<3;i++){start(0,0,115*i);outline('M0 0 Q-24 -58 22 -75 Q59 -6 0 0Z',theme(-63,67,coat),4);end()}
   flower(0,0,22,p.hair*3,'#ffdc63');end()
  }else{
   for(let j of [-1,1]){start(95,0,0,1,j);outline('M-24 0 L12 -50 41 -60 98 -41 51 -40 27 -26 15 -4Z',steel(-51,54,'#89cbff'),4);end()}
   ornament(145,0,26);cross(151,-10,15,white,.19)
  }
  x=170;break;
 case 'twistedfate':
  for(let n=-1;n<=1;n++)fortuneCard(18+n*19,-28+6*abs(n),n*24,.83,n+1);x=47;y=-30;break;
 case 'ryze':
  start(48,-13,p.time*112.5);
  oval(0,0,29,29,theme(-28,57,trimColor),metal,3);
  line([1,-23,17,-7,-12,8,9,17,11,-12],white,4);end();x=68;y=-11;break;
 case 'sona':case 'yuumi':x=32;y=2;break;
 default:return false
 }
 if(!far)p.tip=screen(x,y);return true
}
function frontItem(p,y){
 if(id!=='sona')return;
 start(61,y+85+4*sin(p.time*tau/3.2),-5-p.push*6,1,.88);
 outline('M-148 -44 Q-95 -6 -15 -16 Q83 -6 153 -47 L136 6 87 56 9 79 -82 59 -129 13Z',steel(-37,109,'#cca345'),5);
 outline('M-125 -23 Q12 11 132 -21 L85 39 0 65 -77 43Z',theme(-18,89,night),3.5);
 for(let j=-4;j<=4;j++){
  const xx=j*22,q=p.time*11+j;
  line([xx,-11,xx+sin(q)*p.push*5,17,xx*.72,53-abs(j)*5],j%2?light:metal,2.9)
 }
 for(let j of [-1,1]){
  start(0,0,0,j,1);
  outline('M66 37 L111 9 138 -73 156 -47 151 4 116 37 53 64Z',steel(-65,120),4);ornament(131,1,11);end()
 }
 ornament(0,44,19);p.tip=screen(142,-7);end()
}

// Authored poses in seconds. Project timing and each local event share this warp.
function localClock(t){
 return tableTime(t,[[0,0],[pl.cast,pl.signature.clock[0]],[pl.hit,pl.signature.clock[1]],[pl.finish,pl.signature.clock[2]],[pl.len,pl.signature.clock[3]]])
}
function maxPulse(t,times,pre=.14,tail=.26){
 let a=0;for(let v of times)a=max(a,pulse(t,v-pre,v,v+.02,v+tail));return a
}
function specialPose(p,t){
 const u=p.u=localClock(t),delta=u*tau,force=cfg.force,amp=clamp(.35+.65*force,.46,1.28);
 const [A,H,F,T]=pl.signature.clock;
 const g=(a,b)=>ramp(u,a,b),w=(a,b,d,e)=>pulse(u,a,b,d,e),key=m=>intp(u,m),hit=maxPulse(t,pl.hits);
 const drive=w(.12,A,H+.15,F+.45),build=w(.12,A*.74,A-.03,A+.16);
 p.push=hit;p.charge=build;p.wind=build*.83;p.drive=hit;p.shout+=.44*hit+.18*drive;
 p.flow-=amp*(13*drive+11*hit);p.hair+=2*drive+4*hit;
 function body(keys){
  const [x,lift,tilt,drop,rot=0,nod=0]=key(keys);
  p.x=x;p.y-=lift;p.bend+=tilt*amp;p.lower+=drop;p.rot+=rot;p.head+=nod-tilt*.5;
  p.flying=max(p.flying,clamp(lift/76));p.flow-=clamp(lift/126)*9
 }
 const idle=[...p.near,...p.far];
 function hands(keys){
  let a=key([[0,...idle],...keys,[T,...idle]]);
  p.near=a.slice(0,3);p.far=a.slice(3,6)
 }
 switch(id){
 case 'yasuo':{
  body([[0,364,0,0,0,0,0],[.36,345,0,-10,15,0,7],[.62,311,0,10,25,-3,-16],[.78,573,89,14,-6,-13,-14],[1.04,721,138,8,1,0,-4],[1.3,687,125,-6,12,-7,4],[1.58,744,134,8,-4,2,-3],[1.87,703,146,-4,11,-11,-2],[2.16,699,156,-10,2,-14,2],[2.44,756,33,20,18,6,0],[2.54,738,0,17,22,1,0],[2.79,682,0,-8,4,0,-3],[3.29,403,32,-5,-10,-4,5],[3.57,364,0,4,12,0,0],[T,364,0,0,0,0,0]]);
  hands([[.36,19,117,51,96,-1,-37],[.67,-96,76,168,91,-43,-39],[.86,30,54,78,103,-12,-8],[1.07,144,-11,-37,9,105,47],[1.19,82,-6,-66,42,65,22],[1.34,149,30,27,24,98,69],[1.49,71,106,68,81,0,-40],[1.62,149,-11,-29,37,93,45],[1.8,29,-52,-107,100,12,0],[1.93,145,10,18,24,92,51],[2.21,-57,-88,-114,82,-21,-28],[2.44,136,49,25,19,115,46],[2.65,83,93,27,41,94,29],[3.32,-65,61,161,105,16,-20],[3.61,71,101,-8,69,44,-1]]);
  break
 }
 case 'belveth':{
  const spread=w(1.34,1.83,3.26,4.34);
  body([[0,437,0,0,0,0,0],[.51,471,12,6,7,1,9],[1.13,502,10,15,22,3,7],[1.46,526,8,12,26,1,9],[1.79,552,87,-11,-7,-5,-12],[2.24,516,64,-8,1,0,-3],[3.45,467,51,-3,1,0,1],[T,437,0,0,0,0,0]]);
  p.spread=spread;p.mag=1+spread*.066;p.bend+=sin(u*12)*w(.8,1.13,1.45,1.78)*3;
  hands([[.66,97,52,31,125,13,-25],[1.11,101,79,21,65,87,27],[1.46,109,37,13,55,27,9],[1.81,-119,-18,177,141,-21,-22],[2.25,-96,0,198,111,11,14],[3.48,-82,61,161,103,15,-21]]);
  break
 }
 case 'fiora':{
  const thrust=maxPulse(u,[1.15,1.83,2.53,3.25],.12,.2);
  body([[0,338,0,0,0,0,0],[.49,309,0,-9,12,0,-4],[.73,371,0,8,0,0,0],[.95,522,0,-5,10,0,0],[1.15,624,0,19,16,0,-6],[1.43,564,15,-4,-9,-2,-4],[1.66,633,68,-15,-2,-7,-8],[1.83,728,94,14,6,3,0],[2.1,661,23,-5,-9,-9,2],[2.39,592,0,-10,8,0,-2],[2.53,697,0,16,25,0,-1],[2.8,631,0,-9,5,0,0],[3.09,579,36,-13,-4,-5,4],[3.25,672,17,19,11,3,3],[3.56,618,0,-8,4,0,0],[4.16,473,18,-3,-4,0,0],[4.53,338,0,8,12,0,0],[T,338,0,0,0,0,0]]);
  hands([[.53,71,57,-47,36,80,28],[.81,130,0,-15,44,94,58],[.95,21,77,12,74,28,-31],[1.15,148,-4,-15,-51,107,75],[1.54,-28,53,-65,90,-32,-11],[1.83,145,-30,0,38,83,47],[2.17,36,99,26,94,18,5],[2.53,146,44,10,-79,75,74],[2.92,13,39,-65,91,-25,-28],[3.25,149,3,-6,-63,96,62],[3.56,103,69,12,21,72,55],[4.04,63,37,-68,73,69,32],[4.65,108,53,-19,48,78,34]]);
  p.drive=thrust;p.walk=w(.63,.81,1.02,1.15)+w(3.65,3.83,4.37,4.58);
  break
 }
 case 'kayle':{
  const a=w(.47,1.15,2.64,3.75);
  body([[0,557,0,0,0,0,0],[.44,539,0,-6,14,0,5],[.75,583,56,-11,-9,-6,-9],[1.52,614,79,-9,-3,0,-16],[1.91,606,91,-13,-7,-2,-9],[2.07,641,34,12,18,3,4],[2.27,619,53,-8,-6,0,0],[2.99,596,30,-7,-1,0,3],[T,557,0,0,0,0,0]]);
  hands([[.51,60,89,-51,74,52,37],[.89,-79,28,-132,129,-25,-27],[1.62,-103,19,-118,86,-77,-58],[1.92,-92,1,-102,64,-99,-69],[2.09,129,43,9,93,85,31],[2.64,91,68,-34,113,16,-8],[3.17,58,101,-25,102,39,16]]);
  p.spread=a;p.mag=1+a*.053;break
 }
 case 'xinzhao':{
  body([[0,425,0,0,0,0,0],[.52,397,0,-12,17,0,4],[.81,580,15,7,-10,-9,-9],[1.04,678,0,17,17,0,-2],[1.22,644,0,5,12,0,0],[1.61,590,0,-5,0,0,0],[2.54,541,0,1,6,0,0],[3.16,534,0,3,4,0,0],[3.74,425,0,4,8,0,0],[T,425,0,0,0,0,0]]);
  hands([[.46,-21,36,-66,61,63,52],[.69,-85,15,-154,24,79,22],[.86,34,7,-92,43,89,46],[1.04,149,14,-18,89,19,0],[1.3,39,57,12,27,93,55],[1.56,42,97,-10,84,37,-13],[2.93,78,87,-27,83,41,-21],[3.72,64,88,-13,89,42,-13]]);
  p.walk=w(3.15,3.27,3.64,3.86);break
 }
 case 'yone':{
  body([[0,317,0,0,0,0,0],[.58,295,0,-7,13,0,-5],[1.04,273,0,9,26,0,-8],[1.24,584,54,13,-4,-10,3],[1.4,965,18,12,2,0,-3],[1.66,1002,0,9,22,0,-4],[2.16,941,0,-7,-6,0,3],[2.52,936,0,4,9,0,0],[2.85,514,25,14,0,-8,0],[3.11,317,0,3,14,0,0],[T,317,0,0,0,0,0]]);
  hands([[.56,112,21,-55,46,40,137],[1.07,96,31,-49,33,26,151],[1.23,-102,69,167,101,-5,-25],[1.41,128,20,6,28,69,-35],[1.68,84,74,17,76,47,-21],[2.23,47,83,-44,89,42,-32],[2.77,99,23,-1,42,76,19],[3.11,61,72,-31,79,40,-23]]);
  p.faceDir=u>1.58&&u<2.8?-1:1;p.alphaBody=1-.86*w(1.07,1.21,1.31,1.46)-.58*w(2.53,2.73,2.86,3.06);break
 }
 case 'sona':case 'yuumi':case 'gwen':{
  let harp=id==='sona',cat=id==='yuumi';
  const beats=harp?[.89]:cat?[.55,1.26,1.97,2.68,3.39]:[.72,1.93,3.16];
  const strike=maxPulse(u,beats,.17,.27),pull=maxPulse(u,beats.map(v=>v-.24),.27,.22);
  const active=w(.09,A,F-.15,T-.05);
  p.x=(harp?342:cat?323:335)+active*39+strike*35-pull*18;
  p.lower+=pull*11+strike*8;p.y-=active*(cat?43:harp?28:2)+strike*11;
  p.bend+=amp*(13*strike-13*pull);p.head+=pull*10-strike*8+sin(delta*1.31)*active*2;
  p.charge=pull;p.wind=pull;p.sweep=strike;p.push=strike;p.shout=.03+.51*strike;
  if(harp||cat){
   p.near=[idle[0]+36*strike-37*pull,idle[1]+29*strike-74*pull,idle[2]+32*strike-43*pull];
   p.far=[idle[3]+21*strike-29*pull,idle[4]+21*pull-64*strike,idle[5]-35*strike+12*pull];
   p.turnPage=active;p.flying=.29+.22*active;
   if(harp)p.rot+=active*3*sin(delta)
  }else{
   p.near=[idle[0]-71*pull+79*strike,idle[1]-63*pull-84*strike,idle[2]-54*pull+13*strike];
   p.far=[idle[3]+31*pull-66*strike,idle[4]-59*pull+42*strike,idle[5]-26*pull+32*strike];
  }
  break
 }
 case 'zaahen':case 'volibear':case 'viego':{
  const titan=id==='volibear',king=id==='viego',s=king?340:titan?371:471,x=titan?739:king?746:698;
  const ap=lerp(A,H,.53);
  body([[0,s,0,0,0,0,0],[A*.59,s-31,0,-9,19,0,3],[A-.07,s-42,0,-8,28,0,-7],[A+.12,lerp(s,x,.18),76,-10,-8,-7,-6],[ap,lerp(s,x,.64),king?109:titan?117:133,-13,-2,-13,0],[H-.16,x-44,93,4,1,-9,4],[H,x,0,18,30,0,4],[H+.19,x-3,0,12,23,0,0],[H+.54,x-34,0,-6,-3,0,3],[F,x-102,0,1,2,0,0],[T-.44,s+12,18,-6,-9,-5,0],[T-.24,s,0,4,11,0,0],[T,s,0,0,0,0,0]]);
  const high=titan?[-89,-64,-122,89,-91,-87]:[-105,24,-122,91,-61,-52];
  hands([[A*.6,23,85,9,111,26,-11],[A,-89,48,-173,81,51,-4],[ap,...high],[H-.17,...high],[H,128,66,titan?19:14,123,72,26],[H+.24,98,86,titan?28:12,93,74,14],[H+.68,67,78,-26,117,24,-14],[F,51,86,-12,94,62,9],[T-.46,-87,80,-169,113,-6,-6]]);
  if(titan)p.mag=1.085+.16*w(H-.22,H+.49,F,T-.37);
  if(king)p.alphaBody=1-.92*w(A-.09,A+.12,ap,H-.09);
  if(!king&&!titan)p.spread=w(A-.28,ap,H+.01,H+.55);
  break
 }

 case 'ambessa':{
  body([[0,349,0,0,0,0,0],[.39,331,0,-9,16,0,-6],[.76,302,0,14,24,0,-8],[1.08,723,5,17,17,0,-5],[1.26,732,0,10,21,0,3],[1.54,747,111,-12,-9,-9,-1],[1.78,773,81,-14,0,-11,-6],[1.97,684,0,19,33,0,6],[2.21,675,0,14,19,0,5],[2.61,630,0,-6,-6,0,0],[3.26,376,21,-3,-4,-3,0],[3.52,349,0,2,10,0,0],[T,349,0,0,0,0,0]]);
  hands([[.43,-32,83,136,98,-27,-28],[.81,-92,38,189,128,11,0],[1.09,141,9,7,140,6,-23],[1.29,132,-12,-6,104,-28,-30],[1.58,123,-65,-28,112,-89,-43],[1.76,131,-33,-16,131,-67,-27],[1.97,142,38,18,109,66,26],[2.26,84,84,22,69,87,17],[2.74,76,79,-18,117,18,-12],[3.26,22,96,-34,116,3,-22]]);
  p.alphaBody=1-.58*w(.73,.91,.96,1.09);break
 }
 case 'ivern':{
  const beat=maxPulse(u,[2.29,3.01,3.88],.22,.38);
  body([[0,288,0,0,0,0,0],[.56,264,0,-11,11,0,-9],[.85,309,0,13,14,0,4],[1.19,277,0,-13,-5,0,0],[1.63,288,0,-3,2,0,0],[4.45,296,0,-1,4,0,0],[T,288,0,0,0,0,0]]);
  hands([[.54,69,-12,-69,57,-97,-63],[.83,124,66,-11,110,32,19],[1.27,126,28,-61,129,0,-11],[1.57,123,72,-52,110,10,-25],[4.43,98,68,-64,111,9,2],[5.12,117,67,-53,69,43,-7]]);
  p.head+=7*beat;p.far[1]-=61*beat;p.near[2]+=13*beat;p.lower+=6*beat;break
 }
 case 'janna':{
  const b=w(.47,1.03,3.54,4.54);
  body([[0,494,0,0,0,0,0],[.47,474,0,-11,17,0,8],[.78,509,49,-4,-8,-2,-9],[1.12,530,77,-8,-4,0,-13],[3.55,529,58,-6,1,0,-11],[4.25,499,8,2,8,0,0],[T,494,0,0,0,0,0]]);
  hands([[.46,83,61,-21,76,44,19],[.74,127,-14,-49,75,-80,-59],[1.1,-74,-21,-125,121,-39,-31],[3.61,-83,-19,-117,121,-41,-34],[4.23,92,62,-29,79,56,14]]);
  p.flow-=14*b;p.far[1]+=11*b*sin(delta*1.4);break
 }
 case 'twistedfate':case 'ryze':{
  const cards=id==='twistedfate',x=cards?265:317,d=cards?659:930;
  let fadeOut=w(H-.44,H-.1,H+.04,H+.37);
  p.x=u<H?x:d;p.alphaBody=1-fadeOut;p.y-=w(A-.11,A+.38,H+.08,H+.45)*(34+52*fadeOut);
  p.flying=.61*fadeOut;p.lower+=12*build+14*w(H+.08,H+.32,H+.41,H+.76);
  p.bend+=amp*(-12*build+9*w(H+.13,H+.36,H+.41,H+.72));p.head-=8*drive;
  if(cards){
   hands([[.41,22,75,32,79,6,-27],[.81,112,-60,-2,99,-59,-32],[1.36,146,6,0,74,39,-9],[1.99,104,-13,7,112,-37,-24],[2.29,-69,30,129,104,-14,-28],[2.88,63,72,-16,82,43,-18]]);
  }else{
   hands([[.57,77,87,-10,44,59,17],[.87,-114,-18,-159,129,-16,-24],[1.67,-104,-52,-144,104,-78,-47],[2.23,95,22,-16,51,19,0],[2.75,-85,17,-154,108,-31,-17],[3.46,78,61,-14,84,47,-4]]);
  }
  break
 }
 case 'masteryi':{
  const glow=w(.48,.8,3.53,4.16),a=maxPulse(u,[1.66,2.14,2.61,3.12],.14,.23);
  body([[0,281,0,0,0,0,0],[.42,269,0,-9,17,0,4],[.76,270,23,-17,-4,-7,-9],[.99,306,0,14,17,0,-7],[1.52,619,0,17,5,0,-3],[1.66,724,0,16,7,0,-4],[1.94,587,15,3,-8,-6,-1],[2.14,721,0,11,9,0,3],[2.43,616,0,-7,8,0,-2],[2.61,735,26,9,0,0,0],[2.86,630,68,-7,-3,-3,3],[3.12,742,0,17,20,0,4],[3.48,613,0,9,6,0,-6],[3.99,302,0,7,5,0,0],[T,281,0,0,0,0,0]]);
  hands([[.47,84,89,-39,45,74,21],[.82,-79,35,-133,98,-43,-32],[1.5,-61,58,-155,124,-23,-43],[1.66,148,9,-23,28,83,48],[1.98,59,89,54,105,-11,-32],[2.14,149,-17,-36,6,112,42],[2.45,-94,23,-146,112,5,1],[2.61,147,53,8,21,85,83],[2.97,-68,-41,-129,90,-52,-35],[3.12,145,41,16,-61,76,93],[3.69,31,105,16,123,19,-13],[4.14,67,83,-22,76,47,-11]]);
  p.walk=w(.93,1.06,1.41,1.62)+w(3.44,3.58,3.92,4.19);
  p.cycle=(t/.41)%1;p.flow-=glow*19;p.drive=a;break
 }
 }
}
function specialTarget(b,t){
 const u=localClock(t),[a,h,f,T]=pl.signature.clock,step=(x,y)=>ramp(u,x,y);
 const gate=(x,y,z,e)=>pulse(u,x,y,z,e),pose=m=>intp(u,m);
 let x=hitSpot,lift=0,turn=0;
 switch(id){
 case 'yasuo':
  [x,lift,turn]=pose([[0,938,0,0],[.61,938,0,0],[.96,961,122,10],[1.58,959,129,6],[2.22,941,138,10],[2.34,941,121,11],[2.45,956,0,8],[2.63,971,8,9],[2.93,972,0,0],[T,938,0,0]]);break;
 case 'belveth':x=901+73*gate(1.76,2.05,3.61,T);lift=31*gate(1.76,1.98,2.04,2.3);break;
 case 'fiora':x=948+13*sin(u*7)*gate(.65,1.09,3.3,3.98);break;
 case 'kayle':x=886;break;
 case 'xinzhao':x=897+174*gate(1.02,1.41,3.19,T);lift=58*gate(1.03,1.23,1.27,1.54);turn=8*gate(1.01,1.23,1.27,1.65);break;
 case 'yone':x=863-184*gate(1.3,1.61,2.45,3.14);lift=93*gate(1.31,1.6,1.84,2.15);b.faceDir=u>1.36&&u<2.78?1:-1;turn=11*gate(1.32,1.46,1.84,2.13);break;
 case 'sona':{
  let dance=gate(1.54,1.73,2.8,3.14);turn=13*sin(u*15)*dance;lift=(12+10*cos(u*25))*dance;b.dance=dance;break
 }
 case 'zaahen':case 'volibear':case 'viego':
  x=930+64*gate(h,h+.24,f,T);lift=46*gate(h,h+.16,h+.22,h+.46);break;
 case 'ambessa':
  [x,lift,turn]=pose([[0,934,0,0],[1.06,934,0,0],[1.31,910,11,-8],[1.58,922,132,-19],[1.76,899,108,-33],[1.98,921,0,28],[2.14,942,12,17],[2.53,959,0,0],[T,934,0,0]]);
  b.grab=gate(1.04,1.2,1.93,2.14);break;
 case 'ivern':x=958;lift=93*gate(3.88,4.14,4.17,4.49);break;
 case 'janna':x=837+234*gate(.93,1.46,3.58,4.66);lift=72*gate(.92,1.23,1.28,1.65);turn=12*gate(.93,1.27,1.29,1.79);break;
 case 'twistedfate':x=1011;break;
 case 'masteryi':x=950;break;
 }
 b.x=x+23*b.jerk;b.y=floorY-176-lift+sin(t*tau/3.2)*5;b.turn=turn;b.lift=lift
}


// Effects are deterministic functions of the playhead. All origins use actual hand/weapon matrices.
const high=pale(fx,.62),low=deep(fx,.45),bright=pale(fx,.87),fightFx=cfg.force;
const knownSockets=new Map();
function getSource(t){
 const k=Math.round(t*100000);
 if(!knownSockets.has(k)){
  start();c.beginPath();c.rect(0,0,0,0);c.clip();
  const p=drawSource(t);end();if(knownSockets.size>=72)knownSockets.delete(knownSockets.keys().next().value);knownSockets.set(k,p);
 }
 return knownSockets.get(k)
}
function roundMark(x,y,r,f,spin,k){
 if(k<=0||r<=0)return;alpha(k);start(x,y,0,1,f);start(0,0,spin);
 glow(0,0,r*1.34,fx,.42);
 for(const p of [1,.92,.78]){
  if(p===.78)c.setLineDash([r*.01,r*.05]);oval(0,0,r*p,r*p,null,p===.92?fx:high,p===.92?6:2.3);c.setLineDash([])
 }
 const n=6+idx%4;
 for(let j=0;j<n;j++){
  c.rotate(tau/n);
  const jx=r*.42;
  line([0,-r*.98,jx*.33,-r*.81,jx*.59,-r*.85],high,2);
  line([-jx*.33,-r*.81,0,-r*.98],high,2);gem(0,-r,r*.045,r*.105,fx,bright,1.8);
  if(r>126)L('M12 -71 Q21 -64 30 -69 L42 -73',high,1.5);
 }
 end();end();end()
}
function sparks(x,y,u,n,r,sd=7,h=1){
 if(u<0||u>1)return;
 let rnd=rng(sd*351+170);
 alpha(1-u**1.6);start(x,y,0,1,h);
 for(let i=0;i<n;i++){
  const a=rnd()*tau,j=.19+.81*rnd(),l=(1-(1-u)**3)*j*r,g=3+rnd()*6;
  start(l*cos(a),l*sin(a)+u*u*r*.32,a/deg);
  poly([-g*3,0,-1,-g*.39,g*1.32,0,0,g*.45],i%3?high:bright);
  if(!(i%5))cross(g,0,11*(1-u),bright,.17,tau*a);end()
 }
 end();end()
}
function sparkHit(x,y,v,large=false){
 if(v<0||v>.58)return;const u=v/.58, s=1-ramp(u,.055,.51);
 alpha(s);glow(x,y,large?166:113,fx,.97);glow(x,y,78,bright,.84);start(x,y,u*22,large?1.22:1);
 for(let i=0;i<10;i++){
  c.rotate(tau/10);const radius=(i%3===0?118:73)*(.78+u);
  poly([0,-9,radius*.41,-13,radius,0,radius*.33,9,0,10],i%2===1?fx:high);
  poly([0,-9,radius*.79,0,0,9],white)
 }
 cross(0,0,103,bright,.095,29);end();end();ring(x,y,v,.37,large?164:92,fx);sparks(x,y,u,20,large?193:135,cfg.seed%998)
}
function ray(x,y,X,Y,t,amount,beamWidth,osc=0){
 if(!amount)return;
 let d=hypot(X-x,Y-y);alpha(amount);
 start(x,y,atan2(Y-y,X-x)/deg);
 glow(0,0,beamWidth*2.86,fx,.87);glow(d,0,beamWidth*3.4,fx,.91);
 let grad=V(-beamWidth*1.87,beamWidth*3.74,fx+'00',fx+'6f',high,bright,high,fx+'6f',fx+'00');
 box(0,-beamWidth*1.87,d,beamWidth*3.74,grad);
 for(let s=-1;s<=1;s++){
  let pts=[];for(let i=0;i<=48;i++){let u=i/48;pts.push(d*u,beamWidth*(s*.45+.54*sin(t*14+u*12+s*2))*sin(pi*u)*osc)}
  line(pts,s===0?white:fx,s===0?beamWidth*.51:3.1);
 }
 for(let j=0;j<8;j++){let u=(t*1.97+j/8)%1;cross(u*d,sin(j*5+t*9)*beamWidth*.76,beamWidth*.4+3,white,.11,23+j*25)}
 end();end()
}
function bolt(a,b,u,arc,t,typ,zoom=1){
 if(u<0||u>1)return;
 const [x,y]=a,[X,Y]=b,dx=X-x,dy=Y-y;
 const xx=x+dx*u,yy=y+dy*u+sin(pi*u)*arc;
 const len=min(hypot(xx-x,yy-y),typ==='贯'?288:typ==='矢'?217:141);
 let scale=zoom*(.89+.14*fightFx);
 start(xx,yy,atan2(dy+pi*arc*cos(pi*u),dx)/deg,scale);
 const hot=G(-len-2,0,5,0,fx+'00',low+'87',fx,high);
 const big=typ==='贯'||typ==='涌'||typ==='矢'&&cfg.skill.key==='R';
 const h=big?41:21;
 glow(0,0,h*2.84,fx,.72,1.32);
 for(let j of [1,-1]){
  let pts=[-len,0];
  for(let i=9;i>=0;i--){let v=i/10;pts.push(-len*v,j*h*(.33+v*.52)*sin(v*7.6+t*12+j))}
  line(pts,hot,5);
  poly([-len*.96,0,-len*.52,j*h*.79,-len*.36,j*h*.51,-len*.13,j*h*.96,12,0],hot)
 }
 if(typ==='涌'){
  for(let k of [-1,1]){start(0,0,0,1,k);P('M-44 -5 Q36 -102 -76 -163 Q54 -141 43 -50 L58 -69 Q67 -39 29 0Z',V(-139,140,fx+'42',fx,high),bright,3);end()}
 }else if(typ==='矢'){
  P('M-65 0 L-108 -36 -65 -31 -29 0 -65 31 -108 36Z',hot,high,2);
  P('M-50 -6 L-24 -19 -41 -40 70 0 -41 40 -24 19 -50 6Z',theme(-40,83,fx),bright,2.9);
  poly([-102,0,-11,-9,65,0,-10,8],white);
  L('M-19 -28 L44 0 -19 28',high,2.6)
 }else if(typ==='回'){
  start(0,0,t*520);
  if(who.id==='ahri'){
   oval(0,0,29,29,R(-6,-13,37,white,high,fx,low),white,2);oval(0,0,45,23,null,high,3,1);
  }else for(let i=0;i<3;i++){c.rotate(tau/3);outline('M-10 2 Q3 -49 45 -44 L24 -27 42 -23 4 9Z',steel(-42,54,fx),2)}
  end()
 }else if(typ==='贯'){
  P('M-113 -8 L-74 -34 -27 -28 58 0 -29 30 -75 32 -112 9Z',hot,high,3);
  poly([-92,0,-45,-13,56,0,-45,13],white);cross(8,0,39,white,.21,45)
 }else if(typ==='锁'){
  P('M-24 -19 Q21 -46 37 -4 L13 -13 -4 6 14 27 46 26 Q11 62 -36 12Z',steel(-34,80,fx),light,3)
 }else if(who.id==='swain'){
  P('M-104 0 L-49 -16 -66 -22 7 -11 43 1 1 13 -43 20 -31 12Z',V(-23,48,'#260e24','#e1112a','#2a0c23'),ink,2);
  poly([-48,1,-4,-8,32,1,-10,7],'#ff8b2d');poly([-20,0,-2,-4,26,1,-3,4],'#ffffd5')
 }else if(who.id==='malzahar'){
  gem(0,0,40,25,fx,bright,3);gem(4,0,26,17,white,high,3)
 }else{
  poly([-len,0,-22,-14,4,-15,33,0,7,15,-32,12],hot);
  if(role==='灵'||role==='杖')oval(0,0,20,20,R(-4,-7,25,white,high,fx),bright,2);
  else poly([-len*.61,0,-8,-6,27,0,-10,7],white);
  cross(4,0,24,white,.14,t*210)
 }
 end()
}
function afterImages(t,p){
 if(!cfg.fx||baseMove||!'突移影隐跃'.includes(kind))return;
 let u=ramp(t,pl.cast-.19,pl.hit)*(1-ramp(t,pl.finish,pl.finish+.25));if(!u)return;
 for(let j=3;j>=1;j--){let q=t-j*.073;if(q<0)continue;alpha(u*(.34-.064*j));drawSource(q);end()}
}
function trails(t,p,b){
 const aa=action==='attack', k=aa?closeMove?'斩':role==='弓'?'矢':'弹':kind;
 const [x,y]=p.tip,[X,Y]=b.hit, h=pl.hit,at=pl.cast, finish=pl.finish, amp=fightFx;
 if(p.charge>0){
  const s=p.charge;glow(x,y,58*amp+26,fx,s*.9);cross(x,y,45*s*amp,bright,.14,45+t*186);
  for(let i=0;i<10;i++){let u=(t*2+i*.11)%1,a=i*2.4+t*4;dot(x+cos(a)*85*u,y+sin(a)*76*u,2+s*2,high)}
 }
 const hold=pulse(t,at-.08,at+.01,finish,finish+.27);
 if('矢弹扇贯连回锁涌'.includes(k)){
  const travel=max(.09,h-at);
  for(let [i,fire] of pl.shots.entries()){
   let age=t-fire;if(age<-.15||age>travel+.28)continue;
   let a=getSource(fire).tip,B=targetPoint(fire+travel).hit,u=age/travel;
   if(age<.2){let q=pulse(age,-.1,0,.02,.2);glow(...a,71,fx,q*.8);cross(...a,46*q,white,.21,17)}
   if(k==='锁'&&age>0){let v=min(1,u);alpha(1-ramp(age,travel,travel+.24));line([x,y,lerp(a[0],B[0],v),lerp(a[1],B[1],v)],low,17);c.setLineDash([8,9]);line([x,y,lerp(a[0],B[0],v),lerp(a[1],B[1],v)],high,9);c.setLineDash([]);end()}
   if(k==='扇'){
    const n=cfg.skill.id==='missfortune-R'?7:cfg.skill.id==='gwen-R'?1+2*i:cfg.count;
    for(let j=0;j<n;j++){let v=j-(n-1)*.5;bolt(a,[B[0]-18*abs(v),B[1]+v*(n>6?46:62)],u,v*7,t,role==='弓'?'矢':'弹',.65)}
   }else {
    let curve=k==='回'?-68:aa?[12,-33,47][i%3]:k==='连'?sin(i*3.73)*54:k==='弹'?-(cfg.seed%3)*31:0;
    bolt(a,B,u,curve,t,k,(k==='连'?.75:1)*(aa?.89:1))
   }
  }
  if(k==='回'&&t>=h&&t<=finish)bolt(targetPoint(h).hit,getSource(finish).tip,(t-h)/(finish-h),78,t,k);
 }
 if('线引握汲'.includes(k)){
  if(k==='线'&&t<h){
   const q=pulse(t,.15,h*.62,h-.04,h+.05);alpha(q);line([x,y,X,Y],fx+'9a',4);c.setLineDash([8,10]);line([x,y,X,Y],bright,1.5);c.setLineDash([]);end()
  }
  const beam=pulse(t,h-.001,h+.002,finish,finish+.16);
  const power=pl.hits.reduce((s,v)=>max(s,(t>=v?1-ramp(t,v,v+.24):0)),0);
  if(beam)ray(x,y,X,Y,t,beam,amp*(k==='线'?43+22*power:14+power*9),k==='线'?.14:1.25);
  if(k==='汲'&&beam){
   for(let i=0;i<6;i++){const q=(t*1.35+i/6)%1;glow(lerp(X,x,q),lerp(Y,y,q)+sin(q*pi)*57*cos(i*8),27,high,beam)}
  }
 }
 if('落流'.includes(k)){
  for(const [j,impactAt] of pl.hits.entries()){
   let m=(t-impactAt)/max(.19,h-at)+1;
   if(m<0||m>1)continue;
   let B=targetPoint(impactAt).hit;
   const mega=who.id==='garen', star=who.id==='aurelionsol';
   let o=mega?0:sin(j*4+1)*159;start(B[0]+o*(1-m),lerp(-70,B[1],m*m),atan2(B[1]+70,-o)/deg);
   glow(0,0,164,fx,.92,1.46);
   poly([-360,-76,10,-13,10,13,-360,76],G(-332,0,0,0,fx+'00',fx,high));
   if(mega){
    P('M-285 -17 L-246 -16 -212 -100 -197 -69 -206 -39 -66 -23 24 0 -66 23 -206 39 -197 69 -212 100 -246 16 -285 17Z',steel(-78,156,'#ffc849'),white,4);
    poly([-218,0,-160,-12,23,0,-160,12],white);
   }else{
    let r=star?90:46;
    oval(0,0,r,r,R(8,-5,r,white,high,fx),bright,3);
    start(0,0,t*248);oval(0,0,r*1.73,r*.51,null,high,4);cross(0,0,r*1.43,white,.12,37);end()
   }
   end()
  }
 }

 if('斩刺旋劈突影跃'.includes(k)){
  for(const [i,hit] of pl.hits.entries()){
   let u=(t-hit+.14)/.46;if(u<0||u>1)continue;
   let B=targetPoint(hit).hit;
   let swing=k==='刺'?0:k==='劈'?76:k==='跃'?65:k==='突'?-8:k==='旋'?i*77:((i+cfg.seed)%2?42:-32);
   alpha(pulse(u,0,.28,.39,1));
   start(B[0]-21,B[1],swing,amp,amp);
   if(k==='刺'||k==='突'){
    poly([-360,0,-155,-19,12,-11,164,0,-166,11],G(-312,0,150,0,fx+'00',fx,high));
    poly([-219,0,10,-6,146,0,-26,6],white)
   }else{
    start(-32,14,-35+64*u);
    P('M-208 -164 Q-109 -203 16 -95 Q143 6 95 172 Q103 85 -18 -33 Q-88 -117 -208 -164Z',G(-160,-150,57,134,low+'00',fx,high,fx+'21'),high,2);
    F('M-172 -152 Q58 -129 95 121 Q46 -86 -172 -152Z',white);
    L('M-102 -161 Q42 -116 97 20',high,4);end()
   }
   end();end()
  }
 }
 if(k==='墙'||k==='阵'){
  const env=pulse(t,h-.35,h+.03,finish+.09,finish+.53);
  if(env){alpha(env);for(let j=-2;j<=2;j++){
   let a=(j+2)*tau/5+t*1.5;
   let tx= k==='阵'?X+137*cos(a):X+j*62;
   let ht=(k==='阵'?217:259)+abs(sin(j*31))*67;
   start(tx,floorY+(k==='阵'?sin(a)*42:0),j*3,1,env);
   poly([-31,0,-17,-ht*.71,0,-ht,28,-ht*.7,32,0],V(-ht,ht,bright,fx+'93',low+'38'),high,2);
   poly([0,-ht,2,-32,-16,-ht*.73],bright+'a8');end()
  }end()}
 }
 if(k==='召'&&hold){
  for(let j=-1;j<=1;j++){
   const q=clamp((t-at)/max(.21,h-at));
   let C=lerp(p.x+95,X-98+j*61,q);
   start(C,floorY-72-j*35+sin(t*7+j)*12,-13,hold);
   glow(0,0,86,fx,.66);
   P('M-52 -50 L-9 -25 32 -31 42 -56 50 -5 22 26 -9 34 -29 11 -40 21Z',theme(-44,83,low),high,3);
   gem(20,-6,12,6,bright,null,0);L('M-16 15 L-43 35 -48 45 M23 21 L14 42',fx,7);end()
  }
 }
 if('域爆环印翼'.includes(k)){
  if(k==='印'&&hold){alpha(hold);start(X,Y-29,t*44);for(let i=0;i<4;i++){c.rotate(pi/2);gem(0,86,11,31,fx,high,2)}end();end()}
  const splash=pulse(t,h-.16,h+.08,finish,finish+.41);
  if(splash&&k!=='印'){
   for(let j=0;j<19;j++){let a=j*2.31+t*2,z=(j*.38+t*.78)%1;
    let px=X+(140+53*z)*cos(a),py=floorY-z*279+51*sin(a);
    alpha(splash*sin(z*pi));glow(px,py,23,fx,.74);gem(px,py,4,9,high,null,0);end()}
   if(k==='翼'){
    for(let j=0;j<9;j++){
     let a=t*1.65+j*tau/9;
     ravenBird(p.x+337*cos(a),p.core[1]+108*sin(a),.51,90+a/deg,cos(j+t*19),splash)
    }
   }
  }
 }
}
function backgroundFX(t,p,b){
 const at=pl.cast,h=pl.hit,stop=pl.finish,x=p.x,y=floorY;
 const alive=pulse(t,at*.29,at,stop+.03,min(pl.len-.015,stop+.59));
 if(action!=='skill'||alive<=0)return;
 const intensity=alive*(cfg.skill.key==='R'?.77:.46);
 glow(x,y,112,fx,.39*intensity,2.63);
 if('引握汲变疗能护线翼召'.includes(kind))roundMark(x,y-168,191,1,t*42,.7*intensity);
 if('爆阵墙流落环域印汲引握召翼跃'.includes(kind))roundMark(b.x,y,kind==='环'?205:174,.296,-t*43,intensity);
 if('域流阵爆落'.includes(kind)){
  const v=pulse(t,h-.47,h-.03,stop,stop+.36);
  glow(b.x,y-9,94,fx,v*.62,1.86);
  if(v){alpha(v);box(b.x-144,9,288,557,G(b.x-144,0,b.x+144,0,fx+'00',fx+'52',fx+'00'));end()}
 }
 if('护疗能变移隐翼'.includes(kind)){
  roundMark(x,y,208,.31,t*64,alive*.88);
  if(kind==='护')oval(x,y-181,186,216,R(x,y-181,201,fx+'09',fx+'38',fx+'99'),high,3*alive);
  for(let j=0;j<27;j++){
   const q=(j*.33+t*.68)%1,px=x+156*cos(j*29+t),py=y-407*q;
   alpha(alive*sin(q*pi));line([px,py,px,py+51],V(py,51,high,fx+'00'),2.6);
   if(kind==='疗'){box(px-8,py-2,16,4,bright);box(px-2,py-8,4,16,bright)}
   else cross(px,py,9,high,.18,t*80);end()
  }
 }
}
function showValue(x,y,d,val,good=false){
 if(d<0||d>.82)return;
 const rise=(1-(1-d/.82)**3);
 alpha(1-ramp(d,.42,.82));label((good?'+':'')+val,x+47+32*d,max(95,y-53-rise*78),32+9*pulse(d,0,.065,.08,.16),good?'#83ffd7':'#ffe2a1','center',900,5);end()
}
function panel(x,y,w,h,r,bg,st){
 const p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,bg,st,1.4)
}
function healValue(i){return pl.heal.length===1?245:pl.signature?Math.floor(365/pl.heal.length):[32,32,103][i]||32}
function topDisplay(t,opponent=false){
 // Small in-scene titles and health bars can be suppressed for the clean export.
 const reflex=opponent&&'握'===kind&&action==='skill';
 const name=who.name,tag=action==='skill'?cfg.skill.key+'  '+cfg.skill.name:{idle:'待机呼吸',walk:'移动',attack:'普通攻击',hurt:'受击'}[action];
 const opp=opponent?(reflex?'斯维因':'玛尔扎哈'):cfg.target==='auto'&&pl.rival?pl.rival.name:'训练靶';
 const right=reverse?!reflex:reflex,soloHUD=supportive||cfg.target==='none';
 for(const s of soloHUD?[0]:[0,1]){
  const facing=(s?!right:right),x=facing?W-44:44,y=58,a=facing?'right':'left',sign=facing?-1:1;
  const tint=s?'#70d9fa':fx;
  const hp=(z)=>clamp(1-pl.hits.reduce((n,dt,i)=>n+(dt<=z?pl.damage[i]:0),0)/1000,.03,1);
  const hpActor=action==='hurt'?hp:pl.heal.length?z=>clamp(.62+pl.heal.reduce((sum,v,i)=>sum+(v<=z?healValue(i)/1000:0),0)):()=>1;
  const pct=s?hp:hpActor;
  const width=292,main=s?opp:name;
  start(x,y,0,sign,1);
  panel(-4,-5,width+8,21,4,'#040c21cd','#eff2ff54');
  box(0,0,width*pct(t-.26),10,'#ffe0bd');box(0,0,width*pct(t),10,V(0,10,pale(tint,.32),tint));
  for(let j=1;j<10;j++)box(width*j/10,0,1.7,10,'#0a0d2b89');
  end();label(main,x,y-25,23,'#f5f4ff',a,800,3.8);
  label(Math.round(pct(t)*1000)+' / 1000',x+sign*width,y-23,17,'#e0eaff',facing?'left':'right',600,3.3);
 }
 const usable=soloHUD?382:232,tt=tag.length>17?18:22;
 c.font='bold '+tt+'px "Microsoft YaHei UI",sans-serif';
 const maxW=min(usable,c.measureText(tag).width*.5+32);
 panel(640-maxW,25,maxW*2,48,24,'#040d20a8','#b8ccf538');
 c.font='bold '+tt+'px "Microsoft YaHei UI",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f5f5ff';c.fillText(tag,640,49,maxW*2-29)
}


// Stage effects are split at the character plane. Randomness is seeded, all curves are seekable.
function crescent(x,y,r,stretch,spin,turn,length,width,col,opacity=1){
 if(opacity<=0||r<=1)return;
 alpha(opacity);start(x,y,spin,1,stretch);
 const pts=[],arc=[],gleam=[];
 for(let i=0;i<=42;i++){
  const q=i/42,angle=(turn+q*length)*deg,z=sin(pi*q)**.71,w=width*z;
  pts.push((r+w*.38)*cos(angle),(r+w*.38)*sin(angle));
  arc.unshift((r-w)*cos(angle),(r-w)*sin(angle));
  gleam.push((r-w*.18)*cos(angle),(r-w*.18)*sin(angle))
 }
 poly([...pts,...arc],R(0,0,r+width,deep(col,.63)+'40',[.68,col+'33'],[.89,col],[.94,pale(col,.61)],col+'99'));
 line(pts,pale(col,.72),2.3);line(gleam,'#fffdf4',width>14?4.5:1.7);
 end();end()
}
function shardRain(x,y,z,n,w,h,col,seed=15,kind='star'){
 if(z<=0)return;const rand=rng(seed*113);alpha(z);
 for(let j=0;j<n;j++){
  let a=rand()*tau,r=rand(),m=(rand()+sceneTime*(.24+.4*r))%1,q=sin(pi*m);
  let X=x+(cos(a)*(.43+.62*r)+.09*sin(sceneTime*7+j))*w,Y=y+sin(a)*.18*w-m*h;
  alpha(q);start(X,Y,a/deg+m*156,.33+r*.84);
  if(kind==='leaf'){
   P('M-13 0 Q-4 -17 17 -5 Q7 11 -13 0Z',pale(col,.37),col,2);L('M-12 0 L12 -4',white,1.2)
  }else if(kind==='plus'){
   start(0,0,-a/deg-m*156);box(-3,-11,6,22,col);box(-11,-3,22,6,col);dot(0,0,3,white);end()
  }else{
   if(j%3)gem(0,0,4,11,white,col,1.9);else{glow(0,0,24,col,.65);cross(0,0,13,white,.21)}
  }
  end();end()
 }end()
}
function shock(x,t,r,col,groundY=floorY,up=true){
 if(t<-.22||t>1.11)return;
 const z=pulse(t,-.19,.018,.075,.66),f=clamp(t/1.04),d=1-(1-f)**3;
 glow(x,groundY-21,r*.45,col,z*.72,2.9);
 if(up&&z>.01){
  alpha(z*.77);start(x,groundY,0,r/322);
  for(let j=0;j<19;j++){
   let a=j*2.4+.53,dx=cos(a)*215,dy=sin(a)*51,ht=sin(j*3.1+f+.8)**2;
   poly([dx*.42,dy,dx*.64,-37,dx*1.53,-72-256*ht,dx*.81,dy-8,dx,dy+12],V(-298,325,col+'00',col+'af',high,bright))
  }
  end();end()
 }
 if(t<=0)return;
 alpha(1-f**1.4);
 for(let j=0;j<3;j++){
  let q=max(.001,d-j*.12);
  oval(x,groundY,r*q,r*.26*q,null,j?col:white,8*(1-f)+1);
  crescent(x,groundY,r*q,.26,0,j*139+390*f,102,36*(1-f),col,.88)
 }
 if(up){
  let rand=rng(47);
  for(let j=0;j<19;j++){
   let a=rand()*tau,l=r*(.34+rand()*.74),k=rand();
   start(x+cos(a)*d*l,groundY+d*sin(a)*.23*l-sin(pi*f)*k*157,a/deg+625*f,.46+.35*k);
   poly([-9,-5,10,-14,22,-2,9,12,-18,10],steel(-13,25,deep(col,.49)),night,1.8);end()
  }
 }
 end()
}
function lightning(x,y,X,Y,seed,size,opacity,col){
 if(opacity<=.005)return;alpha(opacity);const r=rng(3247*seed+27);
 const arr=[x,y];
 for(let j=1;j<15;j++){
  let q=j/15,px=lerp(x,X,q)+(r()-.5)*98*sin(pi*q),py=lerp(y,Y,q);
  arr.push(px,py);
  if(j%4===0){let d=(r()-.5)*183;line([px,py,px+d,py+23,px+d*.7,py+46,px+1.51*d,py+112],pale(col,.68),size*.36)}
 }
 arr.push(X,Y);line(arr,col+'61',size*2.6);line(arr,col,size*1.4);line(arr,white,size*.59);end()
}
function dashBand(x,y,X,Y,a,col,span=135){
 if(a<.001)return;let d=hypot(X-x,Y-y);
 alpha(a);start(x,y,atan2(Y-y,X-x)/deg);
 const grad=G(0,0,d,0,col+'00',col+'a3',pale(col,.47),col+'3f');
 for(let i=-4;i<=4;i++){
  let offset=sin(4.9*i+sceneTime*18)*span*.54+i*span*.074;
  let s=d*.21*cos(i*17+sceneTime*13);
  poly([0,offset*1.2,s+d*.72,offset*.68-7,d+38,offset*.86,d*.83+s,offset*.81+8],grad);
  if(i%2)line([d*.23+s,offset,d,offset*.85],bright,2)
 }
 poly([0,0,d*.71,-12,d+44,0,d*.63,12],grad);end();end()
}
function swipe(x,y,a,z,color=fx,rad=1){
 if(z<=-.19||z>=.46)return;
 let t=(z+.19)/.65,op=pulse(z,-.185,-.023,.029,.41);
 alpha(op);start(x,y,a,rad);
 glow(0,0,65,color,.63,3.6);
 poly([-271,0,-122,-8,-12,-14,290,0,66,7,-91,6],G(-252,0,262,0,color+'00',color,bright,color+'35'));
 poly([-229,0,7,-6,246,0,22,4],white);
 crescent(-26,225,244,1,-5,185+t*41,100,29,color,.91);
 end();end()
}
function stoneBlock(x,y,angle,size,color){
 start(x,y,angle,size);
 outline('M-48 -31 L-11 -54 33 -39 53 -11 42 26 13 48 -23 42 -56 16Z',theme(-43,96,color),5);
 F('M-41 -30 L-10 -49 29 -37 11 -13 -19 -8Z',pale(color,.49));F('M-49 3 L-20 4 -5 27 30 25 9 42 -19 36Z',deep(color,.42));
 line([-42,-19,-21,-28,0,-19],light,3);end()
}
// The stone companion has an independent walk cycle, a heavy wind-up and a final uppercut.
function daisy(u){
 const visible=pulse(u,.87,1.37,4.62,5.39);if(visible<=0)return;
 const move=pulse(u,1.27,1.46,1.99,2.21),hit=maxPulse(u,[2.29,3.01,3.88],.21,.33),back=maxPulse(u,[2.02,2.75,3.55],.24,.22);
 const hop=pulse(u,3.41,3.64,3.68,3.94),stride=u*tau/.48;
 let x=lerp(499,731,ramp(u,1.24,2.18))+hit*57-24*back;
 const color='#70889c',moss='#71bd55';
 alpha(visible);start(x,floorY,0,.98*visible);
 for(let d of [1,-1]){
  const lift=max(0,d*sin(stride))*42*move+hop*23,xx=d*(46+26*move*cos(stride));
  stoneBlock(xx,-57-lift,d*12,.72,color);stoneBlock(xx,-25-lift,0,.54,night)
 }
 start(0,-127-38*hop+8*move*sin(2*stride)+back*15,11*hit-13*back);
 stoneBlock(62,-13,18,1.05,color);stoneBlock(91+31*back,38-43*hit,25,1.05,deep(color,.33));
 stoneBlock(0,-8,0,1.57,color);
 ornament(19,-14,26,'#8bec62');
 stoneBlock(0,-88,-7-hit*8,1.17,'#9fafac');
 for(let j=-1;j<=1;j++)oval(24+j*22,-88,7,12,'#eaff97',night,3);
 L('M10 -62 Q31 -52 42 -70',night,5);
 for(let j=-2;j<=2;j++)oval(j*22,-125+abs(j*6),21,16,theme(-130,17,moss),edge,3);
 flower(-29,-142,21,hit*30,'#fff7df');flower(16,-136,12,16,'#fff7df');
 stoneBlock(-73,-29,hit*54,1.08,color);stoneBlock(-67+104*hit-49*back,31-57*hit-51*back,30+53*hit,.82,deep(color,.3));
 stoneBlock(-16+144*hit-86*back,50-hit*(u>3.2?146:110)-112*back,hit*95-43*back,1.21,color);
 end();end();end()
}
function sigilEye(x,y,z,t){
 if(z<=0)return;
 alpha(z);start(x,y,0,.87+.15*z,.45+.55*z);
 glow(0,0,109,fx,.81);
 for(let j=0;j<8;j++){
  let a=j*pi/4;start(0,0,a/deg+t*24);gem(0,-72,4,15,fx,bright,2);end()
 }
 P('M-88 0 Q0 -83 88 0 Q6 87 -88 0Z',night,fx,7);
 P('M-70 0 Q1 -57 70 0 Q6 58 -70 0Z',light,white,2);
 oval(0,0,29,30,fx,night,3);gem(0,0,11,26,'#170f21',null,0);dot(7,-14,6,white);
 end();end()
}
function soundNote(x,y,a,s,col){
 start(x,y,a,s);L('M-7 8 L-7 -27 18 -33 18 2',col,5);
 oval(-13,8,11,7,col,null,0,-.44);oval(12,3,10,7,col,null,0,-.44);end()
}
function lightBlade(x,y,a,size,k){
 start(x,y,a,size);glow(0,0,62,fx,.67);
 poly([-28,-433,26,-428,12,-14,0,12,-13,-14],V(-365,390,fx+'00',fx+'84',high));
 P('M-5 -192 L6 -192 8 -151 45 -170 26 -135 13 -124 9 -28 0 10 -12 -27 -14 -123 -33 -138 -44 -166 -7 -151Z',steel(-185,190,fx),white,2.6);
 poly([-5,-120,0,-148,6,-119,0,-1],white);ornament(0,-145,9,fx);end()
}
function signatureFX(t,p,b,front){
 const u=p.u??localClock(t),[A,H,F,T]=pl.signature.clock;
 sceneTime=u;
 const w=(a,d,e,f)=>pulse(u,a,d,e,f),g=(a,d)=>ramp(u,a,d),aura=w(.15,A,F,T-.12),charge=w(.06,A-.09,A+.01,A+.29);
 const X=b.x,Y=b.y,x=p.x,y=p.y-172,L=floorY;
 const after=(alphaFactor,n=4,dt=.052)=>{
  if(alphaFactor<=.01)return;
  for(let j=n;j>0;j--){alpha(alphaFactor*(1-j/(n+1))*.41);drawSource(max(0,t-dt*j));end()}
 };
 const arc=(x,y,r,h,a,spin,span,wd,col,op)=>crescent(x,y,r,h,a,spin,span,wd*cfg.force,col,op);
 const embers=(xc,yc,level,num,r,h,col,seed,k)=>shardRain(xc,yc,level,num,r,h,col,seed,k);
 if(!front){
  if(aura>.001){
   glow(x,L,74,fx,aura*.32,2.64);
   glow(x,y,233,fx,(charge*.38+maxPulse(t,pl.hits)*.31)*cfg.force)
  }
 }else if(p.charge>.01){
  glow(...p.tip,62,fx,.78*p.charge);cross(...p.tip,35*p.charge,white,.17,180*t)
 }
 switch(id){
 case 'yasuo':{
  const z=w(.24,.75,2.33,2.77),r=g(.32,1.04);
  if(!front){
   roundMark(942,L,179,.3,u*185,z*.6);
   for(let m=0;m<7;m++){
    const q=(m/7+u*1.81)%1;
    arc(X-17+44*sin(q*8),L-q*414,105+102*q,.24,4*sin(q*13),u*610+m*84,232,22,fx,z*sin(pi*q)*.76)
   }
   embers(X,L,z,41,193,398,'#8ae7ff',115,'leaf');
   after(w(.55,.84,1.03,1.38)+w(2.64,2.91,3.35,3.59));
   dashBand(311,409,734,262,w(.59,.8,.89,1.19),fx);
   shock(945,u-2.43,299,fx)
  }else{
   if(z>.01){
    for(let j=0;j<3;j++)arc(X-45,Y+69+j*12,200+j*16,.31,17*j-22,u*540+j*71,110,19,fx,z*.82);
    let q=(u*1.6)%1;arc(X-80,Y+119-q*291,209,.31,8,u*431,133,11,fx,.65*z*sin(q*pi))
   }
   for(let [j,h] of pl.hits.entries())swipe(X,Y,[29,-34,15,-55,83][j],t-h,j%2?high:fx,j===4?1.32:.87);
   if(u>=2.43)sparks(931,L-12,(u-2.43)/.73,48,368,61,.57);
  }
  break
 }
 case 'belveth':{
  let z=w(.17,.71,1.34,1.73),sx=lerp(751,x+52,g(.83,1.55)),sy=lerp(L-71,y-3,g(.83,1.55)),f=w(1.29,1.89,3.31,4.16);
  if(!front){
   roundMark(657,L,268,.26,-73*u,z);
   glow(x,y,408,fx,f*.6);shock(620,u-1.78,456,fx);
   embers(x,L,f,40,337,383,fx,431);
   for(let d of [-1,1])arc(x,y,268,.66,56*d,u*124,187,27,fx,f*.86)
  }else{
   if(z>.01){
    alpha(z);start(sx,sy,-3+u*137,.69+.31*z);
    glow(0,0,132,fx,.96);
    for(let i=0;i<8;i++){c.rotate(pi/4);gem(0,-46,9,31,low,high,3)}
    gem(0,0,36,53,theme(-41,87,'#b82aef'),bright,3);
    gem(0,0,12,25,white,null,0);end();end();
    arc(sx,sy,79,.68,u*58,-u*223,217,17,fx,z)
   }
   ring(620,382,u-1.78,.56,472,fx);
   if(f){let q=(u*1.4)%1;arc(x,y+60,213,.4,7,u*196,103,16,fx,.71*f);cross(x-42,y+92-182*q,21*f,white,.18,u*98)}
  }
  break
 }
 case 'fiora':{
  const field=w(3.25,3.51,4.47,4.98);
  if(!front){
   after(maxPulse(t,pl.hits,.19,.26),3,.04);
   roundMark(777,L,341,.36,47*u,field);
   glow(777,L,111,'#4bffbc',field*.66,3.1);
   embers(762,L,field,39,277,268,'#74ffce',818,'plus');
   for(let j=0;j<4;j++)arc(777,L,322,.35,0,u*57+j*90,79,19,'#5effae',field)
  }else{
   for(let [i,at] of pl.hits.entries()){
    const a=[180,270,90,0][i],z=w(.36,.77,3.33,3.6)*(1-ramp(t,at,at+.19)),q=maxPulse(t,[at],.27,.29);
    if(z>.001){
     alpha(z);start(X,Y,a);
     const k=133+9*sin(11*u+i);
     glow(k,0,52,fx,.83);start(k,0,0,1+.26*q);
     P('M32 -55 Q8 -1 35 58 L-22 5 -38 0 -22 -7Z',theme(-49,106,fx),bright,3.9);
     gem(2,0,16,23,night,white,2.5);gem(2,0,7,14,light,null,0);end();end();end()
    }
    swipe(X,Y,[-10,-34,27,8][i],t-at,fx,.82);
    if(t>at&&t<at+.62)sparks(X+125*cos(a*deg),Y+125*sin(a*deg),(t-at)/.62,17,128,i+343)
   }
   if(field){alpha(field);for(let j=0;j<11;j++){
    const a=j*tau/11+u*.69;flower(777+321*cos(a),L+100*sin(a),13+4*sin(u*13+j),u*87,j%2?'#ff7dbb':white)
   }end()}
  }
  break
 }
 case 'kayle':{
  const bless=w(.41,.85,2.51,3.31),rain=w(1.09,1.59,2.07,2.45);
  if(!front){
   roundMark(650,L,365,.31,-57*u,bless);glow(x,y-35,343,fx,bless*.73);
   if(bless){
    alpha(bless);box(x-252,-74,504,646,G(x-252,0,x+252,0,fx+'00',fx+'59',high+'70',fx+'55',fx+'00'));
    oval(x,y-16,214,251,R(x,y-16,237,fx+'05',fx+'37',fx+'a3'),bright,4);
    for(let j=0;j<15;j++){start(x,y-51,j*24+u*9);poly([-6,-211,0,-331,7,-202],V(-332,129,fx+'00',high));end()}
    end()
   }
   shock(706,u-2.06,416,fx);embers(x,L,bless,42,268,537,fx,818);
  }
  if(rain){
   for(let j=0;j<12;j++){
    let a=j*tau/12+.34;
    if((sin(a)>0)!==front)continue;
    const f=g(1.63+(j%3)*.059,2.059+(j%2)*.05);
    alpha(rain*(front?.87:1));
    lightBlade(633+357*cos(a),lerp(119+67*sin(a),L+99*sin(a),f*f),-cos(a)*11,.76+.2*sin(a),f);end()
   }
  }
  if(front&&bless){
   arc(x,y-8,209,1.12,8,116+u*103,102,8,fx,bless);
   arc(x,y-238,126,.25,0,u*112,344,12,fx,bless);
   cross(x+89,y-238,bless*31,bright,.19,9)
  }
  break
 }
 case 'xinzhao':{
  let f=w(.72,1.12,3.08,3.9),r=clamp(.2+.8*g(.69,1.2)),s=w(.49,.91,1.18,1.63);
  if(!front){
   after(w(.63,.89,1.03,1.28),3);
   roundMark(590,L,364*r,.32,u*42,f*.78);
   shock(609,u-1.04,404,fx,L,false);
   for(let j=0;j<13;j++){
    let a=tau*j/13+.72*u;
    let xx=590+354*r*cos(a),yy=L+103*r*sin(a);
    if(sin(a)>.1)continue;
    alpha(f*.73);start(xx,yy,0,.91,1);
    poly([-33,7,-34,-111,0,-167,37,-118,33,7],V(-156,165,fx+'00',fx+'46',fx+'ab'),high,1.6);
    gem(0,-45,8,18,fx,light,2);end();end()
   }
  }else{
   for(let j=0;j<3;j++)arc(x,y-16*j,318+j*29,.35,-8,u*578+j*48,248,31-j*6,fx,s*(1-j*.19));
   arc(590,L,364*r,.31,0,0,180,17,fx,f);
   swipe(X,Y,-4,u-1.04,fx,1.18)
  }
  break
 }
 case 'yone':case 'ambessa':{
  const dual=id==='yone',z=w(.12,.5,A,A+.16),dash=w(A-.08,A+.14,A+.31,A+.63);
  if(!front){
   const x0=dual?243:299,x1=dual?1065:957;
   if(z){
    alpha(z);
    for(let d of [-1,1]){
     const tone=d<0&&dual?'#72c5ff':fx,yy=L+64*d;
     poly([x0,L,x0+41,yy,x1,yy,x1,L],V(L-63,126,tone+'2e',tone+'77',tone+'20'));
     line([x0,yy,x1,yy],tone,5);
     for(let i=0;i<8;i++){
      const xx=x0+((.61*u+i/8)%1)*(x1-x0);
      line([xx-18,yy-15,xx,yy,xx-18,yy+15],pale(tone,.48),3)
     }
    }
    end()
   }
   after(dash+(dual?w(2.55,2.75,2.82,3.11):0),5,.042);
   for(let d of [-1,1])dashBand(x0,412+d*43,x1,332+d*57,dash,d===-1&&dual?'#66d5ff':fx,194);
   if(!dual){shock(813,u-1.97,321,fx);roundMark(850,L,227,.31,u*93,w(1.13,1.57,1.97,2.38))}
  }else if(dual){
   for(let j of [1,-1]){swipe(X,Y,j*28,u-1.39,j>0?fx:'#91dcff',1.5);arc(X,Y,156,.61,j*52,j*310*u,180,21,j>0?fx:'#9be4ff',w(1.15,1.38,1.79,2.16))}
   if(u>1.3&&u<1.96)sparks(795,Y,(u-1.3)/.66,31,276,44)
  }else{
   const a=w(1.01,1.2,1.8,2.05);
   if(a){for(let j of [-1,1]){
    arc(X,Y,124,.66,j*37,260*u+92*j,224,21,fx,a);
    swipe(X,Y,j*34,u-1.11,fx,.65)
   }}
   swipe(X,Y,79,u-1.98,fx,1.13)
  }
  break
 }

 case 'sona':case 'yuumi':case 'gwen':{
  const harp=id==='sona',needles=id==='gwen';
  if(!front){
   if(harp){
    roundMark(x,L,173,.28,-81*u,aura*.71);
    for(let i=0;i<3;i++)arc(x,y,149+i*26,.65,19,142*u+i*121,98,10,fx,aura*.69)
   }else if(!needles){
    embers(x,L-40,aura,22,163,326,'#ffcb5e',43);
    arc(x,y+78,157,.35,-6,u*174,271,8,'#fff495',aura)
   }
  }else{
   for(let [j,at] of pl.shots.entries()){
    let age=t-at,hitAt=pl.hits[j],life=max(.09,hitAt-at),v=age/life;
    if(v<-.47||v>1.47)continue;
    const socket=getSource(at),startAt=!harp&&!needles?[socket.x+117,socket.y-31]:socket.tip;
    let goal=targetPoint(hitAt).hit;
    const [ax,ay]=startAt,[bx,by]=goal;
    let q=clamp(v),xx=lerp(ax,bx,q),yy=lerp(ay,by,q);
    if(needles){
     const n=2*j+1;
     for(let i=0;i<n;i++){
      const k=i-j,offset=k*58;
      const cx=xx-15*abs(k)*sin(q*pi),cy=yy+offset*(.75+.36*sin(pi*q));
      const fly=pulse(v,-.41,-.03,.92,1.18);if(!fly)continue;
      alpha(fly);
      let a=atan2(by-ay-.26*offset,bx-ax)/deg;
      start(cx,cy,a,.89+.11*q);
      const length=132+71*q;
      glow(-60,0,47,fx,.54,2);
      poly([-length-49,0,-86,-19,16,0,-88,18],G(-length,0,0,0,fx+'00',fx+'9d',high));
      P('M-119 0 L-139 -17 -101 -11 -95 -7 -23 -9 31 0 -19 8 -97 7 -132 13Z',steel(-13,26,'#96feff'),bright,2);
      gem(-95,0,15,6,night,light,2);cross(-13,1,15,white,.13,u*270);
      const pts=[];
      for(let k=0;k<13;k++)pts.push(-104-k*9,13*sin(k*.69+t*18));
      line(pts,j%2?'#fc9def':high,3.1);end();end()
     }
    }else{
     const z=pulse(v,-.18,.06,1,1.39);if(!z)continue;
     const color=harp?fx:[fx,'#8ee8ff','#ffae6a','#ffa3dc',fx][j];
     let a=atan2(by-ay,bx-ax)/deg;
     alpha(z);start(ax,ay,a);
     const len=hypot(bx-ax,by-ay)*max(0,v),ht=(harp?131:102)*(.58+.54*q);
     const tail=max(0,len-(harp?477:218));
     box(tail,-ht,len-tail,ht*2,G(tail,0,len+1,0,color+'00',color+'40',color+'96'));
     for(let k=-2;k<=2;k++){
      let y=k*ht*.48,pts=[];
      for(let n=0;n<=15;n++){let f=n/15;pts.push(lerp(tail,len,f),y+11*sin(u*15+k+7*f)*sin(f*pi))}
      line(pts,G(tail,0,len+1,0,fx+'00',high,white),k===0?5:3)
     }
     for(let n=0;n<6;n++){
      const f=(n/6+u*.67)%1,yy=ht*sin(n*2.36+u*4);
      if(harp)soundNote(lerp(tail,len,f),yy,17*sin(u*7+n),.71+f*.23,bright);
      else cross(lerp(tail,len,f),yy,8+f*15,white,.31,24*n+139*u)
     }
     for(let d of [-1,1]){
      start(len,0,0,1,d*ht/127);
      P('M-59 -9 Q18 -71 -42 -154 Q35 -118 41 -27 L56 -58 51 -10 26 15 -17 13Z',G(-55,0,42,0,color+'00',color,bright),white,2.4);end()
     }
     start(len+17,0,u*49);
     if(harp){gem(0,0,35,72,fx,white,3.8);gem(0,0,16,39,white,null,0)}
     else{cross(0,0,44,high,.46);cross(0,0,34,white,.25)}
     end();end();end()
    }
   }
   if(harp&&b.dance>0){
    alpha(b.dance);
    for(let j=0;j<6;j++){let a=j*pi/3+u*3;soundNote(X+143*cos(a),Y-177+48*sin(a),a/deg*.21,.89,fx)}
    end()
   }
  }
  break
 }
 case 'zaahen':case 'volibear':case 'viego':{
  const bear=id==='volibear',mist=id==='viego',zc=bear?818:mist?832:713,R0=mist?279:bear?331:383;
  const tele=w(.22,A+.29,H,H+.5),lift=w(A-.17,A+.17,H-.13,H+.16),stay=w(H-.09,H+.21,F,T-.42);
  if(!front){
   roundMark(zc,L,R0,.31,61*u,tele);
   if(tele){
    for(let j=0;j<4;j++){
     let a=j*90-118*u;
     arc(zc,L,R0*(1.26-.29*g(A,H)),.31,0,a,65,14,fx,tele)
    }
   }
   after(lift,3,.05);shock(zc,u-H,R0+63,fx);
   if(bear){
    const z=w(.31,.85,H-.31,H)+w(H-.28,H,H+.24,H+.73);
    for(let d of [-1,0,1])lightning(x+d*135,-131,x+d*112,y+127,Math.floor(24*u)+37*d,10+(d?0:7),z,fx);
    glow(x,y,254,fx,stay*.75);embers(x,L,stay,42,199,382,'#8fceff',31)
   }else if(mist){
    embers(zc,L,tele+stay*.71,47,235,380,fx,35);
    for(let j=0;j<6;j++){
     let a=(u*.7+j/6)%1;arc(zc,L-325*a,193+96*a,.34,15,u*191+j*51,157,29,fx,(tele+stay)*sin(a*pi)*.69)
    }
    if(lift){alpha(lift);start(zc,L,-7);poly([-142,-658,-13,0,16,0,149,-683],V(-664,664,fx+'00',fx+'88',high));end();end()}
   }else{
    glow(zc,L-42,199,fx,tele*.82,2.17);
    if(lift)for(let j=0;j<9;j++){
     let a=tau*j/9;
     start(zc+315*cos(a),L+87*sin(a),18*cos(a));
     alpha(lift);poly([-29,0,6,-283,33,0],V(-273,272,fx+'00',fx,high));end();end()
    }
   }
  }else{
   if(bear){
    if(stay)for(let j=0;j<2;j++)lightning(x-102+j*133,y-92+j*54,x-28+j*161,y+98,Math.floor(u*13)+j*41,3.7,.75*stay,fx);
    ring(zc,L-128,u-H,.52,294,fx)
   }else if(mist){
    swipe(zc,L-167,76,u-H,fx,1.57);
    for(let j of [-1,1])swipe(zc,L-143,j*41,u-H-.094,fx,.92)
   }else{
    swipe(zc,L-149,65,u-H,fx,1.4);
    for(let j of [-1,1])arc(zc,L-54,349,.51,0,87*j+321*u,145,42,fx,w(1.58,1.74,1.88,2.25))
   }
   if(u>H)sparks(zc,L-45,(u-H)/.62,42,408,9,.58)
  }
  break
 }
 case 'ivern':{
  const birth=w(.38,.81,1.37,1.92);
  if(!front){
   roundMark(506,L,139,.35,u*94,birth);shock(499,u-.99,158,'#95f56e');
   embers(524,L,birth,26,149,292,'#83d232',855,'leaf');
   const f=w(.93,1.39,4.59,5.28);
   if(f&&cfg.scene!=='none'&&stageLayer==='full'){alpha(f);ground(lerp(506,731,g(1.3,2.22)),L,'#85c96f');end()}
   shock(937,u-3.88,263,'#c9f167');
   embers(854,L,w(1.91,2.29,4.14,4.59),23,167,277,'#9ee64e',718,'leaf')
  }else{
   for(let [j,at] of pl.hits.entries())swipe(X,Y,[6,21,-49][j],t-at,fx,j===2?.93:.57);
   if(u>.73&&u<1.58)sparks(511,L-76,(u-.73)/.86,23,205,48);
   if(u>4.64&&u<5.57)sparks(711,L-97,(u-4.64)/.93,29,208,771);
  }
  break
 }
 case 'janna':{
  const field=w(.57,1.11,3.61,4.58);
  if(!front){
   roundMark(527,L,411,.33,-68*u,field*.81);shock(528,u-.92,561,fx,L,false);
   glow(x,y,271,fx,field*.52);
   embers(x,L,field,38,317,406,'#86ffce',19,'plus');
   for(let j=0;j<7;j++){
    let n=(j/7+u*.69)%1;
    arc(527,L-460*n,353+57*cos(t*5+n*8),.31,3+5*sin(n*5),u*252+83*j,231,26,fx,field*sin(pi*n)*.78)
   }
  }else{
   for(let i=0;i<4;i++){
    let n=(i/4+u*.62)%1;
    arc(527,L+33-n*411,348+68*n,.29,6,u*344-i*33,117,14,fx,field*sin(pi*n)*.95)
   }
   embers(537,L,field,36,379,390,'#b1ef8c',49,'leaf');
   dashBand(682,Y,1003,Y-54,w(.8,1.08,1.25,1.62),fx,161)
  }
  break
 }
 case 'twistedfate':case 'ryze':{
  const cards=id==='twistedfate',src=cards?265:317,dest=cards?659:930;
  const z=w(.43,.96,H+.02,H+.62),d=w(A-.02,A+.65,F,T-.28),snap=w(H-.31,H-.08,H+.14,H+.51);
  if(!front&&!cards){
   dashBand(src,L,dest,L,.26*d,fx,48);
   for(let j=0;j<12;j++){
    let n=(u*.7+j/12)%1;cross(lerp(src,dest,n),L-74*sin(pi*n),14*d,high,.19,45)
   }
  }
  for(let i=0;i<2;i++){
   const ax=i?dest:src,op=i?d:z,R0=cards?144:218,dir=i?1:-1;
   if(op<.005)continue;
   if(!front){
    glow(ax,L,117,fx,op*.65,2);
    roundMark(ax,L,R0,.36,dir*u*95,op);
    if(!cards||snap){alpha(cards?snap*.68:op*.56);
     box(ax-R0,-85,R0*2,665,G(ax-R0,0,ax+R0,0,fx+'00',fx+'9f',high+'79',fx+'9f',fx+'00'));
     end()
    }
    if(!cards)for(let j=0;j<4;j++){
     let k=(u*.56+j/4)%1;
     arc(ax,L-463*k,R0*(.85+.28*k),.36,0,dir*281*u+j*81,268,11,fx,op*sin(pi*k));
    }
    embers(ax,L,op,28,R0,419,fx,i+41);
    shock(ax,u-H,R0+22,fx,L,false)
   }
   for(let j=0;j<(cards?11:10);j++){
    let a=tau*j/(cards?11:10)+u*dir*2.3;
    if((sin(a)>0)!==front)continue;
    let yy=cards?(i?L-58:L-172):L-98-52*sin(7*u+j);
    start(ax+R0*cos(a),yy+sin(a)*56,16*cos(a),.81+.18*sin(a));alpha(op);
    if(cards)fortuneCard(0,0,12*sin(a),.96,j);
    else{
     gem(0,0,20,48,fx+'6a',high,2);
     line([-7,-14,9,0,-9,13,-1,-16,5,13],white,3.6)
    }
    end();end()
   }
   if(front){arc(ax,L,R0,.36,0,0,180,14,fx,op);glow(ax,L-141,228,fx,snap*.93);cross(ax,L-175,147*snap,bright,.19,0)}
  }
  if(front&&cards)sigilEye(X,Y-222,w(.38,.76,2.55,3.27),u);
  break
 }
 case 'masteryi':{
  const active=w(.49,.81,3.49,4.26);
  if(!front){
   after(w(.86,1.1,3.92,4.18),6,.059);
   glow(x,y,235,fx,.52*active);roundMark(x,L,174,.29,u*123,active);
   embers(x,L,active,23,148,345,fx,38);
   dashBand(x-367,y+43,x,y,active*.71,fx);
  }else{
   for(let [j,at] of pl.hits.entries())swipe(X,Y,[47,-26,21,-46][j],t-at,fx,.91);
   arc(x,y,179,.33,22,u*303,124,13,fx,active);arc(x,L-77,194,.29,-6,u*335+20,110,9,fx,active);
   if(active){glow(...p.tip,61,fx,active*.83);cross(...p.tip,26*active,white,.24,t*182)}
  }
  break
 }
 }
}



// A frame can be rendered into a scene, a transparent character layer, or effects alone.
function backdrop(t){
 if(cfg.scene==='none')return;
 if(cfg.scene==='snow'){scenery(t);snow(t,false);return}
 const grid=cfg.scene==='grid';
 box(0,0,W,H,grid?'#1d2232':R(640,337,780,'#544189','#25274e','#080f27'));
 if(!grid){
  let rnd=rng(49);for(let i=0;i<184;i++){let x=rnd()*W,y=rnd()*523;alpha(.55+.43*cos(t*2.4+i));cross(x,y,rnd()*3.7,'#d4eeff',.21,0);end()}
  glow(640,468,271,'#878afa',.3,2.7);
  for(let s of [-1,1]){
   start(640,412,0,s,1);
   for(let j=0;j<6;j++){
    start(218+92*j,j%2?6:-23+sin(j+4*t)*4);
    poly([-35,77,-33,-67,-17,-83,0,-156-j*21,15,-76,38,-58,37,100],V(-196,217,'#7682c4','#313969','#191d39'));
    poly([0,-151-j*21,18,-73,20,30,1,29],'#6168a7');gem(0,-47,6,23,'#9ae6ff',null,0);end()
   }end()
  }
  box(0,470,W,264,V(467,255,'#343569','#555593','#181935','#0d1129'));
  for(let j=0;j<4;j++)oval(640,581,450+j*41,70+j*11,null,'#acccff5a',j===2?4:1.4)
 }else{
  for(let x=0;x<=W;x+=32)box(x,0,1,H,x%128?'#d5e5ff0c':'#d5e5ff1c');
  for(let y=2;y<H;y+=32)box(0,y,W,1,y%128!==2?'#d5e5ff0c':'#d5e5ff1c');
  box(0,floorY,W,1.5,'#93cff88f');box(640,0,1.5,H,'#93cff853')
 }
}
function ground(x,y,col,fly=0){
 glow(x,y,41-5*fly,'#080d22',.82,3.7);
 oval(x,y,127-19*fly,17,'#09112e60');
 if(!clean){oval(x,y,128,19,null,col+'7d',2);glow(x,y-8,27,col,.18,4)}
}
let rivalEngine=null,worldScale=1;
function renderOpponent(t,b){
 if(cfg.target!=='auto'||!pl.rival){dummy(t);return}
 if(!rivalEngine){
   const h=pl.rival;
   rivalEngine=yiqiEngine(canvas,{...cfg,hero:h,kind:'弹',art:null,action:'idle',color:h.fx,plan:{len:6.4,shots:[],hits:[],heal:[],self:true,rival:null,signature:null}},null)
 }
 rivalEngine.puppet(t,b,clean);
 if(!clean&&b.flash)glow(...b.hit,113,bright,b.flash*.92)
}
function puppet(t,b,noFX){
 clean=poseOnly=noFX;
 let p=position(t+.42),sx=b.faceDir||-1;
 let j=b.jerk+(b.grab||0)*.72;
 p.x=b.x;p.y=b.y+176+(p.y-floorY)*.54;
 p.mag=(p.mag||1)*.87;p.faceDir=sx;p.bend-=j*15;p.head-=8*j;
 p.flying=max(p.flying,clamp((b.lift||0)/84));p.lower+=6*j;p.blink=max(p.blink,clamp(j));p.flow+=j*18;
 p.shout+=.39*j;p.near[0]-=35*j;p.near[1]+=16*j;p.near[2]+=36*j;
 p.far[0]+=38*j;p.far[1]-=63*j;
 if(b.dance){p.near[1]-=98*b.dance;p.far[1]-=107*b.dance;p.walk=b.dance}
 pivot(b.x,b.y,b.turn);drawRig(p);end()
}
function render(t,options={}){
 t=clamp(t,0,pl.len);
 pixel=canvas.width/W;reverse=cfg.flip;stageLayer=options.layer||'full';detail=!!options.bones;
 let full=stageLayer==='full',onlyFX=stageLayer==='effects',onlyHero=stageLayer==='actor',
  withFX=cfg.fx&&!onlyHero,withScenery=full&&cfg.scene!=='none',hud=cfg.hud&&full,actorOn=!onlyFX;
 poseOnly=clean=!withFX;
 let targetOn=full&&!supportive&&cfg.target!=='none',special=action==='skill'&&pl.special;
 let hero,enemy;
 c.setTransform(pixel,0,0,pixel,0,0);pen();c.clearRect(0,0,W,H);
 if(withScenery)backdrop(t);
 start(reverse?W:0,0,0,reverse?-1:1,1);
 worldScale=Scast?(pl.signature?(id==='belveth'?(brave?.66:.739):brave?.735:.804):action==='attack'?.84:action==='walk'&&brave?(id==='yone'?.798:.866):solo?.955:.9):1;
 pivot(640,floorY,0,worldScale);
 if(special){
  let local=sampleSpecial(t),a=pose(local,0),b=pose(local,1),all=[a,b],caster=kind==='翼'?0:1,other=1-caster;
  trace=[];hero=all[caster];enemy=all[other];
  if(withFX){
   zone(local,a,b,false);
   if(caster===0){ring(a.x,a.y-123,local-seq.demon-.63,.65,315,fx);ring(a.x,a.y-134,local-seq.demon-3.23,.54,607,fx)}
  }
  for(let id of [0,1]){
   const o=all[id],isSource=id===caster;
   if(withScenery&&(isSource||targetOn))ground(o.x,o.ground,isSource?fx:'#68d9ff',o.flight);
   if(isSource?actorOn:targetOn&&cfg.target==='auto')actor(o);
   else{start();c.beginPath();c.rect(0,0,0,0);c.clip();actor(o);end()}
   if(!isSource&&targetOn&&cfg.target==='dummy'){
    o.hit=[o.x,floorY-176+o.recoil*5];start(o.x-hitSpot,0);dummy(t);end()
   }
   if(withFX&&o.recoil>.01)glow(...o.hit,104,fx,o.recoil*.57)
  }
  if(withFX){
   zone(local,a,b,true);
   if(caster===1)beam(local,a,b);
   else if(targetOn&&cfg.target==='auto')sigil(...b.tip,27+sin(local*tau/1.6)*3,local*90,.9);
   for(const q of seq.shots)projectile(local,q,all);
   for(let [at,id,pow,k] of seq.hits){
    let o=all[id],v=local-at;if(v<0||v>.65)continue;
    if(pow>0){impact(...o.hit,v,!!(1-id),pow>120?1:0);if(k==='storm')ring(...o.hit,v,.41,130,fx)}
    else if(v<.6){glow(...o.core,102,'#41ffaf',sin(pi*v/.6)*.67);for(let j=0;j<6;j++)cross(o.x+sin(38*j)*85,o.y-70-275*v+18*cos(j),8,'#acffcf',.28)}
   }
  }
 }else{
  const o=position(t),b=targetPoint(t);
  if(withScenery){ground(o.x,floorY,fx,o.flying);if(targetOn)ground(b.x,floorY,'#72d9fc')}
  if(withFX){
   if(pl.signature)signatureFX(t,o,b,false);
   else if(action==='skill')backgroundFX(t,o,b);
   if(actorOn&&!pl.signature)afterImages(t,o)
  }
  if(targetOn)renderOpponent(t,b);
  if(pl.signature&&id==='ivern'&&actorOn)daisy(o.u);
  hero=actorOn?drawSource(t):getSource(t);enemy=b;
  if(action==='hurt')enemy=hero;
  if(withFX){
   if(pl.signature)signatureFX(t,hero,b,true);
   else if(action==='attack'||action==='skill')trails(t,hero,b);
   for(let [i,at] of pl.hits.entries()){
    if(t<at||t>at+.61)continue;
    let spot=action==='hurt'?getSource(at).hit:targetPoint(at).hit;
    sparkHit(...spot,t-at,cfg.skill.key==='R'&&i===pl.hits.length-1)
   }
   if(action==='idle'&&duck)air(t,{...hero,id:0,eye:hero.eye});
   if(action==='walk'&&withScenery){
    for(let i=0;i<2;i++){let n=(o.cycle+i*.5)%1;if(n<.38)sparks(o.x-n*100,floorY-7,n/.38,8,78,61,.24)}
   }
  }
 }
 if(detail){
  for(let [A,B,C] of hero.joints||[]){
   line([...A,...B,...C],'#18223a',6);line([...A,...B,...C],'#60ffce',3);
   for(let p of [A,B,C])oval(...p,5,5,'#effffa','#2e8168',2)
  }
  for(let p of [hero.core,hero.tip,hero.eye])if(p){oval(...p,9,9,null,'#fff',3);dot(...p,4,'#42ffd2')}
 }
 end();end();
 const viewScale=worldScale;
 worldScale=1;
 if(withScenery&&cfg.scene==='snow')snow(t,true);
 if(hud){
  const sx=x=>640+(x-640)*viewScale*(reverse?-1:1),sy=y=>floorY+(y-floorY)*viewScale;
  if(withFX){
   for(let [i,at] of pl.hits.entries())if(targetOn||action==='hurt')showValue(sx(enemy.hit[0]),sy(enemy.hit[1]),t-at,pl.damage[i]);
   for(let [i,at] of pl.heal.entries())showValue(sx(hero.core[0]),sy(hero.core[1]),t-at,healValue(i),true)
  }
  topDisplay(t,special&&cfg.target==='auto')
 }
 return {hero,enemy,time:t,scale:viewScale,trace:trace.slice()}
}
function portrait(view='full'){
 clean=poseOnly=false;reverse=false;
 const w=canvas.width,h=canvas.height;
 pixel=w/W;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);pen();
 let bust=view==='bust',isArt=view==='card',side=bust?(brave?215:285):isArt?504:572;
 let y=bust?(brave?265:287):isArt?370:372;
 let center=640;
 if(!bust){
   // Fit the opaque artwork (including hair, swept cloth and accessories) to a safe square.
   const main=c,k=pixel,measure=document.createElement('canvas');measure.width=measure.height=384;
   c=measure.getContext('2d',{willReadFrequently:true});pen();
   pixel=.4;start(192,192,0,pixel);c.translate(-640,-352);
   portraitFigure();end();
   const rgba=c.getImageData(0,0,384,384).data;
   let l=384,r=0,u=384,d=0;
   for(let i=3;i<rgba.length;i+=4)if(rgba[i]>9){
    const ix=(i-3)>>2,xx=ix%384,yy=Math.floor(ix/384);
    l=min(l,xx);r=max(r,xx);u=min(u,yy);d=max(d,yy)
   }
   if(l<=r){center+=((l+r+1)/2-192)/pixel;y=352+((u+d+1)/2-192)/pixel;side=(max(r-l,d-u)+4)/pixel*(isArt?1.048:1.126)}
   c=main;pixel=k
 }
 start(w*.5,h*.5,0,min(w,h)/side);c.translate(-center,-y);
 let q=portraitFigure();end();return q
}
function portraitFigure(){
 let p;
 if(auth){let o=pose(.23,isMage?1:0);Object.assign(o,{x:640,y:floorY-(isMage?25:0),scale:.97,facing:1,walk:0,head:0,down:0,blink:0,tilt:1,near:isMage?[684,420,99]:[250,410,26],far:isMage?[925,332,-13]:[402,401,13],power:0,channel:0,spread:0}); actor(o);if(isMage)sigil(784,273,30,30,1);p=o}
 else p=drawSource(.23,true);
 return p
}
return {render,portrait,plan:pl,move:position,puppet};


}
