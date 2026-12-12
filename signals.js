// Decorative neuron pair. The static arbors are painted only on resize or theme
// changes. A transparent overlay carries impulses along those same paths.
(() => {
  const art = document.querySelector('.neural-art');
  const base = document.getElementById('signals').getContext('2d');
  const fx = document.getElementById('impulses').getContext('2d');
  const fire = document.getElementById('fire');
  const motion = document.getElementById('motion');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const {PI, sin, cos, hypot, atan2} = Math;
  const origin = [432,183], target = [727,249];
  let dark, cyan, blue, violet, white, seed, incoming, axon, receiving, outgoing;
  const random = () => (seed=seed*16807%2147483647)/2147483647;
  const mix = (a,b,t) => a+(b-a)*t;
  const position = (a,b,t) => [mix(a[0],b[0],t),mix(a[1],b[1],t)];
  const shift = ([x,y],angle,r) => [x+r*cos(angle),y+r*sin(angle)];

  function dot(ctx,[x,y],r,color,opacity) {
    ctx.globalAlpha=opacity;
    ctx.fillStyle=color;
    ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fill();
  }
  function glow(ctx,[x,y],r,color,opacity) {
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(.32,color+'60');g.addColorStop(1,color+'00');
    ctx.globalAlpha=opacity;
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
  }

  function fibers() {
    // Faint, broad bundles behind the individual cells.
    const g=base.createLinearGradient(0,0,820,0);
    [blue,violet,blue,cyan,violet].forEach((c,i)=>g.addColorStop(i/4,c));
    base.strokeStyle=g;
    for(let i=0;i<56;i++){
      const phase=i/55;
      base.beginPath();
      for(let x=0;x<=820;x+=2) {
        const y=213+63*sin(x*.009+phase*2.6)+33*cos(x*.014-phase*3)+
          42*sin(x*.011+phase*4.5)+28*(phase-.5);
        base.lineTo(x,y);
      }
      base.lineWidth=.9;
      base.globalAlpha=dark?.105:.085;
      base.stroke();
    }
  }

  // Subdivide the control polygon with small sideways variations. Each path
  // carries cumulative distance so impulses travel at a uniform speed.
  function path(points,roughness) {
    function refine(a,b) {
      const dx=b[0]-a[0],dy=b[1]-a[1];
      if(hypot(dx,dy)<7) {line.push(b);return}
      const mid=position(a,b,.42+.16*random());
      const bend=(random()-.5)*roughness;
      mid[0]+=dy*bend;mid[1]-=dx*bend;
      refine(a,mid);refine(mid,b);
    }
    const line=[points[0]];
    for(let i=1;i<points.length;i++) refine(points[i-1],points[i]);
    const smooth=line.map((p,i)=>i && i<line.length-1?position(p,position(line[i-1],line[i+1],.5),.46):p);
    const lengths=[0];
    for(let i=1;i<smooth.length;i++){
      const [x,y]=smooth[i], [u,v]=smooth[i-1];
      lengths.push(lengths[i-1]+hypot(x-u,y-v));
    }
    return {points:smooth,lengths,total:lengths.at(-1)};
  }
  function trace(route,width,end,color,opacity){
    const {points,lengths,total}=route;
    base.strokeStyle=color;base.globalAlpha=opacity;
    for(let i=1;i<points.length;i++){
      base.lineWidth=mix(width,end,(lengths[i-1]/total)**.65);
      base.beginPath();base.moveTo(...points[i-1]);base.lineTo(...points[i]);base.stroke();
    }
  }
  function branch(p,angle,length,width,color,depth){
    const mid=shift(p,angle,length*.48);
    const end=shift(mid,angle+(random()-.5)*.95,length*.52);
    const twig=path([p,mid,end],.38);
    trace(twig,width,.48,color,dark?.55:.5);
    if(depth>0){
      const side=random()>.5?1:-1;
      branch(end,angle+.36*side,length*.62,width*.62,color,depth-1);
      branch(twig.points[Math.floor(twig.points.length*.62)],angle-.68*side,length*.62,width*.55,color,depth-1);
    }else if(random()>.48){
      dot(base,end,1+random(),color,.76);
      glow(base,end,7,color,.34);
    }
  }
  function dendrite(start,points,width,color,tips){
    const route=path([start,...points],.23);
    trace(route,width*2.5,2,color,.095);
    trace(route,width,.72,color,.84);
    trace(route,width*.3,.4,white,dark?.46:.32);
    const n=route.points.length;
    for(let j=0;j<tips;j++){
      const i=Math.min(n-2,Math.floor(n*(.23+(.67*(j+random()*.6)/tips))));
      const [x,y]=route.points[i], [u,v]=route.points[i+1];
      const angle=atan2(v-y,u-x)+(j%2?-1:1)*(.49+random()*.8);
      branch([x,y],angle,(22+random()*39)*Math.min(1,width/4),width*.32,color,j%3===0?1:0);
    }
    for(let i=3;i<n;i+=3){
      const p=route.points[i];
      if(random()>.4) dot(base,p,.5+random()*1.05,white,.55);
    }
    return route;
  }

  function soma(center,r,limbs,color) {
    const [x,y]=center;
    glow(base,center,r*4.9,color,dark?.52:.26);
    // Curved transitions merge the soma into the bases of its neurites.
    const angles=limbs.map(({points})=>{
      const [u,v]=points[Math.min(4,points.length-1)];
      return atan2(v-y,u-x);
    }).sort((a,b)=>a-b);
    base.beginPath();
    for(let i=0;i<angles.length;i++){
      const a=angles[i], b=angles[(i+1)%angles.length];
      const p=shift(center,a,r*1.55);
      if(!i)base.moveTo(...p);
      base.bezierCurveTo(...shift(center,a+.24,r*.82),...shift(center,b-.24,r*.82),...shift(center,b,r*1.55));
    }
    base.closePath();
    const g=base.createRadialGradient(x-3,y-3,0,x,y,r*1.58);
    g.addColorStop(0,white);g.addColorStop(.41,color);g.addColorStop(.77,blue);g.addColorStop(1,color);
    base.fillStyle=g;base.globalAlpha=.96;base.fill();
    base.strokeStyle=color;base.lineWidth=1.3;base.stroke();
    dot(base,[x-1,y],r*.42,dark?'#143f83':'#134f95',.67);
    dot(base,[x-2,y-2],r*.27,color,.67);
    dot(base,[x-3,y-3],r*.14,white,.92);
    for(let i=0;i<18;i++)dot(base,shift(center,random()*PI*2,r*(.43+.32*random())),.36+random()*.8,white,.58);
  }

  function paint() {
    const ratio=Math.min(2.5,Math.max(devicePixelRatio,1.6));
    const w=art.clientWidth,h=art.clientHeight;
    if(!w || !h)return;
    for(const ctx of [base,fx]){
      ctx.canvas.width=Math.round(w*ratio);ctx.canvas.height=Math.round(h*ratio);
      ctx.setTransform(ctx.canvas.width/820,0,0,ctx.canvas.height/390,0,0);
      ctx.lineCap='round';ctx.lineJoin='round';
    }
    seed=2183;
    dark=document.documentElement.dataset.theme==='dark';
    cyan=dark?'#55eafa':'#058aaf';blue=dark?'#428afa':'#2a64ca';
    violet=dark?'#a08dff':'#6b54cc';white=dark?'#eaffff':'#064a9f';
    fibers();
    const primary=[
      [[384,155],[335,153],[290,121],[223,116],[159,73],[64,81]],
      [[423,134],[388,91],[380,49],[320,-12]],
      [[461,135],[511,113],[551,64],[625,49],[685,5]],
      [[494,198],[540,180],[594,188],[671,148],[701,84],[780,73]],
      [[428,237],[463,289],[451,329],[479,398]],
      [[375,217],[341,273],[284,276],[248,318],[177,322],[104,384]],
      [[369,187],[335,203],[272,193],[217,218],[145,182],[35,228]]
    ];
    incoming=primary.map((pts,i)=>dendrite(origin,pts,i===0?6:4.9,i%3===1?blue:cyan,5));
    axon=path([origin,[478,224],[540,229],[586,264],[629,256],[657,246]],.13);
    trace(axon,9,4,cyan,.16);trace(axon,3.7,1.7,cyan,.88);trace(axon,1.4,.7,white,.81);
    const junction=axon.points.at(-1);
    for (const side of [-1,1]) branch(axon.points.at(-6),side*.8,35,1.8,cyan,1);
    dot(base,junction,3.7,cyan,.95);
    glow(base,junction,16,cyan,.65);
    receiving=dendrite(target,[[695,237],[665,244]],3.4,violet,1);
    outgoing=[
      [[710,206],[748,158],[756,111],[824,60]],
      [[770,217],[802,219],[842,190]],
      [[781,278],[825,276]],
      [[704,295],[660,327],[637,389]],
      [[677,273],[652,297],[595,298],[545,353]]
    ].map((pts,i)=>dendrite(target,pts,3.5,i%2?blue:violet,3));
    soma(target,14,[receiving,...outgoing],violet);
    soma(origin,21,[...incoming,axon],cyan);
    still();
  }

  // Animate only the bright section of each path, with a fading tail.
  function pulse(route,progress,reverse,color,power=1) {
    if(progress<0 || progress>1) return;
    const {points,lengths,total}=route;
    const head=(reverse?1-progress:progress)*total;
    const trail=Math.min(74,total*.4);
    const strength=power*Math.min(1,progress*8,(1-progress)*12);
    let center=points[0];
    for(let i=1;i<points.length;i++){
      const distance=(head-lengths[i])*(reverse?-1:1);
      if(distance>trail || distance< -10)continue;
      if(head>=lengths[i-1] && head<=lengths[i]){
        center=position(points[i-1],points[i],(head-lengths[i-1])/(lengths[i]-lengths[i-1]));
      }
      if(distance<0)continue;
      const k=(1-distance/trail)*strength;
      fx.beginPath();fx.moveTo(...points[i-1]);fx.lineTo(...points[i]);
      fx.lineWidth=9;fx.strokeStyle=color;fx.globalAlpha=k*.33;fx.stroke();
      fx.lineWidth=1.5+1.7*k;fx.strokeStyle=dark?'#efffff':color;fx.globalAlpha=k;fx.stroke();
    }
    glow(fx,center,25,color,strength*.92);
    glow(fx,center,11,white,strength);
    dot(fx,center,3.1,dark?'#ffffff':'#0e51af',strength);
  }
  function fireCell(center,time,color,size){
    if(time<0 || time>800)return;
    const k=sin(PI*(time/800)**.55);
    glow(fx,center,size,color,k*.71);
    glow(fx,center,size*.48,white,k*.9);
    dot(fx,center,size*.06,white,k);
  }
  const period=4750;
  function render(t){
    if(!incoming)return;
    fx.clearRect(0,0,820,390);
    pulse(incoming[0],t/1600,true,cyan);
    pulse(incoming[5],(t-205)/1400,true,blue);
    pulse(incoming[2],(t-420)/1180,true,cyan,.88);
    pulse(incoming[1],(t-850)/750,true,blue,.74);
    fireCell(origin,t-1420,cyan,80);
    pulse(axon,(t-1660)/1020,false,cyan);
    fireCell(axon.points.at(-1),t-2490,cyan,35);
    pulse(receiving,(t-2730)/310,true,violet);
    fireCell(target,t-2880,violet,64);
    pulse(outgoing[1],(t-3140)/740,false,violet);
    pulse(outgoing[3],(t-3170)/970,false,violet,.92);
  }

  let auto=!reduce.matches, visible=false, once=false, frame=0, elapsed=770, last=0;
  try { if(localStorage.getItem('neural-motion')==='paused')auto=false } catch {}
  function still(){ render(elapsed); }
  function tick(now) {
    frame=0;
    if(!visible || document.hidden || (!auto && !once))return;
    if(last && now-last<30){frame=requestAnimationFrame(tick);return}
    if(last)elapsed+=Math.min(100,now-last);
    last=now;
    if(elapsed>=period){
      elapsed=0;
      once=false;
    }
    render(elapsed);
    if(auto || once)frame=requestAnimationFrame(tick); else sync();
  }
  function sync(){
    cancelAnimationFrame(frame);last=0;
    document.documentElement.dataset.ambient=auto && !document.hidden?'on':'off';
    const running=auto || once;
    const label=running?'Pause animation':'Play animation';
    motion.setAttribute('aria-label',label);motion.title=label;
    motion.querySelector('path').setAttribute('d',running?'M8 5v14M16 5v14':'M6 4L19 12 6 20Z');
    motion.hidden=false;
    if(visible && !document.hidden && running)frame=requestAnimationFrame(tick);
  }
  motion.onclick=()=>{
    auto=!(auto || once);once=false;
    try {localStorage.setItem('neural-motion',auto?'playing':'paused')} catch {}
    sync();
  };
  fire.onclick=()=>{
    elapsed=360;once=!auto;render(elapsed);sync();
  };
  reduce.addEventListener('change',()=>{if(reduce.matches){auto=false;once=false;sync()}});
  new ResizeObserver(paint).observe(art);
  new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(art);
  document.addEventListener('visibilitychange',sync);
  paint();sync();
})();
