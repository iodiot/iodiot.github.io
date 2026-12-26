/* The three things a visitor can touch: Airplane Mode, the words that leave, and the hinge of iPhone Duo. */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=v=>Math.min(1,Math.max(0,v)),calm=t=>t*t*(3-2*t);
const nap=ms=>new Promise(r=>setTimeout(r,still?0:ms));
const line=(d,c='currentColor',w=2)=>`<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const seenOnce=(el,then,threshold=.5)=>{const eye=new IntersectionObserver(e=>{if(e[e.length-1].isIntersecting){eye.disconnect();then()}},{threshold});eye.observe(el)};

/* ---------- the chat ---------- */
{
  const icon={
    bubble:line('<path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8l-4 3v-3H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" fill="#0a84ff"/>','#0a84ff'),
    cloud:line('<path d="M7 18a4 4 0 0 1 0-8 5.500 5.500 0 0 1 10.500 1.200A3.500 3.500 0 0 1 17 18z" fill="#0a84ff"/>','#0a84ff'),
    bill:line('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>','#8a7a5c'),
    pin:line('<circle cx="12" cy="7" r="4" fill="#ff453a"/><path d="M12 11v7M7 19c0 2 10 2 10 0"/>','#ff453a'),
    code:line('<path d="m8 8-4 4 4 4m8-8 4 4-4 4M13 6l-2 12"/>','#ff9500'),
    link:line('<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>','#5e5ce6')
  };
  const spark='<s><svg viewBox="0 0 24 24" fill="#0a84ff"><path d="M12 2c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10z"/></svg></s>';
  const chats=[['bubble','#d3e9ff','Lease costs','Yes, you can have one cat…'],['cloud','#d3e9ff','San Francisco weekend','This weekend in San Fra…'],['bill','#eee9dc','Split bill three ways','Here is the breakdown…'],['pin','#ffdcda','Coffee near Union Square','Here are some coffee sh…'],['code','#ffe9cf','Reverse a string in Python','Here is a Python functi…'],['link','#e2dfff','Japan at a glance','Here’s the information…']];
  const asks=[
    ['Can I have a cat?','Can I have a cat here? What would it cost me?','Yes, you can have one cat or one dog under 30 pounds. It would cost you a one-time pet deposit of $500.'],
    ['What’s due upfront?','What do I pay before I move in?','The security deposit of $5,175 is paid upfront, and the monthly rent is $3,450.'],
    ['Split a bill','Split $120 three ways with a 20% tip','With the tip the total is $144, so each person pays $48.']
  ];
  const chat=$('#chat'),first=$('.first'),air=$('#air'),bars=$$('.bars i');
  chat.innerHTML=`<div class="shell"><div class="glass">
    <div class="list"><p class="find">Search Chats</p>${chats.map(([i,c,t,s],n)=>`<div${n?'':' class="on"'}><s style="background:${c}">${icon[i]}</s><b>${t}</b><em>${s}</em></div>`).join('')}</div>
    <div class="talk"><h4>Lease costs</h4><div class="flow"></div>
      <div class="field"><p>Ask anything…</p><div><i>${line('<path d="M12 5v14M5 12h14"/>','#0a84ff',2.6)}</i><i>${line('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18z"/>','#0a84ff')}</i><i>${line('<path d="M12 19V5m-6 6 6-6 6 6"/>','currentColor',2.6)}</i></div></div>
      <p class="state">On-device model</p></div>
    <div class="side">9:41<div class="sign"><svg class="wifi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M3 10c5-5 13-5 18 0M7 14.500c3-3 7-3 10 0M12 19h.01"/></svg><svg class="plane" viewBox="0 0 24 24" fill="currentColor"><path d="M21.500 15.800v-1.900L13.800 9V3.700a1.800 1.800 0 0 0-3.600 0V9l-7.700 4.900v1.900l7.700-2.400v5.200L8 20.200v1.400l4-1.100 4 1.100v-1.400l-2.200-1.600v-5.200z"/></svg></div></div>
  </div></div>`;
  const flow=$('.flow',chat),field=$('.field',chat),typed=$('p',field);
  const words=t=>t.split(/(?<=\s)/).map(w=>{const s=document.createElement('span');s.textContent=w;return s});
  /* a message comes in from below and the rest glides up to make room; what has left the top is taken away */
  const add=(name,fill)=>{
    const el=document.createElement(name==='me'?'p':'div');el.className=name;fill(el);
    const last=flow.lastElementChild,before=last.offsetTop;
    flow.append(el);
    const up=before-last.offsetTop;
    if(up&&!still)flow.animate([{transform:`translateY(${up}px)`},{transform:'none'}],{duration:420,easing:'cubic-bezier(.25,.8,.3,1)',composite:'add'});
    /* a message that no longer fits under the title fades out whole, so no half lines are left there */
    const title=$('.talk>h4',chat),edge=title.offsetHeight-parseFloat(getComputedStyle(title).paddingBottom)*.5;
    for(const m of flow.children)if(m.offsetTop<edge)m.classList.add('gone');
    while(flow.children.length>9)flow.firstElementChild.remove();
    return el;
  };
  const mine=t=>add('me',p=>p.textContent=t);
  const reply=text=>{const parts=words(text);add('it',d=>{d.innerHTML=spark+'<p></p>';$('p',d).append(...parts)});return parts};
  flow.innerHTML=`<div class="me file"><s>${line('<path d="M14 3H7v18h11V7zM10 12h5M10 16h5"/>','#fff')}</s><span style="opacity:1">Lease Agreement.pdf<small>2 pages</small></span></div><p class="me">What are the main costs in this lease? Keep it brief.</p><div class="it">${spark}<p><span class="on">Monthly rent: $3,450\nSecurity deposit: $5,175, paid upfront\nLate fee after the 5th: $75</span></p></div>`;
  /* the bars of the icon breathe while a reply is being written */
  const breath=[[1.07,.95,.94],[.95,1,1.08]];
  let beat=0,breathing=0;
  const swing=on=>{clearInterval(breathing);const to=v=>bars.forEach((b,i)=>b.style.transform=v?`scaleY(${v[i]})`:'');if(!on||still){to();return}to(breath[0]);breathing=setInterval(()=>to(breath[++beat%2]),1100)};
  /* one question at a time: a new one lets the reply before it finish at once, and then takes its turn */
  let busy=null,hurry=false,waiting=null;
  const pause=async ms=>{if(!hurry)await nap(ms)};
  const say=async([,question,answer])=>{
    typed.className='typed';typed.textContent='';field.classList.add('ready');
    for(const c of question){typed.textContent+=c;await pause(20)}
    await pause(300);
    typed.className='';typed.textContent='Ask anything…';field.classList.remove('ready');mine(question);
    await pause(520);
    const parts=reply(answer);swing(true);await pause(420);
    for(const s of parts){s.classList.add('on');await pause(88)}
    await pause(300);swing(false);
  };
  const ask=q=>{
    waiting=q;
    if(busy){hurry=true;return}
    busy=(async()=>{while(waiting){const now=waiting;waiting=null;hurry=false;await say(now)}busy=null})();
  };
  /* the switch only takes the network away: whatever is being written goes on */
  const fly=on=>{air.setAttribute('aria-checked',on);first.classList.toggle('offline',on)};
  let touched=false,asked=false;
  const show=q=>{asked=true;ask(q)};
  air.addEventListener('click',()=>{touched=true;const on=air.getAttribute('aria-checked')!=='true';fly(on);if(on&&!asked)show(asks[0])});
  for(const a of asks){const b=document.createElement('button');b.textContent=a[0];b.addEventListener('click',()=>{touched=true;show(a)});$('#asks').append(b)}
  /* once, by itself: the switch goes over and the reply is written anyway */
  seenOnce(chat,async()=>{if(still)return;await nap(1900);if(touched)return;fly(true);await nap(900);if(!asked)show(asks[0])},.4);
}

/* ---------- the words that leave ---------- */
{
  /* name, the question with the words that matter, who gets what (or null: it stays here), the reply */
  const trips=[
    ['Weather','What’s the weather this weekend in |San Francisco|?',['Open-Meteo gets a point on the map','37.77, −122.42, rounded to about a kilometre'],'<b>Saturday:</b> rain showers, 50–60°F, 92% chance of rain or snow.<br><b>Sunday:</b> overcast, 46–53°F, 15% chance of rain or snow.'],
    ['Exchange rate','How much is 100 |dollars| in |euros|?',['The rate service gets “USD, EUR”','not the amount, that is worked out here'],'100 dollars is <b>93.55 euros</b>.<br>1 dollar is 0.9355 euros at the European Central Bank’s daily rate. Banks and cards use slightly different ones.'],
    ['A photo','Show me a photo of |Yosemite Valley|.',['Wikipedia gets “Yosemite Valley”','and sends back the article and its picture'],'Here is a picture of Yosemite Valley from the Wikipedia article:','yosemite.jpg'],
    ['Coffee nearby','Find a |coffee shop near Union Square|, I’m meeting Anna at 5.',['Apple Maps gets the search','not who you are meeting, or when'],'<b>B Patisserie,</b> 350 Powell St<br><b>Café Rito,</b> 335 Powell St<br><b>Bartlett Hall,</b> 242 O’Farrell St'],
    ['A PDF','What are the main costs in |this lease|?',null,'<b>Monthly rent:</b> $3,450<br><b>Security deposit:</b> $5,175, paid upfront<br><b>Late fee after the 5th:</b> $75<br><b>Pet deposit:</b> $500, if pets are allowed']
  ];
  const lock='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8.500 11V8a3.500 3.500 0 0 1 7 0v3"/></svg>';
  const box=$('#trips'),pick=$('#pick');
  /* all of them lie in one place, one is seen: the page keeps its height, and nothing is ever empty */
  box.innerHTML=trips.map(([,q,out,answer,picture])=>`<article class="trip${out?'':' stays'}">
    <p class="said">${q.split('|').map((t,i)=>i%2?`<mark>${t}</mark>`:t).join('')}</p>
    <div class="wire"><p>Your device<small>${out?'keeps the question':'reads the PDF itself'}</small></p><hr><p>${out?out[0]:lock+'Nothing goes out'}<small>${out?out[1]:'it works in Airplane Mode too'}</small></p></div>
    <div class="got"><s><svg viewBox="0 0 24 24" fill="#0a84ff"><path d="M12 2c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10z"/></svg></s><p>${answer}</p>${picture?`<img src="${picture}" width="690" height="440" alt="Yosemite Valley">`:''}</div></article>`).join('');
  const all=$$('.trip',box);
  let held=false,seen=false,now=0;
  const show=n=>{now=n;all.forEach((t,i)=>t.classList.toggle('on',i===n));$$('button',pick).forEach((b,i)=>b.setAttribute('aria-pressed',i===n))};
  trips.forEach(([name],n)=>{const b=document.createElement('button');b.textContent=name;b.addEventListener('click',()=>{held=true;show(n)});pick.append(b)});
  show(0);
  /* they take turns until the visitor picks one */
  if(!still){
    new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting},{threshold:.4}).observe(box);
    setInterval(()=>{if(seen&&!held)show((now+1)%trips.length)},7000);
  }
}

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
  const leaf='<div class="leaf"><canvas class="soft"></canvas><canvas class="sharp"></canvas><b></b><u></u><em></em></div>';
  stage.innerHTML=`<div class="duo-shadow"></div><div class="duo-view"><div class="duo-body"><div class="half right">${rim(-T)}<div class="face">${leaf}</div></div><div class="half left">${rim(GAP)}<div class="face out">${leaf}</div><div class="face in">${leaf}</div></div><div class="hinge"></div><div class="seam"></div></div></div>`;
  const body=$('.duo-body',stage),left=$('.left',stage),right=$('.right',stage),shadow=$('.duo-shadow',stage),hinge=$('.hinge',stage),seam=$('.seam',stage);
  /* The screens are drawn once, at the size they are seen at: a sharp picture, and a soft one under it.
     Small sharp text shimmers while it turns, so the phone moves with the soft one and comes into focus as it settles. */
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
      const sharp=$('.sharp',box),soft=$('.soft',box);
      sharp.width=w;sharp.height=h;sharp.getContext('2d').drawImage(small,0,0);
      let blur=shrink(small,0,0,w,h,42,Math.round(42*h/w));
      while(blur.width<w){const next=document.createElement('canvas');next.width=Math.min(w,blur.width*2);next.height=Math.round(next.width*h/w);const x=next.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(blur,0,0,next.width,next.height);blur=next}
      soft.width=w;soft.height=h;soft.getContext('2d').drawImage(blur,0,0,w,h);
    }
    stage.classList.add('ready');
  };
  const ready=Promise.all([load('duo-open.jpg'),load('duo-outer.jpg')]).then(pictures=>{
    paint(pictures);
    let was=stage.offsetWidth,wait=0;
    new ResizeObserver(()=>{if(stage.offsetWidth!==was){clearTimeout(wait);wait=setTimeout(()=>{was=stage.offsetWidth;paint(pictures)},200)}}).observe(stage);
  });
  const sharp=s=>$(`${s} .sharp`,stage);
  const dark=s=>$(`${s} .leaf b`,stage),shade=s=>$(`${s} .leaf u`,stage);
  const between=(v,from,to)=>calm(clamp((v-from)/(to-from)));
  const pose=p=>{
    const angle=180*p,s=between(p,0,.86),yaw=26*(1-s)+(180-angle)/2*s,swing=(yaw+angle)*Math.PI/180;
    const near=Math.max(0,Math.sin(swing))*W,half=(1+Math.cos(angle*Math.PI/180))/2;
    const asleep=1-between(angle,48,130),focus=between(angle,146,179),crease=1-between(angle,138,180);
    return [
      [body,'transform',`translate3d(${(-W*.47*half).toFixed(3)}cqw,0,${(-near*.92-2).toFixed(3)}cqw) rotateX(${(12*(1-.7*between(angle,120,180))).toFixed(2)}deg)`],
      [right,'transform',`rotateY(${(-yaw).toFixed(3)}deg)`],[left,'transform',`rotateY(${(-yaw-angle).toFixed(3)}deg)`],
      [dark('.out'),'opacity',between(angle,4,70)*.96],[dark('.in'),'opacity',asleep*.96],[dark('.right'),'opacity',asleep*.96],
      [sharp('.out'),'opacity',1-between(angle,.5,14)],[sharp('.in'),'opacity',focus],[sharp('.right'),'opacity',focus],
      [shade('.in'),'opacity',crease],[shade('.right'),'opacity',crease],
      [hinge,'opacity',between(angle,50,80)*crease],[seam,'opacity',focus],[shadow,'transform',`scaleX(${(1-.44*half).toFixed(4)})`]
    ];
  };
  const set=p=>{for(const [el,what,value] of pose(p))el.style[what]=value};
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
    const poses=[...Array(61)].map((_,i)=>pose(i/60));
    film=poses[0].map(([el,what],n)=>el.animate(poses.map(p=>({[what]:p[n][2]})),{delay:700,duration:3800,easing:'cubic-bezier(.4,0,.35,1)',fill:'both'}));
    film[0].onfinish=()=>{slider.value=100;stop()};
    const follow=()=>{if(film){slider.value=reached()*100;requestAnimationFrame(follow)}};follow();
  };
  if(still)set(1);
  else{set(0);slider.value=0;seenOnce(stage,()=>ready.then(()=>{if(!running&&!at)play()}))}
}

/* ---------- Familiar Pro ---------- */
$('#pros').innerHTML=[
  ['#7A59FA','About You','Tell it once where you live or how you like your answers, and every chat remembers.','<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>'],
  ['#C94A2C','Templates','Summarize, translate, fix and reply in one tap, plus templates of your own.','<path d="M4 6h16M4 12h10M4 18h13"/>'],
  ['#2464D8','Widgets','Ask from the Home Screen, the Lock Screen and Control Center.','<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="16" height="7" rx="2"/>'],
  ['#C62D50','Apple Watch','Ask by voice from your wrist. The answer comes from Familiar Chat on your iPhone.','<rect x="6" y="6" width="12" height="12" rx="3"/><path d="m9 6 .5-4h5l.5 4M9 18l.5 4h5l.5-4"/>'],
  ['#147A65','App icons','Special icons, each its own world.','<rect x="4" y="4" width="16" height="16" rx="5"/><path d="M9 11v2M12 8v8M15 11v2"/>']
].map(([c,t,d,i])=>`<div style="--c:${c}">${line(i)}<dt>${t}</dt><dd>${d}</dd></div>`).join('');
}
