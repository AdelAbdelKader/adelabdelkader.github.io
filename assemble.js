(function(){
  var grid=document.getElementById('ws-grid');
  if(!grid) return;
  var tiles=[].slice.call(grid.querySelectorAll('.piece'));
  var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function done(){grid.classList.remove('asm');grid.classList.remove('go');tiles.forEach(function(t){t.style.pointerEvents='';t.style.removeProperty('--dx');});}
  if(reduced||!('IntersectionObserver' in window)){done();return;}
  var seed=7;function rnd(){seed=(seed*9301+49297)%233280;return seed/233280;}
  var started=false;
  function start(){
    if(started) return;started=true;
    var g=grid.getBoundingClientRect();
    var cx=g.left+g.width/2, cy=g.top+g.height/2;
    var vw=window.innerWidth;
    var spreadX=Math.min(g.width*0.75,vw*0.9), spreadY=Math.min(g.height*0.5,520);
    var maxEnd=0;
    tiles.forEach(function(t,i){
      var r=t.getBoundingClientRect();
      var tx=r.left+r.width/2, ty=r.top+r.height/2;
      var dx=(cx-tx)+(rnd()-.5)*spreadX, dy=(cy-ty)+(rnd()-.5)*spreadY;
      var rot=(rnd()-.5)*70;
      var delay=(i/(tiles.length-1))*1.4*(0.6+rnd()*0.4);
      t.style.setProperty('--dx',dx.toFixed(0)+'px');
      t.style.setProperty('--dy',dy.toFixed(0)+'px');
      t.style.setProperty('--r',rot.toFixed(1)+'deg');
      t.style.setProperty('--d',delay.toFixed(2)+'s');
      t.style.setProperty('--dur','3.6s');
      maxEnd=Math.max(maxEnd,delay+3.6);
    });
    grid.classList.add('go');
    setTimeout(done,Math.ceil(maxEnd*1000)+150);
  }
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){if(e.isIntersecting){io.disconnect();start();}});
  },{threshold:0.12});
  io.observe(grid);
  setTimeout(function(){if(!started){start();}},12000);
})();
