/* iPhone Duo unfolds by itself once, and then by the slider. */
{
const $=(s,r=document)=>r.querySelector(s);
// each language has its own screens; the addresses are counted from this file
const here=document.currentScript.src,picture=(which,usual)=>new URL($('#fold').dataset[which]||usual,here).href;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=v=>Math.min(1,Math.max(0,v)),calm=t=>t*t*(3-2*t);
const seenOnce=(el,then,threshold=.5)=>{const eye=new IntersectionObserver(e=>{if(e[e.length-1].isIntersecting){eye.disconnect();then()}},{threshold});eye.observe(el)};
/* ---------- iPhone Duo: two solid halves, hinged. Sizes are hundredths of the figure's width (cqw). ---------- */
{
  const W=46.5,H=65.5,T=3,GAP=.16,stage=$('#fold .duo'),slider=$('#hinge');
  const rim=z=>{
    const points=[],corner=(x,y,r,from,n)=>{for(let i=0;i<=n;i++){const t=(from+90*i/n)*Math.PI/180;points.push([x+r*Math.cos(t),y+r*Math.sin(t)])}};
    corner(.5,.5,.5,180,1);corner(W-5,5,5,270,5);corner(W-5,H-5,5,0,5);corner(.5,H-.5,.5,90,1);
    return points.map(([x,y],i)=>{
      const [x2,y2]=points[(i+1)%points.length],long=Math.hypot(x2-x,y2-y),turn=Math.atan2(y2-y,x2-x);
      if(long<.01)return '';
      const light=.92+.2*Math.cos(turn-.5),tone=v=>`rgb(${[v,v,v+9].map(c=>Math.min(255,Math.round(c*light))).join()})`;
      return `<i class="rim" style="width:${(long+.07).toFixed(2)}cqw;background:linear-gradient(${tone(77)},${tone(169)} 14%,${tone(223)} 34%,${tone(154)} 62%,${tone(109)} 86%,${tone(67)});transform:translate3d(${x.toFixed(2)}cqw,${y.toFixed(2)}cqw,${z}cqw) rotateZ(${turn.toFixed(4)}rad) rotateX(90deg)"></i>`;
    }).join('');
  };
  const STEPS=[1,.72,.52,.36,.24];
  const leaf=`<div class="leaf">${STEPS.map((_,i)=>`<canvas data-step="${i}"></canvas>`).reverse().join('')}<canvas class="mist"></canvas><canvas class="mist far"></canvas><b></b><u></u><em></em></div>`;
  stage.innerHTML=`<div class="duo-shadow"></div><div class="duo-view"><div class="duo-body"><div class="half right">${rim(-T)}<div class="face">${leaf}</div></div><div class="half left">${rim(GAP)}<div class="face out">${leaf}</div><div class="face in">${leaf}</div></div><div class="hinge"></div><canvas class="seam" width="1" height="600"></canvas></div></div>`;
  const body=$('.duo-body',stage),left=$('.left',stage),right=$('.right',stage),shadow=$('.duo-shadow',stage),hinge=$('.hinge',stage),seam=$('.seam',stage);
  /* The screens are drawn once, at the size they are seen at, and in a few narrower copies. A leaf turned away is seen
     narrower than it is, and small text squeezed like that shimmers: it shows the copy that fits how it stands. */
  const load=src=>{const i=new Image();i.src=src;return i.decode().then(()=>i)};
  const shrink=(from,sx,sy,sw,sh,w,h)=>{
    let c=null,cw=sw,ch=sh;
    do{
      const nw=Math.max(w,Math.ceil(cw/2)),nh=Math.max(h,Math.ceil(ch/2)),next=document.createElement('canvas');next.width=nw;next.height=nh;
      const x=next.getContext('2d');x.imageSmoothingQuality='high';
      if(c)x.drawImage(c,0,0,nw,nh);else x.drawImage(from,sx,sy,sw,sh,0,0,nw,nh);
      c=next;cw=nw;ch=nh;
    }while(cw>w||ch>h);
    return c;
  };
  const paint=([open,outer])=>{
    for(const [where,image,part] of [['.out',outer,null],['.in',open,0],['.right',open,.5]]){
      const box=$(`${where} .leaf`,stage),k=Math.min(3,devicePixelRatio||1),w=Math.round(box.offsetWidth*k),h=Math.round(box.offsetHeight*k),W0=image.naturalWidth,H0=image.naturalHeight;
      if(!w)continue;
      const wide=part===null?Math.min(W0,H0*w/h):W0/2,small=shrink(image,part===null?(W0-wide)/2:W0*part,0,wide,part===null?Math.min(H0,W0*h/w):H0,w,h);
      if(where==='.in')for(const [mist,grain] of [[$('.mist',box),34],[$('.mist.far',box),11]]){
        let soft=shrink(small,0,0,w,h,grain,Math.round(grain*h/w));
        while(soft.width<w){const next=document.createElement('canvas');next.width=Math.min(w,soft.width*2);next.height=Math.round(next.width*h/w);const x=next.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(soft,0,0,next.width,next.height);soft=next}
        mist.width=w;mist.height=h;
        const x=mist.getContext('2d'),night=x.createLinearGradient(0,0,w,0);x.drawImage(soft,0,0,w,h);
        night.addColorStop(0,'rgba(8,7,14,.92)');night.addColorStop(.55,'rgba(8,7,14,.5)');night.addColorStop(1,'rgba(8,7,14,.12)');x.fillStyle=night;x.fillRect(0,0,w,h);
      }
      STEPS.forEach((step,n)=>{
        const to=$(`[data-step="${n}"]`,box),across=Math.round(w*step),down=Math.round(h*Math.max(.86,step));
        const copy=n?shrink(small,0,0,w,h,across,down):small;
        to.width=across;to.height=down;to.getContext('2d').drawImage(copy,0,0);
      });
    }
    seam.getContext('2d').drawImage(open,open.naturalWidth/2-1,0,2,open.naturalHeight,0,0,1,600);
    stage.classList.add('ready');
  };
  const ready=Promise.all([load(picture('open','duo-open.jpg?v=2')),load(picture('outer','duo-outer.jpg?v=2'))]).then(pictures=>{
    paint(pictures);
    let was=stage.offsetWidth,wait=0;
    new ResizeObserver(()=>{if(stage.offsetWidth!==was){clearTimeout(wait);wait=setTimeout(()=>{was=stage.offsetWidth;paint(pictures)},200)}}).observe(stage);
  });
  const copies=['.out','.in','.right'].map(s=>STEPS.map((_,n)=>$(`${s} [data-step="${n}"]`,stage)));
  const dark=s=>$(`${s} .leaf b`,stage),shade=s=>$(`${s} .leaf u`,stage);
  const between=(v,from,to)=>calm(clamp((v-from)/(to-from)));
  const pose=p=>{
    const angle=180*p,s=between(p,0,.86),yaw=26*(1-s)+(180-angle)/2*s,swing=(yaw+angle)*Math.PI/180;
    const near=Math.max(0,Math.sin(swing))*W,half=(1+Math.cos(angle*Math.PI/180))/2;
    const asleep=1-between(angle,12,52),flat=between(angle,146,179),crease=1-between(angle,138,180);
    return [
      [body,'transform',`translate3d(${(-W*.47*half).toFixed(3)}cqw,0,${(-near*.92-2).toFixed(3)}cqw) rotateX(${(12*(1-.7*between(angle,120,180))).toFixed(2)}deg)`],
      [right,'transform',`rotateY(${(-yaw).toFixed(3)}deg)`],[left,'transform',`rotateY(${(-yaw-angle).toFixed(3)}deg)`],
      [dark('.out'),'opacity',between(angle,4,46)*.96],[dark('.in'),'opacity',asleep*.96],[dark('.right'),'opacity',asleep*.96],
      ...copies.flatMap((leaf,f)=>{const wide=Math.abs(Math.cos(f<2?swing:yaw*Math.PI/180));return leaf.slice(0,-1).map((el,n)=>[el,'opacity',clamp((wide-STEPS[n+1])/(STEPS[n]*.97-STEPS[n+1]))])}),
      [shade('.in'),'opacity',crease],[shade('.right'),'opacity',crease],
      [hinge,'opacity',between(angle,50,80)*crease],[seam,'opacity',flat],[shadow,'transform',`scaleX(${(1-.44*half).toFixed(4)})`]
    ];
  };
  /* the left leaf turns towards us at about 70 degrees; below that nobody sees it, and it falls asleep again */
  const wake=p=>stage.classList.toggle('awake',p>.4);
  const set=p=>{wake(p);for(const [el,what,value] of pose(p))el.style[what]=value};
  let at=0,goal=0,running=false,last=0,film=null;
  const step=now=>{
    const passed=Math.min(34,Math.max(0,now-last));last=now;
    at+=(goal-at)*(1-Math.exp(-passed/85));if(Math.abs(goal-at)<.0004)at=goal;
    set(at);running=at!==goal;if(running)requestAnimationFrame(step);
  };
  const reached=()=>film[0].effect.getComputedTiming().progress??0;
  const stop=()=>{if(film){at=reached();set(at);const old=film;film=null;for(const x of old)x.cancel()}};
  slider.addEventListener('input',()=>{stop();goal=slider.value/100;if(still){at=goal;set(at)}else if(!running){running=true;last=performance.now();requestAnimationFrame(step)}});
  /* by itself, once: the poses are worked out beforehand and the browser plays them */
  const play=()=>{
    const poses=[...Array(121)].map((_,i)=>pose(i/120));
    film=poses[0].map(([el,what],n)=>el.animate(poses.map(p=>({[what]:p[n][2]})),{delay:700,duration:3800,easing:'cubic-bezier(.4,0,.35,1)',fill:'both'}));
    film[0].onfinish=()=>{slider.value=100;stop()};
    const follow=()=>{if(film){wake(reached());slider.value=reached()*100;requestAnimationFrame(follow)}};follow();
  };
  if(still)set(1);
  else{set(0);slider.value=0;seenOnce(stage,()=>ready.then(()=>{if(!running&&!at)play()}))}
}

/* the two pictures beside the slider: a press takes the hinge all the way; a hand on the slider, or the other picture, stops it */
{
  const hinge=$('#hinge');let ride=0;
  const move=v=>{hinge.value=v;hinge.dispatchEvent(new Event('input'))};
  hinge.addEventListener('input',e=>{if(e.isTrusted)cancelAnimationFrame(ride)});
  for(const button of document.querySelectorAll('[data-fold]'))button.addEventListener('click',()=>{
    cancelAnimationFrame(ride);
    const from=+hinge.value,to=+button.dataset.fold,long=1700*Math.abs(to-from)/100;
    if(still||!long){move(to);return}
    let began=0;
    const step=now=>{began=began||now;const t=clamp((now-began)/long);move(from+(to-from)*calm(t));if(t<1)ride=requestAnimationFrame(step)};
    ride=requestAnimationFrame(step);
  });
}
}
