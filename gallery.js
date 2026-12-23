(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 写真のデータ（ここを書き換えれば、題名や順番が変わる） ---------- */
  var photos = [
    {src:'images/dance-01.jpg', tag:'優勝',   title:"Lil' Old School Night Vol.2",     sub:'日本｜U-18 日本一の大会で、12歳で優勝',        pos:'50% 30%'},
    {src:'images/dance-02.jpg', tag:'優勝',   title:'The Notorious IBE 2018',          sub:'オランダ｜20周年記念大会で優勝',               pos:'45% 40%'},
    {src:'images/dance-03.jpg', tag:'優勝',   title:'Undscvrd × Up All Night',         sub:'アメリカ｜バトルで優勝',                       pos:'42% 40%'},
    {src:'images/dance-04.jpg', tag:'優勝',   title:'Style Elements Anniversary',      sub:'アメリカ｜3年連続で優勝（1年目）',                      pos:'46% 50%'},
    {src:'images/dance-05.jpg', tag:'優勝',   title:'Style Elements 25th Anniversary', sub:'アメリカ｜3年連続でチャンピオン（3年目）',              pos:'50% 40%'},
    {src:'images/dance-06.jpg', tag:'優勝',   title:'VSOF 2019',                       sub:'カナダ｜2つのジャンルで優勝、準優勝',            pos:'62% 30%'},
    {src:'images/dance-07.jpg', tag:'優勝',   title:'World of Dance',                  sub:'アメリカ｜世界大会（予選は世界各地）のオールスタイル部門で優勝',   pos:'50% 30%'},
    {src:'images/dance-08.jpg', tag:'優勝',   title:'Hip Hop International',           sub:'アメリカ｜世界大会（予選は世界各地）のロッキングバトルで優勝',             pos:'60% 40%'},
    {src:'images/dance-09.jpg', tag:'優勝',   title:'World Battles',                   sub:'アメリカ｜世界大会のロッキングバトルで優勝',             pos:'50% 40%'},
    {src:'images/dance-10.jpg', tag:'優勝',   title:'Taiwan Battle',                   sub:'台湾｜バトルで優勝',                           pos:'50% 50%'},
    {src:'images/dance-14.jpg', tag:'所属チーム', title:'1up',                         sub:'America｜カリフォルニア', pos:'50% 50%', full:true},
    {src:'images/dance-12.jpg', tag:'審査員', title:'Battle Dome Jrs',                 sub:'アメリカ｜バトルの審査員（2020年）',           pos:'50% 55%'},
    {src:'images/dance-13.jpg', tag:'審査員', title:'Crew Love Vol.2',                 sub:'アメリカ｜2対2フリースタイルバトルの審査員',   pos:'35% 60%'},
    {src:'images/dance-11.jpg', tag:'プロデュース', title:'Taiwan Team',               sub:'台湾｜共同プロデュース。台湾代表として世界大会へ', pos:'45% 50%'}
  ];

  var wrap = document.getElementById('ringWrap');
  var ring = document.getElementById('ring');
  if (!wrap || !ring) return;
  var N = photos.length, step = 360 / N;

  /* ---------- 写真カードを作る ---------- */
  var cards = photos.map(function(p, i){
    var d = document.createElement('div');
    d.className = 'card';
    if (p.full) d.classList.add('full');   // 写真を切らずに、全体を見せる
    var im = document.createElement('img');
    im.src = p.src; im.alt = p.title + ' ' + p.sub; im.loading = 'lazy'; im.draggable = false;
    im.style.objectPosition = p.pos;
    d.appendChild(im);
    if (p.tag){ var t = document.createElement('span'); t.className = 'tag'; t.textContent = p.tag; d.appendChild(t); }
    ring.appendChild(d);
    return d;
  });

  /* ---------- 大きさ：円の半径 R は、カードが重ならない長さで決める ---------- */
  var R = 450;
  function size(){
    var small = window.innerWidth < 600;
    var cw = small ? 150 : 230, ch = small ? 190 : 290;
    ring.style.setProperty('--cw', cw + 'px');
    ring.style.setProperty('--ch', ch + 'px');
    R = (cw / 2) / Math.tan(Math.PI / N) + (small ? 26 : 40);
    wrap.style.perspective = (small ? 1000 : 1500) + 'px';
    cards.forEach(function(c, i){ c.style.transform = 'rotateY(' + (i*step) + 'deg) translateZ(' + R + 'px)'; });
  }
  size();
  window.addEventListener('resize', size);

  /* ---------- 回転の状態 ---------- */
  var angle = 0, target = 0;        // 今の角度 / 行きたい角度
  var intro = reduce ? 0 : -140;    // 最初に見えたとき、くるっと回って登場
  var fade = reduce ? 1 : 0;
  var dragging = false, hover = false, visible = false, lastX = 0, moved = 0, idleUntil = 0;
  var shown = -1;

  var capTitle = document.getElementById('capTitle'), capSub = document.getElementById('capSub'), capNum = document.getElementById('capNum');
  function norm(a){ a = ((a % 360) + 540) % 360 - 180; return a; }   // -180〜180 にそろえる

  function render(){
    var a = angle + intro;
    ring.style.transform = 'translateZ(' + (-R) + 'px) rotateY(' + (-a) + 'deg)';
    var front = 0, best = 999;
    for (var i = 0; i < N; i++){
      var rel = Math.abs(norm(i*step - a));
      var f = (Math.cos(rel * Math.PI/180) + 1) / 2;          // 正面なら1、真後ろなら0
      cards[i].style.opacity = ((0.14 + 0.86*Math.pow(f, 1.6)) * fade).toFixed(3);
      cards[i].style.filter = f > .55 ? 'none' : 'blur(' + ((1 - f) * 2.2).toFixed(1) + 'px)';
      if (rel < best){ best = rel; front = i; }
    }
    if (front !== shown){
      shown = front;
      capTitle.textContent = photos[front].title;
      capSub.textContent = photos[front].sub;
      capNum.textContent = String(front + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0');
    }
  }

  function frame(now){
    // 見えていて、さわっていないときは、ゆっくり自動で回る
    if (!reduce && visible && !dragging && !hover && now > idleUntil) target += 0.045;
    angle += (target - angle) * (reduce ? 1 : 0.09);
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------- 画面に入ったら、くるっと回って登場 ---------- */
  var played = false;
  new IntersectionObserver(function(es){
    visible = es[0].isIntersecting;
    if (visible && !played){
      played = true;
      if (!reduce && window.gsap){
        var o = {i:-140, f:0};
        gsap.to(o, {i:0, f:1, duration:2.4, ease:'power3.out', onUpdate:function(){ intro = o.i; fade = o.f; }});
      } else { intro = 0; fade = 1; }
    }
  }, {threshold:.25}).observe(wrap);

  /* ---------- ドラッグ・スワイプ（指で横になぞる） ---------- */
  wrap.addEventListener('pointerdown', function(e){
    dragging = true; moved = 0; lastX = e.clientX; wrap.classList.add('drag');
  });
  window.addEventListener('pointermove', function(e){
    if (!dragging) return;
    var dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
    target -= dx * 0.32;                      // 0.32 を大きくすると、少しなぞるだけで大きく回る
  });
  function release(){
    if (!dragging) return;
    dragging = false; wrap.classList.remove('drag');
    idleUntil = performance.now() + 2500;
    target = Math.round(target / step) * step; // 近い写真がきれいに正面にくる
  }
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);

  /* ---------- 横スクロール（トラックパッドの横スワイプ） ---------- */
  wrap.addEventListener('wheel', function(e){
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)){
      e.preventDefault();                    // 横の動きだけ、ギャラリーで使う（縦はふつうにページが動く）
      target += e.deltaX * 0.2;
      idleUntil = performance.now() + 2500;
      clearTimeout(wrap._snap);
      wrap._snap = setTimeout(function(){ target = Math.round(target / step) * step; }, 160);
    }
  }, {passive:false});

  /* ---------- 矢印ボタン・キーボード ---------- */
  function go(n){
    target = Math.round(target / step) * step + n * step;
    idleUntil = performance.now() + 2500;
  }
  document.getElementById('ringPrev').addEventListener('click', function(){ go(-1); });
  document.getElementById('ringNext').addEventListener('click', function(){ go(1); });
  wrap.addEventListener('keydown', function(e){
    if (e.key === 'ArrowLeft'){ e.preventDefault(); go(-1); }
    if (e.key === 'ArrowRight'){ e.preventDefault(); go(1); }
  });
  wrap.addEventListener('mouseenter', function(){ hover = true; });
  wrap.addEventListener('mouseleave', function(){ hover = false; });

  /* ---------- 写真をタップ：正面のものは大きく表示、ほかのものは正面へ回す ---------- */
  var lb = document.getElementById('lb'), lbImg = document.getElementById('lbImg'), lbCap = document.getElementById('lbCap');
  cards.forEach(function(c, i){
    c.addEventListener('click', function(){
      if (moved > 6) return;                 // なぞったあとの「クリック」は無視
      var rel = norm(i*step - angle);
      if (Math.abs(rel) < step/2 + 1){
        lbImg.src = photos[i].src; lbImg.alt = photos[i].title;
        lbCap.textContent = photos[i].title + ' — ' + photos[i].sub;
        if (lb.showModal) lb.showModal();
      } else {
        target = angle + rel;                // いちばん近い回り方で、その写真を正面に
        idleUntil = performance.now() + 2500;
      }
    });
  });
  lb.addEventListener('click', function(){ lb.close(); });
})();
