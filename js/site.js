
/* news (index, TR only) */
(function(){
  var g1=document.getElementById('newsMevzuat'), g2=document.getElementById('newsBasin');
  if(!g1&&!g2){window.loadNews=function(){};return}
  var done={};
  function esc(t){var d=document.createElement('div');d.textContent=t;return d.innerHTML}
  function tfetch(u){var c=new AbortController();var t=setTimeout(function(){c.abort()},6000);
    return fetch(u,{signal:c.signal}).finally(function(){clearTimeout(t)})}
  function fmt(d){try{var x=new Date(d);if(isNaN(x))return '';return x.toLocaleDateString('tr-TR',{day:'numeric',month:'short'})}catch(e){return ''}}
  function card(dd,src,link,t){if(!/^https?:/i.test(link))link='#';return '<a class="nw" href="'+esc(link).replace(/"/g,'&quot;')+'" target="_blank" rel="noopener">'+
    '<time>'+esc(dd)+'</time><b>'+esc(t)+'</b><i>'+esc(src)+'</i></a>'}
  function parse(xml,def,filter){
    var doc=new DOMParser().parseFromString(xml,'text/xml');
    var items=Array.prototype.slice.call(doc.querySelectorAll('item'));
    if(filter)items=items.filter(function(it){return filter((it.querySelector('link')||{}).textContent||'')});
    items=items.slice(0,6);
    if(!items.length)return null;
    return items.map(function(it){
      var t=((it.querySelector('title')||{}).textContent||'').replace(/\s+-\s+[^-]+$/,'');
      var link=(it.querySelector('link')||{}).textContent||'#';
      var src=(it.querySelector('source')||{}).textContent||def||'';
      return card(fmt((it.querySelector('pubDate')||{}).textContent||''),src,link,t);
    }).join('');
  }
  function chain(feedUrl,decoder,def,filter,target){
    var enc=encodeURIComponent(feedUrl);
    function get(base){return tfetch(base+enc).then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()})
      .then(function(buf){return new TextDecoder(decoder).decode(buf)})
      .then(function(x){return parse(x,def,filter)})}
    function viaRss2json(){return tfetch('https://api.rss2json.com/v1/api.json?rss_url='+enc)
      .then(function(r){if(!r.ok)throw 0;return r.json()})
      .then(function(j){
        if(!j.items||!j.items.length)throw 0;
        var it=j.items;
        if(filter)it=it.filter(function(x){return filter(x.link||'')});
        it=it.slice(0,6); if(!it.length)throw 0;
        return it.map(function(x){return card(fmt(x.pubDate),def,x.link||'#',(x.title||'').replace(/\s+-\s+[^-]+$/,''))}).join('');
      })}
    var at=[viaRss2json,
            function(){return get('https://corsproxy.io/?url=')},
            function(){return get('https://api.allorigins.win/raw?url=')},
            function(){return get('https://api.codetabs.com/v1/proxy?quest=')}];
    (function nx(i){
      if(i>=at.length){target.innerHTML='<p class="news-empty">Başlıklar şu an yüklenemedi. Güncel duyurulara <a href="https://www.gib.gov.tr" target="_blank" rel="noopener" style="text-decoration:underline">GİB</a> ve <a href="https://www.resmigazete.gov.tr" target="_blank" rel="noopener" style="text-decoration:underline">Resmî Gazete</a> sitelerinden bakabilirsiniz.</p>';return}
      at[i]().then(function(h){if(!h)throw 0;target.innerHTML=h}).catch(function(){nx(i+1)});
    })(0);
  }
  window.loadNews=function(l){
    if(l!=='tr')return;
    if(!done.m&&g1){done.m=1;chain('https://www.yaklasim.com/rss','utf-8','Yaklaşım',null,g1)}
    if(!done.b&&g2){done.b=1;chain('https://www.muhasebetr.com/rss/','windows-1254','MuhasebeTR',function(link){return /ulusalbasin|yazarlarimiz|sorucevap/.test(link)},g2)}
  };
  loadNews(document.documentElement.lang||'tr');
})();

