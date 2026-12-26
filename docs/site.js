(function(){
  var d=document, b=d.body, root=d.documentElement;
  function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function put(k,v){try{localStorage.setItem(k,v)}catch(e){}}

  // Language
  // Remember only an explicit choice (lang2). Otherwise Korean for Korean browsers, English for everyone else
  var saved=get('lang2');
  var langs=(navigator.languages&&navigator.languages.length)?navigator.languages:[navigator.language||''];
  var isKo=/^ko/i.test(langs[0]||'');
  function setLang(en,keep){
    b.classList.toggle('en',en);
    root.lang=en?'en':'ko';
    d.getElementById('ben').classList.toggle('on',en);
    d.getElementById('bko').classList.toggle('on',!en);
    if(keep)put('lang2',en?'en':'ko');
  }
  d.getElementById('bko').onclick=function(){setLang(false,true)};
  d.getElementById('ben').onclick=function(){setLang(true,true)};
  setLang(saved ? saved==='en' : !isKo);

  // Display mode: follow the device setting on auto, otherwise the chosen value. Images switch too
  var sources=d.querySelectorAll('source[media]');
  sources.forEach(function(s){s.dataset.auto=s.media});
  function setTheme(t){
    if(t==='light'||t==='dark') root.dataset.theme=t; else {t='auto'; delete root.dataset.theme}
    sources.forEach(function(s){s.media=t==='auto'?s.dataset.auto:(t==='light'?'all':'not all')});
    d.querySelectorAll('.theme button').forEach(function(x){
      var on=x.dataset.t===t; x.classList.toggle('on',on); x.setAttribute('aria-pressed',on)});
    put('theme',t);
  }
  d.querySelectorAll('.theme button').forEach(function(x){x.onclick=function(){setTheme(x.dataset.t)}});
  setTheme(get('theme'));

  // Home: clicking a marker shows that screen
  var views=d.querySelectorAll('.views button'), panes=d.querySelectorAll('.show figure');
  views.forEach(function(x){x.onclick=function(){
    views.forEach(function(y){y.setAttribute('aria-pressed',y===x)});
    panes.forEach(function(p){p.hidden=p.dataset.v!==x.dataset.v});
  }});

  // Side contents: smooth-scroll on click and mark the current section
  var links=Array.prototype.slice.call(d.querySelectorAll('.side a'));
  if(!links.length) return;
  var targets=links.map(function(a){return d.getElementById(a.hash.slice(1))});
  var still=matchMedia('(prefers-reduced-motion: reduce)'), frame=0, moving=false;
  function mark(i){links.forEach(function(a,n){
    a.classList.toggle('on',n===i);
    if(n===i) a.setAttribute('aria-current','true'); else a.removeAttribute('aria-current')});
    var nav=links[i].parentNode;
    if(nav.scrollWidth>nav.clientWidth) nav.scrollLeft=links[i].offsetLeft-nav.clientWidth/2+links[i].offsetWidth/2;
  }
  function spy(){
    if(moving) return;
    var i=0;
    targets.forEach(function(t,n){if(t.getBoundingClientRect().top<=140) i=n});
    if(innerHeight+scrollY>=root.scrollHeight-4) i=targets.length-1;
    mark(i);
  }
  function stop(){cancelAnimationFrame(frame); moving=false}
  function go(t){
    stop();
    var from=scrollY, gap=parseFloat(getComputedStyle(t).scrollMarginTop)||0;
    var to=Math.min(t.getBoundingClientRect().top+from-gap, root.scrollHeight-innerHeight);
    if(still.matches){scrollTo(0,to); return}
    var ms=Math.min(1100,450+Math.abs(to-from)*.18), t0=null;
    moving=true;
    frame=requestAnimationFrame(function step(now){
      if(t0===null) t0=now;
      var p=Math.min(1,(now-t0)/ms), e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
      scrollTo(0,from+(to-from)*e);
      if(p<1) frame=requestAnimationFrame(step); else moving=false;
    });
  }
  links.forEach(function(a,i){a.onclick=function(ev){
    if(ev.metaKey||ev.ctrlKey||ev.shiftKey) return;
    ev.preventDefault(); mark(i); go(targets[i]); history.replaceState(null,'',a.hash);
  }});
  ['wheel','touchstart','keydown'].forEach(function(n){addEventListener(n,stop,{passive:true})});
  addEventListener('scroll',spy,{passive:true});
  spy();
})();
