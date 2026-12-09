(function(){
  var b=document.body, saved=null;
  try{saved=localStorage.getItem('lang')}catch(e){}
  var en = saved ? saved==='en' : !/^ko/i.test(navigator.language||'');
  function set(e){
    b.classList.toggle('en',e);
    document.documentElement.lang=e?'en':'ko';
    document.getElementById('ben').classList.toggle('on',e);
    document.getElementById('bko').classList.toggle('on',!e);
    try{localStorage.setItem('lang',e?'en':'ko')}catch(x){}
  }
  document.getElementById('bko').onclick=function(){set(false)};
  document.getElementById('ben').onclick=function(){set(true)};
  set(en);
})();