(function(){
  var d=document,root=d.documentElement,h=d.querySelector('.top');
  function onScroll(){h.classList.toggle('solid',!h.classList.contains('ic')||window.scrollY>40)}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();

  function setLang(l){
    root.lang=l;
    ['tr','en'].forEach(function(k){var b=d.getElementById(k);if(b){b.classList.toggle('on',l===k);b.setAttribute('aria-pressed',l===k)}});
    d.title=root.getAttribute('data-t-'+l)||d.title;
    d.querySelectorAll('[data-l-en]').forEach(function(e){e.setAttribute('aria-label',e.getAttribute('data-l-'+l))});
    try{localStorage.setItem('yaylang',l)}catch(x){}
    if(window.loadNews)loadNews(l);
  }
  window.setLang=setLang;
  setLang(root.lang==='en'?'en':'tr');

  var b=d.getElementById('burger'),m=d.getElementById('menu');
  function menu(o){h.classList.toggle('open',o);b.setAttribute('aria-expanded',o);d.body.style.overflow=o?'hidden':'';
    d.querySelectorAll('main,footer,.wa').forEach(function(e){e.inert=o});if(o)m.querySelector('a').focus()}
  b.addEventListener('click',function(){menu(!h.classList.contains('open'))});
  m.addEventListener('click',function(e){if(e.target.closest('a'))menu(false)});
  d.addEventListener('keydown',function(e){if(e.key==='Escape'&&h.classList.contains('open')){menu(false);b.focus()}});
  window.matchMedia('(min-width:901px)').addEventListener('change',function(){menu(false)});
  d.querySelectorAll('.dahasi').forEach(function(x){x.addEventListener('click',function(){x.previousElementSibling.classList.remove('az')})});

  d.getElementById('yr').textContent=new Date().getFullYear();

  var lb=d.getElementById('lb');
  if(lb){d.querySelectorAll('[data-big]').forEach(function(el){el.addEventListener('click',function(){
      lb.querySelector('img').src=el.dataset.big;lb.querySelector('img').alt=lb.querySelector('.cap').textContent=el.dataset.cap;lb.showModal()})});
    lb.addEventListener('click',function(){lb.close()})}

  /* hizmet dizini: ortadaki ya da üzerine gelinen satırın görseli */
  var st=d.querySelector('.stage');
  if(st&&'IntersectionObserver' in window){
    var rows=[].slice.call(d.querySelectorAll('.dizin li')),im=st.querySelectorAll('img'),uz=false;
    function sec(i){rows.forEach(function(r,k){r.classList.toggle('acik',k===i);im[k].classList.toggle('on',k===i)})}
    var io=new IntersectionObserver(function(es){if(uz)return;es.forEach(function(e){if(e.isIntersecting)sec(rows.indexOf(e.target))})},{rootMargin:'-48% 0px -48% 0px'});
    rows.forEach(function(r,i){io.observe(r);
      r.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'){uz=true;sec(i)}});
      r.addEventListener('pointerleave',function(){uz=false});
      r.addEventListener('focusin',function(){sec(i)})});
    sec(0);
  }

  /* açılış: ilk girişte gün ışığı bir kez gelir; sonra yalnız havuzun suyu kıpırdar */
  var sh=d.querySelector('.sahne');
  if(sh){
    var gun=sh.querySelector('.gun'),hazir=function(g){return g.decode?g.decode().catch(function(){}):Promise.resolve()};
    var genis=window.matchMedia('(min-width:901px),(orientation:landscape)').matches;
    if(root.classList.contains('dogus')){
      var sf=new Image();sf.alt='';sf.src='assets/gun/safak-'+(sh.offsetWidth*Math.min(devicePixelRatio||1,2)>1700?2400:1600)+'.avif';
      hazir(sf).then(function(){if(!sf.naturalWidth){root.classList.remove('dogus');return}
        sh.insertBefore(sf,sh.firstChild);return hazir(gun).then(function(){setTimeout(function(){root.classList.add('acik');
          setTimeout(function(){root.classList.remove('dogus','acik');sf.remove();su()},5200)},500)})});
    }else hazir(gun).then(su);
  }
  function su(){
    if(!genis||window.matchMedia('(prefers-reduced-motion:reduce)').matches||(navigator.connection&&navigator.connection.saveData))return;
    var c=d.createElement('canvas'),g=c.getContext('webgl',{premultipliedAlpha:true,powerPreference:'low-power'});if(!g)return;
    c.setAttribute('aria-hidden','true');
    function sd(t,k){var o=g.createShader(t);g.shaderSource(o,k);g.compileShader(o);g.attachShader(pr,o)}
    var pr=g.createProgram();
    sd(g.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,1.-(a.y*.5+.5)*.22);gl_Position=vec4(a,0,1);}');
    /* v: fotoğraf koordinatı; kıyı çizgisinde hareket sıfırdan başlar */
    sd(g.FRAGMENT_SHADER,'precision highp float;varying vec2 v;uniform sampler2D r;uniform float t;void main(){'+
      'float k=v.x<.613?mix(.857,.806,v.x/.613):mix(.806,.788,(v.x-.613)/.387);float e=v.y-k;if(e<0.){gl_FragColor=vec4(0);return;}'+
      'float q=e/.16,f=1./(q+.22),m=smoothstep(0.,.12,q);'+
      'float a=sin(f*46.+v.x*21.-t*1.1)+.6*sin(f*83.-v.x*37.+t*1.7)+.4*sin(f*29.+v.x*64.+t*.8);'+
      'float b=sin(f*61.-v.x*18.+t*1.3)+.5*sin(v.x*90.+f*23.-t*1.9);'+
      'vec3 o=texture2D(r,v+vec2(a*.0011,b*.0016)*m*(.35+q)).rgb*(1.+.022*b*m);float w=smoothstep(0.,.02,e);gl_FragColor=vec4(o*w,w);}');
    g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))return;g.useProgram(pr);
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
    g.enableVertexAttribArray(0);g.bindAttribLocation(pr,0,'a');g.linkProgram(pr);g.useProgram(pr);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
    var T=g.createTexture(),mx=Math.min(g.getParameter(g.MAX_TEXTURE_SIZE),3600),im=gun,W=gun.naturalWidth;
    if(W>mx){im=d.createElement('canvas');im.width=mx;im.height=Math.round(mx*gun.naturalHeight/W);im.getContext('2d').drawImage(gun,0,0,im.width,im.height)}
    g.bindTexture(g.TEXTURE_2D,T);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,im);
    [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]].forEach(function(p){g.texParameteri(g.TEXTURE_2D,p[0],p[1])});
    var u=g.getUniformLocation(pr,'t'),acik=false,son=0;
    function boy(){var o=Math.min(devicePixelRatio||1,1.5);c.width=Math.min(c.offsetWidth*o,3600);c.height=c.width*3/7*.22;g.viewport(0,0,c.width,c.height)}
    function ciz(z){if(!acik)return;requestAnimationFrame(ciz);if(z-son<30)return;son=z;g.uniform1f(u,z/1000%1000);g.drawArrays(g.TRIANGLES,0,3);c.classList.add('on')}
    c.addEventListener('webglcontextlost',function(){acik=false;c.remove()});
    sh.appendChild(c);boy();window.addEventListener('resize',boy);
    new IntersectionObserver(function(z){var n=z[0].isIntersecting;if(n&&!acik){acik=true;requestAnimationFrame(ciz)}else if(!n)acik=false}).observe(sh);
  }
})();
