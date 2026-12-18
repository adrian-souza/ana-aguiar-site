const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));
const bar=document.getElementById('bar');
addEventListener('scroll',()=>{const h=document.documentElement,p=h.scrollTop/(h.scrollHeight-h.clientHeight);bar.style.width=(p*100)+'%';upd()},{passive:true});function upd(){const vh=innerHeight;document.querySelectorAll('.dr:not(.auto)').forEach(s=>{const r=s.getBoundingClientRect();const p=Math.min(1,Math.max(0,(vh*.9-r.top)/(vh*.5)));s.querySelectorAll('path').forEach(x=>x.style.strokeDashoffset=1-p)})}upd();

/* Pop-up dos vídeos do YouTube.
   Para trocar um vídeo: no HTML, coloque o ID do YouTube em data-yt="..."
   (o ID é o código do link: youtube.com/watch?v=ESTE_CODIGO ou youtube.com/shorts/ESTE_CODIGO).
   data-formato="vertical" para Reels/Shorts, "horizontal" para vídeo deitado. */
(function(){
  const modal=document.getElementById('vmodal'),box=document.getElementById('vbox'),fechar=document.getElementById('vclose');
  let origem=null;
  document.querySelectorAll('.yt').forEach(b=>{
    const id=b.dataset.yt;
    if(id&&!id.startsWith('COLE_')) b.style.backgroundImage='url(https://i.ytimg.com/vi/'+id+'/hqdefault.jpg)';
    b.addEventListener('click',()=>{
      if(!id||id.startsWith('COLE_')){alert('Vídeo ainda não configurado: coloque o ID do YouTube em data-yt.');return}
      origem=b;
      box.className='vbox'+(b.dataset.formato==='vertical'?' vertical':'');
      box.innerHTML='<iframe src="https://www.youtube.com/embed/'+id+'?autoplay=1&rel=0&playsinline=1&modestbranding=1" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="Vídeo do portfólio"></iframe>';
      modal.classList.add('open');document.body.style.overflow='hidden';fechar.focus();
    });
  });
  function close(){modal.classList.remove('open');box.innerHTML='';document.body.style.overflow='';if(origem)origem.focus()}
  fechar.addEventListener('click',close);
  modal.addEventListener('click',e=>{if(e.target===modal)close()});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&modal.classList.contains('open'))close()});
})();

/* Animação das fotos (deslize + fade-in).
   Cada foto aparece quando entra na tela, inclusive ao arrastar o portfólio para o lado.
   As que aparecem juntas entram em sequência, com 0,12 s de diferença. */
(function(){
  const fotos=document.querySelectorAll('.rail>.m, .foto-entra');
  if(!('IntersectionObserver' in window)){fotos.forEach(f=>f.classList.add('entrou'));return}
  const obs=new IntersectionObserver(entradas=>{
    let ordem=0;
    entradas.forEach(e=>{
      if(!e.isIntersecting)return;
      e.target.style.setProperty('--atraso',(ordem++*0.12)+'s');
      e.target.classList.add('entrou');
      obs.unobserve(e.target);
    });
  },{threshold:.05});
  fotos.forEach(f=>obs.observe(f));
})();
/* Arrastar o portfólio com o mouse, com inércia (continua deslizando ao soltar) */
(function(){
  const rail=document.querySelector('.rail');
  if(!rail)return;
  /* no computador, desliga o "imã" dos cards para o deslize ficar solto */
  if(matchMedia('(hover:hover) and (pointer:fine)').matches)rail.classList.add('livre');

  let apertado=false,moveu=false,inicioX=0,inicioScroll=0;
  let ultimoX=0,ultimoT=0,velocidade=0,anim=null;

  function parar(){if(anim){cancelAnimationFrame(anim);anim=null}}

  function inercia(){
    velocidade*=0.95;                       /* 0.95 = atrito: mais perto de 1 desliza mais */
    rail.scrollLeft-=velocidade;
    if(Math.abs(velocidade)>0.3){anim=requestAnimationFrame(inercia)}
    else{anim=null;rail.classList.remove('arrastando')}
  }

  rail.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse'||e.button!==0)return;
    parar();
    apertado=true;moveu=false;velocidade=0;
    inicioX=ultimoX=e.clientX;inicioScroll=rail.scrollLeft;ultimoT=performance.now();
  });
  addEventListener('pointermove',e=>{
    if(!apertado)return;
    const dx=e.clientX-inicioX;
    if(!moveu&&Math.abs(dx)>5){moveu=true;rail.classList.add('arrastando')}
    if(!moveu)return;
    rail.scrollLeft=inicioScroll-dx;
    const agora=performance.now(),dt=agora-ultimoT;
    if(dt>0){
      const v=(e.clientX-ultimoX)/dt*16;     /* pixels por quadro (~60 fps) */
      velocidade=velocidade*0.6+v*0.4;       /* suaviza a medida */
    }
    ultimoX=e.clientX;ultimoT=agora;
  });
  function soltar(){
    if(!apertado)return;
    apertado=false;
    if(!moveu)return;
    if(performance.now()-ultimoT>80)velocidade=0;   /* parou o mouse antes de soltar */
    anim=requestAnimationFrame(inercia);
  }
  addEventListener('pointerup',soltar);
  addEventListener('pointercancel',soltar);
  rail.addEventListener('wheel',parar,{passive:true});
  /* se arrastou, não deixa o "soltar" virar um clique no vídeo */
  rail.addEventListener('click',e=>{if(moveu){e.preventDefault();e.stopPropagation();moveu=false}},true);
})();