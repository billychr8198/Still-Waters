/* ============================================================
   STILL WATERS — the lake on the home page
   ------------------------------------------------------------
   A small WebGL picture of a lake at the visitor's own hour: dawn,
   day, dusk or night. The heading is reflected in it. Moving the
   pointer or scrolling stirs the water; when you are still, it
   settles and the reflection becomes clear.

   No libraries. If WebGL isn't available the page keeps the plain
   sky-and-water colours from style.css. With "reduce motion" on, one
   still picture is drawn. To preview an hour, add ?hour=dawn, day,
   dusk or night to the address.
============================================================ */
(() => {
  const lake = document.getElementById('lake');
  const canvas = document.getElementById('lake-water');
  const heading = lake && lake.querySelector('h1');
  if (!lake || !canvas || !heading) return;

  // Colours as [r, g, b] hex. "ink" is the heading's colour, used for its reflection.
  const HOURS = {
    dawn:  { top: 'a9c3d0', mid: 'd5dfe0', low: 'f7dcc6', cloud: 'fbe9dc', far: 'a3b7c1', near: '7893a0', deep: '9fbcc5', glow: 'ffe2bd', ink: '17303e', sun: [.70, .10], disc: .55, glowAmt: .95, stars: 0 },
    day:   { top: '9cc3d4', mid: 'c9dfe5', low: 'eef4f1', cloud: 'ffffff', far: 'a2bec8', near: '7a9da6', deep: '8fb6c2', glow: 'fffbe9', ink: '142d3a', sun: [.74, .78], disc: .0, glowAmt: .6, stars: 0 },
    dusk:  { top: '4b6586', mid: 'a99fb2', low: 'f1c3a0', cloud: 'e7b3a2', far: '75809b', near: '475b78', deep: '2f4c67', glow: 'ffd09a', ink: '1b2c42', sun: [.30, .07], disc: .6, glowAmt: 1.0, stars: .15 },
    night: { top: '0c1c2f', mid: '18324b', low: '34546f', cloud: '274560', far: '1c3650', near: '0f2438', deep: '0a1a2a', glow: 'dbe8f3', ink: 'e9f1f5', sun: [.72, .62], disc: .85, glowAmt: .42, stars: 1 },
  };
  const hour = document.documentElement.dataset.hour || 'day';
  const C = HOURS[hour] || HOURS.day;
  const rgb = (h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;

  const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FRAG = `
  precision highp float;
  uniform vec2 res; uniform float time, horizon, agit, discAmt, glowAmt, starAmt;
  uniform vec3 top, mid, low, cloud, far, near, deep, glow, ink;
  uniform vec2 sun; uniform vec4 box; uniform sampler2D words;
  uniform vec4 rip[6];

  float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
  float fbm(vec2 p){ float v=0.,a=.5; for(int i=0;i<4;i++){ v+=a*noise(p); p=p*2.03+17.1; a*=.5; } return v; }

  // Everything above the waterline. Coordinates are in units of the picture's height.
  vec3 above(vec2 p, float px){
    float A=res.x/res.y, t=clamp((p.y-horizon)/(1.-horizon),0.,1.4);
    vec3 c=mix(low,mid,smoothstep(0.,.45,t)); c=mix(c,top,smoothstep(.3,1.1,t));
    if(starAmt>0.){ vec2 g=p*46.; vec2 id=floor(g); float h=hash(id);
      float s=smoothstep(.09,.0,length(fract(g)-.5-.3*(vec2(hash(id+7.),hash(id+3.))-.5)))*step(.93,h);
      c+=s*starAmt*smoothstep(.12,.5,t)*(.45+.35*sin(time*.5+h*90.)); }
    float n=fbm(vec2(p.x*1.5+time*.005,t*6.5+3.));
    c=mix(c,cloud,smoothstep(.46,.82,n)*smoothstep(.05,.24,t)*(1.-smoothstep(.62,1.05,t))*.62);
    vec2 s=vec2(sun.x*A,horizon+sun.y*(1.-horizon)); float r=length(p-s);
    c=mix(c,glow,clamp(exp(-r*r*7.)*.55*glowAmt+exp(-r*16.)*.5*glowAmt,0.,1.));
    c=mix(c,mix(glow,vec3(1.),.45),smoothstep(.031,.027,r)*discAmt);
    // the hills across the lake, two ridges softened by haze
    float x=p.x/max(A,1.)*3.2+(A<1.?1.1:0.);
    float r1=horizon+.020+.105*pow(noise(vec2(x*.9+4.3,1.)),1.4)+.018*noise(vec2(x*4.,5.))+.004*noise(vec2(x*17.,2.));
    float r2=horizon+.004+.042*pow(noise(vec2(x*1.3+9.1,8.)),1.7)+.006*noise(vec2(x*9.,3.));
    float haze=smoothstep(horizon,r1,p.y);
    c=mix(c,mix(mix(far,low,.42),far,haze),smoothstep(px,-px,p.y-r1));
    c=mix(c,mix(mix(near,far,.45),near,smoothstep(horizon,r2,p.y)),smoothstep(px,-px,p.y-r2));
    return c;
  }

  void main(){
    vec2 p=gl_FragCoord.xy/res.y; float px=1.1/res.y; vec3 c;
    if(p.y>=horizon){ c=above(p,px); }
    else {
      float d=horizon-p.y, z=.07/(d+.014), A=res.x/res.y;
      vec2 q=vec2((p.x-A*.5)*z*5.,z*8.);
      float n1=noise(q+vec2(time*.05,time*.30)), n2=noise(q*2.4-vec2(time*.12,time*.42)), n3=noise(q*.45+vec2(time*.03,time*.12));
      float wave=(n1-.5)+.55*(n2-.5)+.7*(n3-.5);
      float amp=(.0035+.030*agit)*smoothstep(0.,.05,d)*(.35+d*2.2);
      vec2 o=vec2((n2-.5)*.7+(n1-.5)*.4,wave)*amp; float shine=0.;
      for(int i=0;i<6;i++){ float age=time-rip[i].z; if(rip[i].w<=0.||age<0.||age>5.) continue;
        vec2 v=(p-rip[i].xy)*vec2(1.,2.7); float l=length(v), f=age*.15;
        float w=sin((l-f)*105.)*exp(-pow((l-f)*15.,2.))*exp(-age*.85)*rip[i].w;
        o+=normalize(v+1e-5)*w*.013; shine+=w; }
      vec2 m=vec2(p.x+o.x,horizon+max(d+o.y,0.));
      c=above(m,px*2.5);
      vec2 uv=(m-box.xy)/(box.zw-box.xy);
      if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){
        float a=texture2D(words,vec2(uv.x,1.-uv.y)).a;
        c=mix(c,ink,a*.62*(1.-.75*smoothstep(0.,1.,uv.y))); }
      float k=smoothstep(0.,horizon,d);
      c=mix(c,deep,.10+.66*smoothstep(.0,.85,k));
      float col=exp(-pow((p.x-sun.x*A)/(.035+d*.42),2.));
      c+=glow*col*smoothstep(-.25,.75,wave)*(.34*glowAmt)*pow(1.-k,1.8);
      c+=(glow-.35)*shine*.16;
      c+=glow*.10*smoothstep(.006,0.,d);
    }
    c+=(hash(gl_FragCoord.xy+fract(time))-.5)/200.;
    gl_FragColor=vec4(c,1.);
  }`;

  function shader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (err) {
    console.warn('[Still Waters] The lake could not be drawn, so the plain colours are shown.', err);
    return;
  }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const cache = {};
  const u = (n) => (n in cache ? cache[n] : (cache[n] = gl.getUniformLocation(prog, n)));
  for (const n of ['top', 'mid', 'low', 'cloud', 'far', 'near', 'deep', 'glow', 'ink']) gl.uniform3fv(u(n), rgb(C[n]));
  gl.uniform2fv(u('sun'), C.sun);
  gl.uniform1f(u('discAmt'), C.disc);
  gl.uniform1f(u('glowAmt'), C.glowAmt);
  gl.uniform1f(u('starAmt'), C.stars);

  /* ---------- the heading, drawn into a texture so the water can reflect it ---------- */
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);

  // The heading's words with the place each one has on the page (it may wrap onto two lines).
  function placedWords() {
    const node = heading.firstChild;
    if (!node || node.nodeType !== 3) return [];
    const out = [];
    const range = document.createRange();
    for (const m of node.data.matchAll(/[^\s\u00a0]+/g)) {
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].length);
      out.push([m[0], range.getBoundingClientRect()]);
    }
    return out;
  }

  let W = 0, H = 0;
  function measure() {
    const r = lake.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    const scale = Math.min(window.devicePixelRatio || 1, 1.25);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * scale);
    canvas.height = Math.round(H * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);

    const hr = heading.getBoundingClientRect();
    lake.style.setProperty('--reflection', Math.round(hr.height * .96) + 'px');
    const line = lake.querySelector('.lake-sky').getBoundingClientRect().bottom;
    const horizon = 1 - (line - r.top) / H;

    const style = getComputedStyle(heading);
    const pad = 12;
    const c = document.createElement('canvas');
    c.width = Math.min(2048, Math.ceil((hr.width + pad * 2) * scale));
    const s = c.width / (hr.width + pad * 2);
    c.height = Math.ceil((hr.height + pad * 2) * s);
    const g = c.getContext('2d');
    g.scale(s, s);
    g.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    g.textBaseline = 'alphabetic';
    const m = g.measureText('Hg');
    for (const [word, w] of placedWords()) {
      const base = w.top + (w.height + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
      g.fillText(word, w.left - hr.left + pad, base - hr.top + pad);
    }
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);

    const lift = (hr.bottom - line) / H; // how far the letters stand above (or dip below) the waterline
    const y0 = horizon - lift - pad / H;
    gl.uniform4f(u('box'), (hr.left - r.left - pad) / H, y0, (hr.right - r.left + pad) / H, y0 + (hr.height + pad * 2) / H);
    gl.uniform1f(u('horizon'), horizon);
    gl.uniform2f(u('res'), canvas.width, canvas.height);
    return true;
  }

  /* ---------- stirring the water ---------- */
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const rip = new Float32Array(24);
  let next = 0, agit = 1, clock = 20, last = 0, visible = false, raf = 0, lastDrop = 0;
  let px = null, py = null, trail = 0;

  function drop(x, y, strength) {
    const r = lake.getBoundingClientRect();
    rip.set([(x - r.left) / H, 1 - (y - r.top) / H, clock, strength], next * 4);
    next = (next + 1) % 6;
    lastDrop = clock;
  }
  const overWater = (y) => y > lake.querySelector('.lake-sky').getBoundingClientRect().bottom;

  lake.addEventListener('pointerdown', (e) => {
    if (calm.matches || !overWater(e.clientY)) return;
    drop(e.clientX, e.clientY, 1);
    agit = Math.min(1, agit + .12);
  });
  lake.addEventListener('pointermove', (e) => {
    if (calm.matches) return;
    if (px !== null) {
      const d = Math.hypot(e.clientX - px, e.clientY - py);
      agit = Math.min(1, agit + d * .0011);
      trail += d;
      if (trail > 130 && overWater(e.clientY)) { trail = 0; drop(e.clientX, e.clientY, .45); }
    }
    px = e.clientX; py = e.clientY;
  }, { passive: true });
  lake.addEventListener('pointerleave', () => { px = null; });
  let sy = window.scrollY;
  window.addEventListener('scroll', () => {
    if (visible) agit = Math.min(1, agit + Math.abs(window.scrollY - sy) * .0008);
    sy = window.scrollY;
  }, { passive: true });

  /* ---------- drawing ---------- */
  function draw() {
    gl.uniform1f(u('time'), clock);
    gl.uniform1f(u('agit'), agit);
    gl.uniform4fv(u('rip'), rip);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function still() { agit = 0; draw(); }
  function frame(t) {
    raf = requestAnimationFrame(frame);
    if (t - last < 31) return; // about 30 pictures a second is plenty for calm water
    const dt = Math.min((t - last) / 1000, .1);
    last = t;
    clock += dt;
    agit *= Math.exp(-dt / 1.7);
    if (clock - lastDrop > 11) { // now and then, a single drop
      const r = lake.getBoundingClientRect();
      drop(r.left + W * (.12 + .76 * Math.random()), r.top + H * (.74 + .2 * Math.random()), .55);
    }
    draw();
  }
  function run() {
    cancelAnimationFrame(raf);
    raf = 0;
    if (!visible || document.hidden) return;
    if (calm.matches) { still(); return; }
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function resize() {
    if (!measure()) return;
    if (calm.matches) still(); else draw();
    lake.classList.add('has-water');
  }
  new ResizeObserver(resize).observe(lake);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(lake);
  document.addEventListener('visibilitychange', run);
  calm.addEventListener('change', run);
  canvas.addEventListener('webglcontextlost', () => { cancelAnimationFrame(raf); lake.classList.remove('has-water'); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);
  resize();
})();
