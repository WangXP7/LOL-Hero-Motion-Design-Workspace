/* Screen-space heel strike, toe-off and a projected two-bone leg.
   The stationary pelvis and boot coordinates come from the supplied vector. */
function greaves(part, phase=0, stride=0, offsetX=0, offsetY=0, spread=0, toe=0) {
  const ink = '#180b23';
  const p = Math.PI, n = v => Math.round(v * 1000) / 1000;
  const clamp = x => Math.max(0, Math.min(1,x));
  const smooth = v => { const u=clamp(v); return u*u*(3-2*u) };
  const layer = s => '<g stroke="'+ink+'" stroke-linecap="round" stroke-linejoin="round">'+s+'</g>';
  const origin = '<path d="M522 861L726 847L801 936L796 1001L692 1003L674 936L655 939Q628 969 589 1022L486 996Z" fill="#23163b" stroke-width="12"/>';
  const rear=part('cl-far-leg'), front=part('cl-near-leg');
  if (!stride && !offsetX && !offsetY && !spread && !toe) return layer(origin+rear+front);
  const str = clamp(stride), jump = clamp(toe);
  const by = (x,y,body) => '<g transform="translate('+n(x)+' '+n(y)+')">'+body+'</g>';
  const rot = (a,x,y,body) => '<g transform="rotate('+n(a*180/p)+' '+x+' '+y+')">'+body+'</g>';
  // Map the old segment onto a new pair of joints without stretching across its width.
  function bone(x,y,u,v,X,Y,U,V,body) {
    const r=Math.atan2(v-y,u-x), t=Math.atan2(V-Y,U-X);
    const k=Math.hypot(U-X,V-Y)/Math.hypot(u-x,v-y);
    const a=Math.cos(r), b=Math.sin(r), c=Math.cos(t), d=Math.sin(t);
    const xx=c*a*k+d*b, xy=c*b*k-d*a, yx=d*a*k-c*b, yy=d*b*k+c*a;
    return '<g transform="matrix('+[xx,yx,xy,yy,X-xx*x-xy*y,Y-yx*x-yy*y].map(v=>Math.round(v*1e5)/1e5).join(' ')+')">'+body+'</g>';
  }
  function leg(near, source) {
    const paths=source.match(/<path\b[^>]*\/>/g);
    const [hx,hy,kx,ky,ax,ay] = near ? [573,856,558,986,517,1099] : [707,850,759,990,752,1093];
    const u = ((phase/p+(near?1:0))%2+2)%2;
    const swing = u >= 1, t = swing ? u-1 : u;
    // Contact is linear while the ground passes beneath the feet. The returning
    // cubic matches that velocity at both ends, including the short follow-through.
    const track = swing ? t*(t*(6-4*t)-1) : 1-t;
    const stepX = 336*(track-.5) + (near ? 106 : -105);
    const lift = swing ? 95*Math.sin(t*p)**2*(1+.19*Math.sin(t*2*p)) : 0;
    const roll = (swing
      ? 17+8*smooth(t/.2)-38*smooth((t-.2)/.6)+2*smooth((t-.8)/.2)
      : -11*(1-smooth(t/.18))+17*smooth((t-.73)/.27)) * str * p/180;
    const tip=roll>=0, rx=tip?(near?79:109):(near?-69:-54), ry=near?66:57;
    // Pivot about the sole rather than about the ankle while the foot rolls.
    const X=ax+str*stepX+(near?-spread:spread)+rx*(1-Math.cos(roll))+ry*Math.sin(roll);
    const Y=ay-str*lift+ry*(1-Math.cos(roll))-rx*Math.sin(roll);
    const H=hx+offsetX, J=hy+offsetY, dx=X-H, dy=Y-J;
    const d=Math.max(.001, Math.hypot(dx,dy)), d0=Math.hypot(ax-hx,ay-hy);
    const base=((kx-hx)*(ax-hx)+(ky-hy)*(ay-hy))/(d0*d0);
    const bend0=((kx-hx)*(ay-hy)-(ky-hy)*(ax-hx))/d0;
    // Preserve the drawing's initial knee offset. When the hip drops or the
    // heel lifts, convert the available compression into a forward knee bend.
    const slack=Math.max(0,d0*d0-d*d);
    const bend=bend0+Math.min(84,Math.sqrt(22*22+.24*slack)-22);
    const K=H+dx*base+dy/d*bend;
    // At full compression, move the knee up instead of rotating the metal
    // plate through the ground. Its lower edge remains under the ankle trim.
    const L=Math.min(J+dy*base-dx/d*bend,Y-Math.max(34,Math.abs(K-X)*.57));
    const upper=near
      ? '<path d="M522 861L593 831L641 865L655 939Q628 969 589 1022L486 996Z" fill="#23163b" stroke-width="12"/><path d="M540 878L593 934L543 979L508 974Z" fill="#35254e" stroke="none"/>'
      : '<path d="M671 862L726 847L801 936L796 1001L692 1003L674 936Z" fill="#23163b" stroke-width="12"/><path d="M708 904L763 889L782 956L707 975Z" fill="#35254e" stroke="none"/>';
    // Split the continuous silhouette underneath the gold ankle cuff. All the
    // painted facets and outlines above and below it reuse the original paths.
    const shin=near
      ? paths[0].replace(/L581 1092.*?L447 1096/,'L564 1088L504 1097L459 1084')+paths.slice(1,6).join('')
      : paths[0].replace(/L812 1079.*?L716 1081/,'L797 1073L725 1100L716 1081')+paths.slice(1,5).join('');
    const boot=near
      ? paths[0].replace(/M479 933.*?L581 1092/,'M459 1091L504 1067L545 1059L581 1092').replace(/L447 1096Q.*?Z/,'L447 1096Z')+paths.slice(6).join('')
      : paths[0].replace(/M690 996.*?L812 1079/,'M711 1090L795 1062L812 1079').replace(/L716 1081L.*?Z/,'L716 1081Z')+paths.slice(5).join('');
    return '<g data-limb="'+(near?'near':'far')+'">'+
      bone(hx,hy,kx,ky,H,J,K,L,upper)+
      bone(kx,ky,ax,ay,K,L,X,Y,shin)+
      by(X-ax,Y-ay,rot(roll+jump*(near ? .57 : .46),ax,ay,boot))+'</g>';
  }
  const hip=by(offsetX,offsetY,'<path d="M522 861L726 847L753 908L674 936L655 939L524 923Z" fill="#23163b" stroke-width="12"/>');
  return layer(hip+leg(false,rear)+leg(true,front));
}
