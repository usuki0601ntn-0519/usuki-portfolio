(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 色の光（背景のぼんやりしたグラデーション） ---------- */
  var spots = [
    {sel:'.b-olive',x:6,y:100},{sel:'.b-teal',x:10,y:88},{sel:'.b-blue',x:46,y:100},
    {sel:'.b-plum',x:82,y:58},{sel:'.b-gold',x:104,y:22}
  ];
  var peak = {'.b-olive':.55,'.b-teal':.7,'.b-blue':.8,'.b-plum':.7,'.b-gold':.75};
  function place(s){ gsap.set(s.sel,{left:s.x+'%',top:s.y+'%',xPercent:-50,yPercent:-50}); }

  /* ---------- 光のリボン（スクロールでうねる線の束） ---------- */
  var cv = document.getElementById('rib'), cx = cv.getContext('2d');
  var W, H, N, dpr;
  var cols = [[35,132,224],[143,120,192],[208,176,112]]; // 青 → 紫 → 金
  var ribA = {v:0};            // リボン全体の明るさ（はじめは0）
  var smooth = 0, vel = 0, time = 0;
  var sparks = [];
  for (var k = 0; k < 70; k++) sparks.push({t:Math.random(), y:Math.random(), s:.00025+Math.random()*.0006, r:.6+Math.random()*1.6, ph:Math.random()*6.28});

  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W*dpr; cv.height = H*dpr;
    cx.setTransform(dpr,0,0,dpr,0,0);
    N = W < 600 ? 26 : 42;
  }
  function colAt(t){
    var q = t*2, a = q<1?cols[0]:cols[1], b = q<1?cols[1]:cols[2], f = q<1?q:q-1;
    return [a[0]+(b[0]-a[0])*f, a[1]+(b[1]-a[1])*f, a[2]+(b[2]-a[2])*f];
  }
  function maxScroll(){ return Math.max(1, document.documentElement.scrollHeight - H); }

  // ある高さ y での、リボンの中心と幅
  function geo(y, phase, sweep){
    var c = W*(0.62 + 0.26*sweep) + Math.sin(y*0.0042 + phase)*W*0.2 + Math.sin(y*0.0021 - phase*0.6)*W*0.07 + Math.max(-160,Math.min(160,vel*9));
    var w = W*(0.22 + 0.14*Math.sin(y*0.003 + phase*0.7 + 1.3));
    return [c, w];
  }
  function lineX(t, i, y, g, phase){
    return g[0] + (t-.5)*g[1] + Math.sin(y*0.012 + i*0.35 + phase*1.4)*11;
  }

  function draw(){
    var phase = smooth*0.0026 + time;
    var sweep = Math.sin((smooth/maxScroll())*Math.PI*2.2 + 0.6);   // スクロールに合わせて全体が左右へ
    var a = ribA.v, step = 14, ys = [], gs = [], y;
    for (y = -20; y <= H+20; y += step){ ys.push(y); gs.push(geo(y, phase, sweep)); }

    cx.clearRect(0,0,W,H);
    cx.globalCompositeOperation = 'lighter';
    cx.lineJoin = 'round';
    for (var i = 0; i < N; i++){
      var t = i/(N-1), c = colAt(t);
      var strength = .3 + .5*Math.pow(Math.sin(t*Math.PI), .6);
      cx.beginPath();
      for (var j = 0; j < ys.length; j++){
        var x = lineX(t, i, ys[j], gs[j], phase);
        if (j === 0) cx.moveTo(x, ys[j]); else cx.lineTo(x, ys[j]);
      }
      var rgb = Math.round(c[0])+','+Math.round(c[1])+','+Math.round(c[2]);
      cx.strokeStyle = 'rgba('+rgb+','+(.06*strength*a)+')'; cx.lineWidth = 3.4; cx.stroke();   // 太くてぼんやり（にじみ）
      cx.strokeStyle = 'rgba('+rgb+','+(.7*strength*a)+')';  cx.lineWidth = 1;   cx.stroke();   // 細くてくっきり（芯）
    }
    // きらきらの粒
    for (var s = 0; s < sparks.length; s++){
      var p = sparks[s];
      p.y -= p.s*H*0 + p.s - vel*0.0004;
      if (p.y < 0) p.y += 1; if (p.y > 1) p.y -= 1;
      var py = p.y*H, g = geo(py, phase, sweep), px = lineX(p.t, p.t*(N-1), py, g, phase);
      var tw = .5 + .5*Math.sin(time*7 + p.ph), cc = colAt(p.t);
      cx.fillStyle = 'rgba('+Math.round(cc[0])+','+Math.round(cc[1])+','+Math.round(cc[2])+','+(.85*tw*a)+')';
      cx.beginPath(); cx.arc(px, py, p.r, 0, 6.283); cx.fill();
    }
  }

  function frame(){
    var target = window.scrollY, prev = smooth;
    smooth += (target - smooth) * (reduce ? 1 : 0.06);     // 少し遅れてついてくる＝なめらか
    vel += ((smooth - prev) - vel) * 0.1;
    if (!reduce) time += 0.008;
    draw();
    requestAnimationFrame(frame);
  }
  window.addEventListener('resize', resize);
  resize();

  /* ---------- 最初の演出 ---------- */
  var tl;
  function showFinal(){
    spots.forEach(function(s){ place(s); gsap.set(s.sel,{opacity:peak[s.sel],scale:1}); });
    gsap.set('.ln',{opacity:1,y:0,filter:'blur(0px)'});
    gsap.set('#jp,#nav,#foot',{opacity:1});
    ribA.v = 1;
  }
  function play(){
    if (tl) tl.kill();
    spots.forEach(function(s){ gsap.killTweensOf(s.sel); });
    if (reduce){ showFinal(); return; }
    spots.forEach(function(s){ place(s); gsap.set(s.sel,{opacity:0,scale:.55,x:0,y:0}); });
    gsap.set('.ln',{opacity:0,y:28,filter:'blur(20px)'});
    gsap.set('#jp,#nav,#foot',{opacity:0});
    ribA.v = 0;

    tl = gsap.timeline();
    spots.forEach(function(s,i){
      tl.to(s.sel,{opacity:peak[s.sel],scale:1,duration:5,ease:'power2.out'},0.3+i*0.5);
    });
    tl.to(ribA,{v:1,duration:4.5,ease:'power2.out'},0.8);
    tl.to('.ln',{opacity:1,y:0,filter:'blur(0px)',duration:2.2,stagger:.45,ease:'power2.out'},1.2);
    tl.to('#jp',{opacity:1,duration:1.6},3.4);
    tl.to('#nav,#foot',{opacity:1,duration:1.4},4.2);
    tl.add(function(){
      spots.forEach(function(s,i){
        gsap.to(s.sel,{x:(i%2?1:-1)*(3+i)+'vmax',y:(i%2?-1:1)*(2+i)+'vmax',duration:7+i*1.3,repeat:-1,yoyo:true,ease:'sine.inOut'});
      });
    },5);
  }

  /* ---------- ついてくる光 ---------- */
  var glow = document.getElementById('glow');
  var gx = gsap.quickTo(glow,'x',{duration:.7,ease:'power3.out'});
  var gy = gsap.quickTo(glow,'y',{duration:.7,ease:'power3.out'});
  function follow(e){ gx(e.clientX); gy(e.clientY); gsap.to(glow,{opacity:1,duration:.6,overwrite:'auto'}); }
  if (!reduce){ window.addEventListener('pointermove',follow); window.addEventListener('pointerdown',follow); }

  document.getElementById('replay').addEventListener('click',play);
  play();
  requestAnimationFrame(frame);
})();
