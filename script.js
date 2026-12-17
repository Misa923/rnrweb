(function(){
  "use strict";

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- Stars ---------- */
  var stars = document.getElementById('stars');
  for (var s = 0; s < 40; s++){
    var st = document.createElement('span');
    st.style.left = Math.random()*100 + '%';
    st.style.top = Math.random()*50 + '%';
    st.style.animationDelay = (Math.random()*4) + 's';
    stars.appendChild(st);
  }

  /* ---------- Sound (tiny square-wave blips) ---------- */
  var soundOn = false, ctx = null;
  function blip(freq, dur){
    if (!soundOn) return;
    try{
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'square';
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.04, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + dur);
    }catch(e){}
  }
  var sfx = {
    move:   function(){ blip(660, .06); },
    select: function(){ blip(880, .08); setTimeout(function(){ blip(1320, .1); }, 70); },
    back:   function(){ blip(440, .08); setTimeout(function(){ blip(330, .1); }, 70); }
  };
  var soundBtn = document.getElementById('soundBtn');
  function soundLabel(){
    return lang === 'es'
      ? 'SONIDO: ' + (soundOn ? 'SÍ' : 'NO')
      : 'SOUND: ' + (soundOn ? 'ON' : 'OFF');
  }
  soundBtn.addEventListener('click', function(){
    soundOn = !soundOn;
    soundBtn.textContent = soundLabel();
    soundBtn.setAttribute('aria-pressed', soundOn);
    if (soundOn) sfx.move();
  });

  /* ---------- Screen manager ---------- */
  var current = 'title';
  var hudBottom = document.getElementById('hudBottom');

  function show(id){
    if (id === 'classic'){ window.location.href = 'index.html'; return; }
    document.querySelectorAll('.screen').forEach(function(el){ el.classList.remove('is-active'); });
    var el = document.getElementById(id);
    el.classList.add('is-active');
    el.scrollTop = 0;
    current = id;
    hudBottom.classList.toggle('is-visible', id !== 'title');
    if (id === 'menu'){ items[sel].focus({preventScroll:true}); }
    else if (id !== 'title'){
      var first = el.querySelector('.quest, .back');
      if (first) first.focus({preventScroll:true});
    }
  }

  /* ---------- Title ---------- */
  function start(){ if (current === 'title') show('menu'); }
  document.getElementById('title').addEventListener('click', start);

  /* ---------- Menu ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll('.menu-item'));
  var preview = document.getElementById('preview');
  var sel = 0;

  var icons = {
    newgame: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M16 10 L38 24 L16 38 Z"/></svg>',
    services: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="7" width="14" height="14"/><rect x="27" y="7" width="14" height="14"/><rect x="7" y="27" width="14" height="14"/><rect x="27" y="27" width="14" height="14"/></svg>',
    approach: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="36" r="4"/><circle cx="38" cy="12" r="4"/><path d="M14 36 H26 C30 36 30 28 26 28 H22 C18 28 18 20 22 20 H34"/></svg>',
    party: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="17" cy="16" r="6"/><circle cx="33" cy="16" r="6"/><path d="M6 40 C6 31 11 27 17 27 C23 27 28 31 28 40"/><path d="M24 31 C26 28 29 27 33 27 C39 27 42 31 42 40"/></svg>',
    classic: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="10" width="36" height="28" rx="3"/><line x1="6" y1="18" x2="42" y2="18"/><path d="M20 26 L28 30 L20 34 Z"/></svg>'
  };

  var info = {
    newgame: { label:'START HERE', title:'New project', text:'Tell us what you need and when you need it by. We reply within 24 hours with next steps.', tags:['24h reply','Clear scope','No surprises'] },
    services: { label:'4 SERVICES', title:'Services', text:'Websites, databases, copywriting and grant writing. One team instead of four vendors.', tags:['Websites','Databases','Copywriting','Grant writing'] },
    approach: { label:'4 STAGES', title:'How we work', text:'Discovery, proposal, the work, delivery. You always know exactly where things stand.', tags:['Discovery','Proposal','The work','Delivery'] },
    party: { label:'MEET THE TEAM', title:'Our team', text:'Developers, grant writers and creative professionals who start by understanding the people, the purpose and the system behind your project.', tags:['Strategy','Code','Words','Design'] },
    classic: { label:'EXIT TO', title:'Classic site', text:'Prefer a regular scrolling website? Head to the standard version of R&R Consulting.', tags:['index.html'] }
  };

  function renderPreview(key){
    var d = (lang === 'es' ? infoEs : info)[key];
    preview.classList.remove('is-swapping');
    void preview.offsetWidth;
    preview.innerHTML =
      '<p class="preview__label">' + d.label + '</p>' +
      '<div class="preview__icon">' + icons[key] + '</div>' +
      '<h2>' + d.title + '</h2>' +
      '<p>' + d.text + '</p>' +
      '<div class="preview__tags">' + d.tags.map(function(t){ return '<span class="tag">' + t + '</span>'; }).join('') + '</div>';
    preview.classList.add('is-swapping');
  }

  function select(i, silent){
    sel = (i + items.length) % items.length;
    items.forEach(function(b, n){ b.classList.toggle('is-selected', n === sel); });
    renderPreview(items[sel].dataset.target);
    if (!silent) sfx.move();
  }

  items.forEach(function(btn, i){
    btn.addEventListener('mouseenter', function(){ if (sel !== i){ select(i); btn.focus({preventScroll:true}); } });
    btn.addEventListener('focus', function(){ if (sel !== i) select(i); });
    btn.addEventListener('click', function(){ sfx.select(); show(btn.dataset.target); });
  });
  select(0, true);

  /* ---------- Back buttons / links ---------- */
  document.querySelectorAll('[data-go]').forEach(function(el){
    el.addEventListener('click', function(e){ e.preventDefault(); sfx.back(); show(el.dataset.go); });
  });

  /* ---------- Quest cards -> contact with service preselected ---------- */
  document.querySelectorAll('.quest').forEach(function(q){
    q.addEventListener('mouseenter', function(){ sfx.move(); });
    q.addEventListener('click', function(){
      document.getElementById('service').value = q.dataset.service;
      sfx.select();
      show('newgame');
      document.getElementById('name').focus({preventScroll:true});
    });
  });

  /* ---------- Keyboard ---------- */
  document.addEventListener('keydown', function(e){
    if (/^(Arrow|Tab$|Enter$|Escape$)/.test(e.key)) document.body.classList.add('uses-keyboard');
    var typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if (current === 'title' && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); start(); return; }
    if (e.key === 'Escape' && current !== 'title' && current !== 'menu'){ sfx.back(); show('menu'); return; }
    if (current === 'menu'){
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S'){ e.preventDefault(); select(sel + 1); items[sel].focus({preventScroll:true}); }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W'){ e.preventDefault(); select(sel - 1); items[sel].focus({preventScroll:true}); }
    }
    if (current === 'services' && !typing && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')){
      var qs = Array.prototype.slice.call(document.querySelectorAll('.quest'));
      var at = qs.indexOf(document.activeElement);
      var next = at === -1 ? 0 : (at + (e.key === 'ArrowRight' ? 1 : -1) + qs.length) % qs.length;
      qs[next].focus(); sfx.move();
    }
  });

  /* ---------- Spanish version ----------
     The page is written in English. Each Spanish string below replaces the
     English text that exactly matches its key, so the HTML stays plain.  */
  var infoEs = {
    newgame: { label:'EMPIEZA AQUÍ', title:'Nuevo proyecto', text:'Cuéntanos qué necesitas y para cuándo. Respondemos en menos de 24 horas con los próximos pasos.', tags:['Respuesta en 24 h','Alcance claro','Sin sorpresas'] },
    services: { label:'4 SERVICIOS', title:'Servicios', text:'Sitios web, bases de datos, copywriting y redacción de subvenciones. Un solo equipo en lugar de cuatro proveedores.', tags:['Sitios web','Bases de datos','Copywriting','Subvenciones'] },
    approach: { label:'4 ETAPAS', title:'Cómo trabajamos', text:'Descubrimiento, propuesta, trabajo y entrega. Siempre sabrás en qué punto está todo.', tags:['Descubrimiento','Propuesta','El trabajo','Entrega'] },
    party: { label:'CONOCE AL EQUIPO', title:'Nuestro equipo', text:'Desarrolladores, redactores de subvenciones y profesionales creativos que empiezan por entender a las personas, el propósito y el sistema detrás de tu proyecto.', tags:['Estrategia','Código','Palabras','Diseño'] },
    classic: { label:'SALIR A', title:'Sitio clásico', text:'¿Prefieres un sitio web tradicional? Ve a la versión estándar de R&amp;R Consulting (en inglés).', tags:['index.html'] }
  };

  var ES = {
    /* Title + HUD */
    "The Tools to Grow. The Words to Win.": "Herramientas para crecer. Palabras para ganar.",
    "WEBSITES · DATABASES · COPYWRITING · GRANT WRITING": "SITIOS WEB · BASES DE DATOS · COPYWRITING · SUBVENCIONES",
    "Move": "Mover",
    "Select": "Elegir",
    "Back": "Volver",
    "◀ BACK": "◀ VOLVER",

    /* Menu */
    "MAIN MENU": "MENÚ PRINCIPAL",
    "New project": "Nuevo proyecto",
    "Services": "Servicios",
    "How we work": "Cómo trabajamos",
    "Our team": "Nuestro equipo",
    "Classic site": "Sitio clásico",

    /* Services */
    "02 · SERVICES": "02 · SERVICIOS",
    "Our services": "Nuestros servicios",
    "Four disciplines, one team. Choose a service to start a project with it already selected.": "Cuatro disciplinas, un solo equipo. Elige un servicio y empieza un proyecto con él ya seleccionado.",
    "SERVICE 01": "SERVICIO 01",
    "SERVICE 02": "SERVICIO 02",
    "SERVICE 03": "SERVICIO 03",
    "SERVICE 04": "SERVICIO 04",
    "Websites": "Sitios web",
    "Databases": "Bases de datos",
    "Grant Writing": "Redacción de subvenciones",
    "Custom-designed, responsive websites built to load fast, look sharp on any device, and turn visitors into inquiries.": "Sitios web a medida y adaptables, hechos para cargar rápido, verse bien en cualquier dispositivo y convertir visitas en consultas.",
    "Custom database design and development. Organize your records, automate repetitive work, and build systems that scale with you.": "Diseño y desarrollo de bases de datos a medida. Organiza tus registros, automatiza el trabajo repetitivo y crea sistemas que crecen contigo.",
    "Clear, persuasive copy for your website, marketing materials, and business communications, written to sound like you, not like a template.": "Textos claros y persuasivos para tu sitio web, tus materiales de marketing y tus comunicaciones, escritos para que suenen a ti y no a una plantilla.",
    "Research, writing, and editing support for grant proposals, built to meet funders' requirements and make your case clearly.": "Investigación, redacción y edición de propuestas de subvención, pensadas para cumplir los requisitos de los financiadores y presentar tu caso con claridad.",
    "✓ Responsive design": "✓ Diseño adaptable",
    "✓ Fast load times": "✓ Carga rápida",
    "✓ More inquiries": "✓ Más consultas",
    "✓ Organized records": "✓ Registros ordenados",
    "✓ Automation": "✓ Automatización",
    "✓ Room to grow": "✓ Espacio para crecer",
    "✓ Clear message": "✓ Mensaje claro",
    "✓ Your own voice": "✓ Tu propia voz",
    "✓ Persuasion": "✓ Persuasión",
    "✓ Funder-ready": "✓ Listo para financiadores",
    "✓ Strong narrative": "✓ Narrativa sólida",
    "✓ Aligned budget": "✓ Presupuesto coherente",
    "Start a project": "Iniciar un proyecto",

    /* How we work */
    "03 · HOW WE WORK": "03 · CÓMO TRABAJAMOS",
    "A clear process, every time": "Un proceso claro, siempre",
    "Four stages from first conversation to final handoff. No surprises, no hidden costs.": "Cuatro etapas, desde la primera conversación hasta la entrega final. Sin sorpresas ni costos ocultos.",
    "STAGE 1": "ETAPA 1",
    "STAGE 2": "ETAPA 2",
    "STAGE 3": "ETAPA 3",
    "STAGE 4": "ETAPA 4",
    "Discovery": "Descubrimiento",
    "Proposal": "Propuesta",
    "The Work": "El trabajo",
    "Delivery": "Entrega",
    "We start with a conversation about what you need, your timeline, and what success looks like for your project.": "Empezamos con una conversación sobre lo que necesitas, tus plazos y cómo se ve el éxito para tu proyecto.",
    "You receive a clear scope and price before any work begins, so there are no surprises once we get started.": "Recibes un alcance y un precio claros antes de empezar, para que no haya sorpresas una vez en marcha.",
    "We build and write with check-ins along the way, so you always know exactly where things stand.": "Construimos y escribimos con revisiones periódicas, para que siempre sepas en qué punto está todo.",
    "You receive final files, a walkthrough if it's useful, and support after handoff if anything needs adjusting.": "Recibes los archivos finales, una explicación guiada si te resulta útil y apoyo después de la entrega si algo necesita ajustes.",

    /* The party */
    "04 · OUR TEAM": "04 · NUESTRO EQUIPO",
    "The people behind the work": "Las personas detrás del trabajo",
    "A multidisciplinary team of developers, grant writers, writers and creative professionals who start by understanding the bigger picture.": "Un equipo multidisciplinario de desarrolladores, redactores de subvenciones, escritores y profesionales creativos que empiezan por entender el panorama completo.",
    "FOUNDER · STRATEGIST": "FUNDADORA · ESTRATEGA",
    "A lifelong reader and natural writer who has worked with for-profit companies and nonprofits across the United States, in almost every role from volunteer to director.": "Lectora de toda la vida y escritora nata, ha trabajado con empresas y organizaciones sin fines de lucro en todo Estados Unidos, en casi todos los puestos, de voluntaria a directora.",
    "Turns complex problems into clear plans": "Convierte problemas complejos en planes claros",
    "Sees the whole picture and the next ten moves": "Ve el panorama completo y las próximas diez jugadas",
    "Grant proposals, business plans, websites, reports": "Propuestas de subvención, planes de negocio, sitios web, informes",
    "SENIOR DEVELOPER · ARTIST": "DESARROLLADOR SÉNIOR · ARTISTA",
    "Writing code since around 2000, with deep hands-on experience in databases, websites, production systems, data analysis and graphic design. Also a watercolor painter for about 17 years.": "Escribe código desde alrededor del año 2000 y tiene amplia experiencia práctica en bases de datos, sitios web, sistemas de producción, análisis de datos y diseño gráfico. Además, pinta acuarela desde hace unos 17 años.",
    "Database and website development": "Desarrollo de bases de datos y sitios web",
    "Data analysis and graphic design": "Análisis de datos y diseño gráfico",
    "“The best solutions often happen when technology, creativity, and an understanding of people come together.”": "“Las mejores soluciones suelen surgir cuando se unen la tecnología, la creatividad y la comprensión de las personas.”",
    "THE WIDER TEAM": "EL EQUIPO AMPLIADO",
    "Developers": "Desarrolladores",
    "Websites, databases and technology systems, with technical knowledge and practical problem-solving on every project.": "Sitios web, bases de datos y sistemas tecnológicos, con conocimiento técnico y soluciones prácticas en cada proyecto.",
    "Grant Writers": "Redactores de subvenciones",
    "Experience with organizations across the United States since 2013, and the realities of competitive proposals.": "Experiencia con organizaciones de todo Estados Unidos desde 2013 y con la realidad de las propuestas competitivas.",
    "Multidisciplinary": "Multidisciplinarios",
    "Different skills, professional backgrounds and languages, so we look at problems from more than one angle.": "Distintas habilidades, trayectorias e idiomas, para mirar cada problema desde más de un ángulo.",

    /* New project */
    "01 · NEW PROJECT": "01 · NUEVO PROYECTO",
    "Let's start the conversation": "Empecemos la conversación",
    "Tell us about your project: what you need, and when you need it by. We'll follow up with next steps.": "Cuéntanos sobre tu proyecto: qué necesitas y para cuándo. Te responderemos con los próximos pasos.",
    "Fill out the form and we'll get back to you within 24 hours.": "Completa el formulario y te responderemos en menos de 24 horas.",
    "A first conversation about your goals": "Una primera conversación sobre tus metas",
    "Clear scope and price up front": "Alcance y precio claros desde el inicio",
    "Check-ins along the way": "Revisiones a lo largo del camino",
    "YOUR NAME": "NOMBRE",
    "EMAIL": "CORREO ELECTRÓNICO",
    "SERVICE": "SERVICIO",
    "PROJECT DETAILS": "DETALLES DEL PROYECTO",
    "Please select a service": "Selecciona un servicio",
    "Website": "Sitio web",
    "Database": "Base de datos",
    "Something else": "Otra cosa",
    "▶ SEND MESSAGE": "▶ ENVIAR MENSAJE"
  };

  var lang = 'en';
  var translatable = [];
  var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
  var node;
  while ((node = walker.nextNode())){
    if (node.parentNode.closest('script, style, #preview')) continue;
    var key = node.nodeValue.replace(/\s+/g, ' ').trim();
    if (key && Object.prototype.hasOwnProperty.call(ES, key)){
      translatable.push({ node:node, en:node.nodeValue, key:key });
    }
  }

  function setLang(l){
    lang = l === 'es' ? 'es' : 'en';
    translatable.forEach(function(t){
      if (lang === 'en'){ t.node.nodeValue = t.en; return; }
      var lead = t.en.match(/^\s*/)[0], trail = t.en.match(/\s*$/)[0];
      t.node.nodeValue = lead + ES[t.key] + trail;
    });
    document.documentElement.lang = lang;
    document.title = lang === 'es' ? 'R&R Consulting | Menú principal' : 'R&R Consulting | Main Menu';
    soundBtn.textContent = soundLabel();
    document.querySelectorAll('[data-lang]').forEach(function(b){
      b.setAttribute('aria-pressed', b.dataset.lang === lang ? 'true' : 'false');
    });
    renderPreview(items[sel].dataset.target);
    try{ localStorage.setItem('rr-lang', lang); }catch(e){}
  }

  document.querySelectorAll('[data-lang]').forEach(function(b){
    b.addEventListener('click', function(e){
      e.stopPropagation();
      if (b.dataset.lang !== lang){ setLang(b.dataset.lang); sfx.move(); }
    });
  });

  /* Start in Spanish with ?lang=es, or in whatever the visitor picked last time */
  var startLang = new URLSearchParams(window.location.search).get('lang');
  if (!startLang){ try{ startLang = localStorage.getItem('rr-lang'); }catch(e){} }
  setLang(startLang || 'en');

  /* Intro: show the logo for a moment, then open the menu by itself.
     Plays once per browser session; a click or key press skips it. */
  var introSeen = false;
  try{ introSeen = sessionStorage.getItem('rr-intro') === '1'; sessionStorage.setItem('rr-intro', '1'); }catch(e){}
  if (introSeen) show('menu');
  else setTimeout(start, 2400);
})();
