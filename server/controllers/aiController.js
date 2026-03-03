const Surprise = require('../models/Surprise');
const QRCode   = require('qrcode');
const { nanoid } = require('nanoid');

const BASE_URL   = process.env.BASE_URL   || 'http://localhost:5000';
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3000';

// ─── HTML Template Generator ───────────────────────────────────────────────────
function buildHTML(data) {
  const {
    recipientName = 'My Love',
    senderName    = 'Someone Special',
    occasion      = 'Birthday',
    age           = '',
    letter        = '',
    timeline      = [],
    effects       = {},
    primaryColor  = '#f4a7b9',
    secondaryColor= '#e07a96',
    bgColor       = '#fffaf5',
    accentColor   = '#f0c070',
    theme         = 'rose',
  } = data;

  const ageLabel = age ? String(age) : '♡';

  // Build timeline HTML
  const timelineHTML = timeline.map((item, i) => {
    const isEven = i % 2 === 0;
    return `
    <div class="tl-item ${isEven ? 'tl-left' : 'tl-right'} reveal-item">
      <div class="tl-card">
        <div class="tl-photo-box">
          <div class="tl-photo-placeholder">
            <span style="font-size:28px">📷</span>
            <span>Your photo here</span>
          </div>
        </div>
        <div class="tl-year">${item.year}</div>
        <div class="tl-event">${item.event}</div>
        <p class="tl-desc">${item.description}</p>
      </div>
      <div class="tl-dot"></div>
      <div class="tl-spacer"></div>
    </div>`;
  }).join('');

  // Build effects JS
  const effectsJS = `
    ${effects.balloons ? `startBalloons('${primaryColor}');` : ''}
    ${effects.confetti ? `startConfetti();` : ''}
    ${effects.hearts   ? `startHearts('${primaryColor}');` : ''}
    ${effects.sparkles ? `startSparkles('${accentColor}');` : ''}
    ${effects.stars    ? `startStars();` : ''}
    ${effects.snow     ? `startSnow();` : ''}
    ${effects.fireworks? `startFireworks();` : ''}
  `;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1.0"/>
<title>Happy ${occasion}, ${recipientName}! 💖</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Lato:wght@300;400;600&display=swap" rel="stylesheet">
<style>
*,*::before,*::after{margin:0;padding:0;box-sizing:border-box}
:root{
  --primary:${primaryColor};
  --secondary:${secondaryColor};
  --bg:${bgColor};
  --accent:${accentColor};
  --text:#5a3e4b;
  --soft:#9b7a88;
  --white:#ffffff;
  --ff-script:'Great Vibes',cursive;
  --ff-serif:'Cormorant Garamond',serif;
  --ff-body:'Lato',sans-serif;
}
html{scroll-behavior:smooth}
body{font-family:var(--ff-body);background:var(--bg);color:var(--text);overflow-x:hidden}

/* ── Cursor ── */
.cursor{width:16px;height:16px;background:radial-gradient(circle,var(--primary),var(--secondary));border-radius:50%;position:fixed;pointer-events:none;z-index:9999;transform:translate(-50%,-50%);transition:transform .08s ease;mix-blend-mode:multiply}

/* ── Effects layer ── */
.fx{position:fixed;inset:0;pointer-events:none;z-index:9000;overflow:hidden}

/* ── SECTION 1 — Opening ── */
#opening{min-height:100vh;display:flex;align-items:center;justify-content:center;text-align:center;padding:40px 20px;position:relative;background:linear-gradient(160deg,#fff0f5 0%,#f7eeff 50%,#fff8ed 100%);overflow:hidden}
#particle-canvas{position:absolute;inset:0;pointer-events:none}
.opening-inner{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;gap:24px;animation:fadeUp 1.2s cubic-bezier(.4,0,.2,1) both}
@keyframes fadeUp{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:translateY(0)}}
.o-badge{font-size:11px;letter-spacing:3px;text-transform:uppercase;color:var(--secondary);background:rgba(244,167,185,.15);border:1px solid rgba(244,167,185,.4);padding:6px 20px;border-radius:50px}
.o-title{font-family:var(--ff-script);font-size:clamp(40px,10vw,88px);color:var(--secondary);line-height:1.15;text-shadow:0 4px 30px rgba(224,122,150,.2);animation:glow 3s ease-in-out infinite alternate}
@keyframes glow{from{text-shadow:0 4px 30px rgba(224,122,150,.2)}to{text-shadow:0 4px 60px rgba(224,122,150,.5)}}
.o-sub{font-family:var(--ff-serif);font-size:clamp(16px,3vw,22px);font-style:italic;color:var(--soft);max-width:440px;line-height:1.7}
.open-btn{background:linear-gradient(135deg,var(--primary),var(--secondary));color:#fff;border:none;padding:16px 48px;border-radius:60px;font-family:var(--ff-serif);font-size:19px;font-style:italic;cursor:pointer;box-shadow:0 10px 40px rgba(224,122,150,.35);transition:all .35s cubic-bezier(.4,0,.2,1);position:relative;overflow:hidden}
.open-btn::after{content:'';position:absolute;inset:0;background:linear-gradient(135deg,rgba(255,255,255,.25),transparent);border-radius:60px}
.open-btn:hover{transform:translateY(-3px) scale(1.04);box-shadow:0 18px 50px rgba(224,122,150,.5)}
.scroll-hint{font-size:12px;color:var(--soft);letter-spacing:1px;opacity:.7;animation:bob 2s ease-in-out infinite}
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(5px)}}

/* ── SECTION 2 — Timeline ── */
#timeline{background:linear-gradient(180deg,#fce8ef 0%,#f0e6f7 100%);padding:100px 20px;display:flex;flex-direction:column;align-items:center}
.sec-tag{font-size:11px;letter-spacing:3px;text-transform:uppercase;color:var(--secondary);margin-bottom:12px;opacity:.8}
.sec-title{font-family:var(--ff-script);font-size:clamp(34px,7vw,64px);color:var(--secondary);text-align:center;margin-bottom:70px;line-height:1.2}
.tl-wrap{width:100%;max-width:880px;position:relative;display:flex;flex-direction:column;gap:0}
.tl-wrap::before{content:'';position:absolute;left:50%;transform:translateX(-50%);top:0;bottom:0;width:2px;background:linear-gradient(180deg,var(--primary),var(--secondary));border-radius:2px}
.tl-item{display:flex;align-items:flex-start;gap:40px;margin-bottom:64px;position:relative}
.tl-right{flex-direction:row-reverse}
.tl-card{flex:1;background:rgba(255,255,255,.8);backdrop-filter:blur(12px);border:1px solid rgba(244,167,185,.25);border-radius:24px;padding:28px;box-shadow:0 8px 40px rgba(200,120,150,.1);transition:transform .3s,box-shadow .3s;opacity:0;transform:translateY(30px)}
.tl-card.visible{opacity:1;transform:translateY(0);transition:opacity .8s ease,transform .8s ease}
.tl-card:hover{transform:translateY(-4px);box-shadow:0 20px 60px rgba(200,120,150,.15)}
.tl-photo-box{width:100%;aspect-ratio:4/3;border-radius:14px;background:linear-gradient(135deg,#fce8ef,#f0e6f7);border:2px dashed rgba(224,122,150,.3);display:flex;align-items:center;justify-content:center;margin-bottom:18px;overflow:hidden}
.tl-photo-box img{width:100%;height:100%;object-fit:cover;border-radius:14px}
.tl-photo-placeholder{display:flex;flex-direction:column;align-items:center;gap:6px;color:var(--secondary);font-family:var(--ff-serif);font-size:13px;opacity:.55}
.tl-year{font-family:var(--ff-script);font-size:30px;color:var(--secondary);margin-bottom:4px}
.tl-event{font-family:var(--ff-serif);font-size:17px;color:var(--text);margin-bottom:10px}
.tl-desc{font-family:var(--ff-serif);font-size:14.5px;font-style:italic;color:var(--soft);line-height:1.85}
.tl-dot{position:absolute;left:50%;transform:translateX(-50%);top:28px;width:18px;height:18px;background:linear-gradient(135deg,var(--secondary),var(--primary));border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 4px rgba(224,122,150,.2);z-index:2;flex-shrink:0}
.tl-spacer{flex:1}

/* ── SECTION 3 — Letter ── */
#letter{background:linear-gradient(160deg,#f0e6f7 0%,#fdf3dc 100%);padding:100px 20px;display:flex;flex-direction:column;align-items:center}
.letter-wrap{max-width:680px;width:100%;background:#fff;border-radius:4px;box-shadow:0 2px 0 #e8d5bb,0 4px 0 #dfc8a8,0 30px 80px rgba(180,140,100,.15);position:relative;overflow:hidden;opacity:0;transform:translateY(40px);transition:opacity .9s ease,transform .9s ease}
.letter-wrap.visible{opacity:1;transform:translateY(0)}
.letter-wrap::before{content:'';position:absolute;inset:0;background-image:repeating-linear-gradient(transparent,transparent 27px,rgba(212,184,224,.18) 27px,rgba(212,184,224,.18) 28px);pointer-events:none}
.letter-head{background:linear-gradient(135deg,rgba(244,167,185,.12),rgba(212,184,224,.12));border-bottom:1px solid rgba(212,184,224,.3);padding:28px 44px;display:flex;align-items:center;gap:14px}
.letter-seal{font-size:36px;animation:sealPulse 2.5s ease-in-out infinite}
@keyframes sealPulse{0%,100%{transform:scale(1) rotate(-5deg)}50%{transform:scale(1.1) rotate(5deg)}}
.letter-title{font-family:var(--ff-script);font-size:36px;color:var(--secondary);line-height:1}
.letter-date{font-size:10px;letter-spacing:2px;color:var(--soft);margin-top:4px;text-transform:uppercase}
.letter-body{padding:40px 44px 52px;position:relative}
.letter-text{font-family:var(--ff-script);font-size:clamp(18px,2.6vw,23px);color:var(--text);line-height:2.1}
.letter-text p{margin-bottom:18px}
.letter-sign{text-align:right;margin-top:28px;font-family:var(--ff-script);font-size:30px;color:var(--secondary)}
.wax-seal{position:absolute;bottom:28px;left:44px;width:50px;height:50px;background:radial-gradient(circle at 38% 38%,#f9a8c9,var(--secondary));border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:20px;box-shadow:0 4px 14px rgba(224,122,150,.35);transform:rotate(-10deg)}

/* ── SECTION 4 — Cake ── */
#cake-section{background:linear-gradient(160deg,#fdf3dc 0%,#fff0f5 100%);padding:100px 20px;display:flex;flex-direction:column;align-items:center;text-align:center}
.cake-wrap{position:relative;width:220px;margin:40px auto 20px}
.cake{display:flex;flex-direction:column;align-items:center}
.candles-row{display:flex;gap:14px;margin-bottom:-2px;z-index:3;position:relative}
.candle{display:flex;flex-direction:column;align-items:center;position:relative}
.candle-body{width:14px;height:50px;border-radius:4px 4px 2px 2px;background:linear-gradient(180deg,#f4d6e8,#e8a8c8);position:relative;box-shadow:inset -2px 0 0 rgba(0,0,0,.08)}
.cb-gold{background:linear-gradient(180deg,#fdf0bc,var(--accent))}
.cb-lav{background:linear-gradient(180deg,#e8d8f8,#c8a8e8)}
.flame{width:14px;height:22px;background:radial-gradient(ellipse at 50% 80%,#fff176,#ffa726 50%,#ff6d00 80%,transparent);border-radius:50% 50% 35% 35%/60% 60% 40% 40%;margin-bottom:-2px;animation:flicker .4s ease-in-out infinite alternate;filter:drop-shadow(0 0 8px rgba(255,160,0,.8));transform-origin:bottom center}
@keyframes flicker{0%{transform:rotate(-3deg) scaleY(1)}50%{transform:rotate(2deg) scaleY(.95)}100%{transform:rotate(-2deg) scaleY(1.04)}}
.flame.out{animation:snuff .5s ease forwards}
@keyframes snuff{0%{transform:scaleY(1);opacity:1}60%{transform:scaleY(1.4) rotate(10deg);opacity:.6}100%{transform:scaleY(0);opacity:0;height:0}}
.smoke{width:4px;height:0;position:absolute;top:-10px;left:50%;transform:translateX(-50%);opacity:0;border-radius:50%}
.smoke.rising{animation:smokeUp 1.5s ease forwards}
@keyframes smokeUp{0%{height:0;opacity:.7}50%{height:28px;opacity:.4}100%{height:50px;opacity:0}}
.age-body{width:28px;height:60px}
.age-label{font-family:var(--ff-script);font-size:22px;color:#fff;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);pointer-events:none}
.age-flame{width:18px;height:26px}
.tier{border-radius:8px 8px 4px 4px;position:relative;overflow:hidden}
.tier::after{content:'';position:absolute;top:0;left:0;right:0;height:10px;border-radius:8px 8px 0 0;background:rgba(255,255,255,.4)}
.tier-1{width:120px;height:55px;background:linear-gradient(135deg,#fce8ef,var(--primary));border:2px solid rgba(244,167,185,.5);margin-top:-2px}
.tier-2{width:160px;height:60px;background:linear-gradient(135deg,#f0e6f7,#c8a8e8);border:2px solid rgba(212,184,224,.5);margin-top:-2px}
.tier-3{width:210px;height:65px;background:linear-gradient(135deg,#fdf3dc,var(--accent));border:2px solid rgba(240,192,112,.5);margin-top:-2px;border-radius:4px 4px 10px 10px}
.drip-row{display:flex;justify-content:space-around;width:100%;position:absolute;top:-1px}
.drip{width:12px;border-radius:0 0 50% 50%;background:rgba(255,255,255,.65)}
.tier-1 .drip,.tier-2 .drip{height:14px}
.tier-3 .drip{height:18px}
.dots-row{position:absolute;bottom:12px;left:0;right:0;display:flex;justify-content:space-evenly}
.dot{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.7)}
.cake-plate{width:230px;height:16px;background:linear-gradient(180deg,#e8d0c0,#d4b8a0);border-radius:50%;margin-top:0;box-shadow:0 6px 20px rgba(160,120,80,.2)}
.blow-btn{background:linear-gradient(135deg,var(--accent),#f0a050);color:#fff;border:none;padding:16px 48px;border-radius:60px;font-family:var(--ff-serif);font-size:18px;font-style:italic;cursor:pointer;box-shadow:0 10px 40px rgba(240,192,112,.4);transition:all .35s;margin-top:40px}
.blow-btn:hover{transform:translateY(-3px) scale(1.04);box-shadow:0 18px 50px rgba(240,192,112,.5)}
.blow-btn:disabled{opacity:.5;cursor:not-allowed;transform:none}
#bday-reveal{display:none;flex-direction:column;align-items:center;gap:14px;margin-top:32px}
#bday-reveal.show{display:flex;animation:pop .8s cubic-bezier(.4,0,.2,1) both}
@keyframes pop{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:scale(1)}}
.bday-text{font-family:var(--ff-script);font-size:clamp(36px,9vw,80px);background:linear-gradient(135deg,var(--secondary),#a29bfe,var(--accent));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;text-align:center;line-height:1.2;animation:hueShift 3s ease infinite alternate}
@keyframes hueShift{0%{filter:hue-rotate(0)}100%{filter:hue-rotate(30deg)}}
.bday-sub{font-family:var(--ff-serif);font-size:clamp(15px,3vw,20px);font-style:italic;color:var(--soft)}

/* ── Effects ── */
#fx-canvas{position:fixed;inset:0;pointer-events:none;z-index:9998;display:none}
#fx-canvas.active{display:block}
.balloon{position:fixed;border-radius:50%;pointer-events:none;z-index:9000;animation:balloonUp linear infinite}
.balloon::after{content:'';display:block;width:1px;height:36px;background:rgba(0,0,0,.2);margin:0 auto}
@keyframes balloonUp{0%{transform:translateY(110vh);opacity:0}5%{opacity:.9}95%{opacity:.9}100%{transform:translateY(-20vh);opacity:0}}
.heart-fx{position:fixed;pointer-events:none;z-index:9000;animation:heartUp linear infinite;font-size:22px}
@keyframes heartUp{0%{transform:translateY(110vh) scale(.8);opacity:0}8%{opacity:1}92%{opacity:1}100%{transform:translateY(-20vh) scale(1);opacity:0}}
.sparkle-fx{position:fixed;pointer-events:none;z-index:9000;animation:sparkPulse ease-in-out infinite}
@keyframes sparkPulse{0%,100%{opacity:0;transform:scale(.5)}50%{opacity:1;transform:scale(1.3)}}
.star-fx{position:fixed;pointer-events:none;z-index:9000;animation:starTwinkle ease-in-out infinite}
@keyframes starTwinkle{0%,100%{opacity:0;transform:scale(.5) rotate(0)}50%{opacity:1;transform:scale(1.2) rotate(180deg)}}
.snow-fx{position:fixed;pointer-events:none;z-index:9000;animation:snowFall linear infinite}
@keyframes snowFall{0%{transform:translateY(-20px) translateX(0)}50%{transform:translateY(50vh) translateX(15px)}100%{transform:translateY(110vh) translateX(-15px);opacity:0}}

/* ── Footer ── */
footer{background:linear-gradient(135deg,#fff0f5,#f7eeff);padding:60px 20px;text-align:center;border-top:1px solid rgba(244,167,185,.2)}
.footer-script{font-family:var(--ff-script);font-size:38px;color:var(--secondary);margin-bottom:8px}
.footer-text{font-family:var(--ff-serif);font-size:15px;font-style:italic;color:var(--soft)}
.footer-hearts{margin-top:20px;font-size:22px;letter-spacing:10px;animation:heartbeat 1.4s ease-in-out infinite}
@keyframes heartbeat{0%,100%{transform:scale(1)}14%{transform:scale(1.15)}28%{transform:scale(1)}42%{transform:scale(1.1)}70%{transform:scale(1)}}

/* ── Responsive ── */
@media(max-width:700px){
  .tl-wrap::before{left:18px;transform:none}
  .tl-item,.tl-right{flex-direction:column!important;padding-left:48px}
  .tl-dot{left:18px;transform:none;top:6px}
  .letter-head,.letter-body{padding:22px 24px}
  .wax-seal{display:none}
}
</style>
</head>
<body>

<div class="cursor" id="cursor"></div>
<canvas id="fx-canvas"></canvas>

<!-- ── SECTION 1: OPENING ── -->
<section id="opening">
  <canvas id="particle-canvas"></canvas>
  <div class="opening-inner">
    <div class="o-badge">✨ A Special Message Just For You</div>
    <h1 class="o-title">For The Most Special<br>Person In My Life 💖</h1>
    <p class="o-sub">Scroll down to discover something made entirely for you, <em>${recipientName}</em>.</p>
    <button class="open-btn" onclick="document.getElementById('timeline').scrollIntoView({behavior:'smooth'})">Open Your Surprise 🎁</button>
    <p class="scroll-hint">↓ keep scrolling ↓</p>
  </div>
</section>

<!-- ── SECTION 2: TIMELINE ── -->
<section id="timeline">
  <p class="sec-tag">Our Journey Together</p>
  <h2 class="sec-title">A Story Worth Telling 🌸</h2>
  <div class="tl-wrap">
    ${timelineHTML}
  </div>
</section>

<!-- ── SECTION 3: LETTER ── -->
<section id="letter">
  <p class="sec-tag reveal-item">Written From My Heart</p>
  <h2 class="sec-title reveal-item">A Letter For You 💌</h2>
  <div class="letter-wrap">
    <div class="letter-head">
      <div class="letter-seal">💌</div>
      <div>
        <div class="letter-title">A Letter From My Heart</div>
        <div class="letter-date">Happy ${occasion} · ${new Date().getFullYear()}</div>
      </div>
    </div>
    <div class="letter-body">
      <div class="letter-text">
        ${letter.split('\n').map(l => l.trim() ? `<p>${l}</p>` : '').join('')}
      </div>
      <div class="letter-sign">With all my love, ${senderName} 💕</div>
      <div class="wax-seal">💖</div>
    </div>
  </div>
</section>

<!-- ── SECTION 4: CAKE ── -->
<section id="cake-section">
  <p class="sec-tag">Make A Wish</p>
  <h2 class="sec-title">It's Celebration Time! 🎂</h2>
  <div class="cake-wrap">
    <div class="cake">
      <div class="candles-row" id="candles-row">
        <div class="candle">
          <div class="flame" id="f1"></div>
          <div class="smoke" id="s1"></div>
          <div class="candle-body cb-lav"></div>
        </div>
        <div class="candle" style="position:relative">
          <div class="flame age-flame" id="f0"></div>
          <div class="smoke" id="s0"></div>
          <div class="candle-body cb-gold age-body">
            <span class="age-label">${ageLabel}</span>
          </div>
        </div>
        <div class="candle">
          <div class="flame" id="f2"></div>
          <div class="smoke" id="s2"></div>
          <div class="candle-body"></div>
        </div>
      </div>
      <div class="tier tier-1">
        <div class="drip-row"><div class="drip"></div><div class="drip"></div><div class="drip"></div><div class="drip"></div><div class="drip"></div></div>
        <div class="dots-row"><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>
      </div>
      <div class="tier tier-2">
        <div class="drip-row"><div class="drip"></div><div class="drip"></div><div class="drip"></div><div class="drip"></div><div class="drip"></div><div class="drip"></div></div>
        <div class="dots-row"><div class="dot"></div><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>
      </div>
      <div class="tier tier-3">
        <div class="drip-row"><div class="drip"></div><div class="drip"></div><div class="drip"></div><div class="drip"></div><div class="drip"></div><div class="drip"></div><div class="drip"></div></div>
        <div class="dots-row"><div class="dot"></div><div class="dot"></div><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>
      </div>
      <div class="cake-plate"></div>
    </div>
  </div>
  <button class="blow-btn" id="blow-btn" onclick="blowCandles()">Blow The Candles 🎂</button>
  <div id="bday-reveal">
    <div class="bday-text">🎉 Happy ${occasion}, ${recipientName}! 💖 🎉</div>
    <p class="bday-sub">May every wish you make today come true. You deserve all the magic. ✨</p>
  </div>
</section>

<!-- ── FOOTER ── -->
<footer>
  <div class="footer-script">Forever Yours 💕</div>
  <p class="footer-text">Made with love by ${senderName}, just for you.</p>
  <div class="footer-hearts">💖 💕 💖</div>
</footer>

<script>
// ── Cursor
const cur = document.getElementById('cursor');
document.addEventListener('mousemove', e => { cur.style.left=e.clientX+'px'; cur.style.top=e.clientY+'px'; });

// ── Particles (opening)
(function(){
  const c=document.getElementById('particle-canvas'),ctx=c.getContext('2d');
  let W,H,pts;
  function resize(){W=c.width=c.offsetWidth;H=c.height=c.offsetHeight;}
  window.addEventListener('resize',()=>{resize();init();});
  resize();
  const SH=['💖','💕','✨','🌸','⭐','💫','🌷'];
  function rp(){return{x:Math.random()*W,y:Math.random()*H+H,size:12+Math.random()*16,shape:SH[Math.floor(Math.random()*SH.length)],vy:-(0.4+Math.random()*.7),vx:(Math.random()-.5)*.4,op:.5+Math.random()*.5,sw:Math.random()*Math.PI*2,swS:.01+Math.random()*.015};}
  function init(){pts=Array.from({length:26},rp);pts.forEach(p=>{p.y=Math.random()*H;});}
  init();
  function loop(){ctx.clearRect(0,0,W,H);pts.forEach(p=>{p.sw+=p.swS;p.x+=p.vx+Math.sin(p.sw)*.3;p.y+=p.vy;if(p.y<-40)Object.assign(p,rp(),{y:H+20});ctx.globalAlpha=p.op;ctx.font=p.size+'px serif';ctx.fillText(p.shape,p.x,p.y);});ctx.globalAlpha=1;requestAnimationFrame(loop);}
  loop();
})();

// ── Scroll reveal
const obs=new IntersectionObserver(entries=>{
  entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('visible');});
},{threshold:.12,rootMargin:'0px 0px -50px 0px'});
document.querySelectorAll('.tl-card,.letter-wrap').forEach(el=>obs.observe(el));

// ── Blow candles
function blowCandles(){
  document.getElementById('blow-btn').disabled=true;
  ['0','1','2'].forEach((n,i)=>setTimeout(()=>{
    document.getElementById('f'+n).classList.add('out');
    document.getElementById('s'+n).classList.add('rising');
  },i*200));
  playChime();
  setTimeout(()=>{
    document.getElementById('bday-reveal').classList.add('show');
    startConfettiBurst();
    document.getElementById('bday-reveal').scrollIntoView({behavior:'smooth',block:'center'});
  },900);
}

// ── Chime
function playChime(){
  try{
    const a=new(window.AudioContext||window.webkitAudioContext)();
    [523,659,784,1047].forEach((f,i)=>{
      const o=a.createOscillator(),g=a.createGain();
      o.connect(g);g.connect(a.destination);o.type='sine';o.frequency.value=f;
      const t=a.currentTime+i*.15;
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.25,t+.05);g.gain.exponentialRampToValueAtTime(.001,t+.55);
      o.start(t);o.stop(t+.6);
    });
  }catch(e){}
}

// ── Confetti burst (on blow)
function startConfettiBurst(){
  const c=document.getElementById('fx-canvas');
  c.classList.add('active');
  const ctx=c.getContext('2d');
  c.width=window.innerWidth;c.height=window.innerHeight;
  const cols=['${primaryColor}','${secondaryColor}','${accentColor}','#d4b8e0','#a8e0c8','#f9d0e0'];
  const ps=Array.from({length:130},()=>({x:Math.random()*c.width,y:-20-Math.random()*80,w:6+Math.random()*8,h:10+Math.random()*10,col:cols[Math.floor(Math.random()*cols.length)],rot:Math.random()*360,rv:(Math.random()-.5)*8,vy:2.5+Math.random()*3,vx:(Math.random()-.5)*2}));
  let fr=0;
  function draw(){ctx.clearRect(0,0,c.width,c.height);ps.forEach(p=>{p.y+=p.vy;p.x+=p.vx;p.rot+=p.rv;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot*Math.PI/180);ctx.fillStyle=p.col;ctx.globalAlpha=Math.max(0,1-(p.y/c.height)*.5);ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h);ctx.restore();});fr++;if(fr<300)requestAnimationFrame(draw);else{c.classList.remove('active');ctx.clearRect(0,0,c.width,c.height);}}
  draw();
}

// ── Effect functions
function startBalloons(color){
  const colors=[color,'#d4b8e0','#f0c070','#a8e6d0'];
  for(let i=0;i<12;i++){
    const b=document.createElement('div');
    b.className='balloon';
    const c=colors[i%colors.length];
    Object.assign(b.style,{left:Math.random()*90+5+'%',width:30+Math.random()*20+'px',height:40+Math.random()*22+'px',background:c,animationDuration:6+Math.random()*6+'s',animationDelay:Math.random()*8+'s',opacity:.85});
    document.body.appendChild(b);
  }
}
function startHearts(color){
  for(let i=0;i<14;i++){
    const h=document.createElement('div');
    h.className='heart-fx';h.textContent='💕';
    Object.assign(h.style,{left:Math.random()*90+5+'%',animationDuration:5+Math.random()*5+'s',animationDelay:Math.random()*7+'s',fontSize:18+Math.random()*18+'px'});
    document.body.appendChild(h);
  }
}
function startSparkles(color){
  for(let i=0;i<18;i++){
    const s=document.createElement('div');
    s.className='sparkle-fx';s.textContent='✨';
    Object.assign(s.style,{left:Math.random()*100+'%',top:Math.random()*100+'%',fontSize:14+Math.random()*16+'px',animationDuration:1.5+Math.random()*2+'s',animationDelay:Math.random()*4+'s'});
    document.body.appendChild(s);
  }
}
function startStars(){
  for(let i=0;i<16;i++){
    const s=document.createElement('div');
    s.className='star-fx';s.textContent='⭐';
    Object.assign(s.style,{left:Math.random()*100+'%',top:Math.random()*100+'%',fontSize:14+Math.random()*18+'px',animationDuration:2+Math.random()*4+'s',animationDelay:Math.random()*5+'s'});
    document.body.appendChild(s);
  }
}
function startSnow(){
  for(let i=0;i<28;i++){
    const s=document.createElement('div');
    s.className='snow-fx';s.textContent='❄️';
    Object.assign(s.style,{left:Math.random()*100+'%',fontSize:10+Math.random()*14+'px',animationDuration:6+Math.random()*8+'s',animationDelay:Math.random()*8+'s'});
    document.body.appendChild(s);
  }
}
function startFireworks(){
  // Simple fireworks via canvas overlay
  const c=document.getElementById('fx-canvas');
  c.classList.add('active');c.width=window.innerWidth;c.height=window.innerHeight;
  const ctx=c.getContext('2d');
  const particles=[];
  function burst(x,y){
    const cols=['${primaryColor}','${accentColor}','#a29bfe','${secondaryColor}','#fff'];
    for(let i=0;i<40;i++){
      const a=Math.random()*Math.PI*2,sp=2+Math.random()*6;
      particles.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,col:cols[Math.floor(Math.random()*cols.length)],life:1});
    }
  }
  let t=0;
  function loop(){
    ctx.fillStyle='rgba(0,0,0,.12)';ctx.fillRect(0,0,c.width,c.height);
    if(t%50===0)burst(Math.random()*c.width*.8+c.width*.1,Math.random()*c.height*.5+50);
    for(let i=particles.length-1;i>=0;i--){
      const p=particles[i];p.x+=p.vx;p.y+=p.vy;p.vy+=.06;p.life-=.02;
      if(p.life<=0){particles.splice(i,1);continue;}
      ctx.globalAlpha=p.life;ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(p.x,p.y,3,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=1;t++;
    if(t<400)requestAnimationFrame(loop);else{c.classList.remove('active');ctx.clearRect(0,0,c.width,c.height);}
  }
  loop();
}
function startConfetti(){
  // Ambient light confetti (always running)
  const c=document.getElementById('fx-canvas');
  c.classList.add('active');c.width=window.innerWidth;c.height=window.innerHeight;
  const ctx=c.getContext('2d');
  const cols=['${primaryColor}','${accentColor}','#d4b8e0','#f9d0e0'];
  const ps=Array.from({length:40},()=>({x:Math.random()*c.width,y:Math.random()*c.height,w:5+Math.random()*6,h:8+Math.random()*8,col:cols[Math.floor(Math.random()*cols.length)],rot:Math.random()*360,rv:(Math.random()-.5)*3,vy:.6+Math.random()*1.2,vx:(Math.random()-.5)*.8}));
  function draw(){ctx.clearRect(0,0,c.width,c.height);ps.forEach(p=>{p.y+=p.vy;p.x+=p.vx;p.rot+=p.rv;if(p.y>c.height+10)p.y=-10;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot*Math.PI/180);ctx.fillStyle=p.col;ctx.globalAlpha=.55;ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h);ctx.restore();});ctx.globalAlpha=1;requestAnimationFrame(draw);}
  draw();
}

// ── Start effects
${effectsJS}
</script>
</body>
</html>`;
}

// ─── POST /api/ai/chat  (rule-based chatbot) ───────────────────────────────────
const QUESTIONS = [
  { key: 'recipientName',  ask: "Hi! I'm Qwisha AI ✨\n\nLet's build something beautiful together! First — **what is the name of the person** this surprise is for?" },
  { key: 'senderName',     ask: (d) => `Lovely name! And what's **your name**, ${d.recipientName}? (So I can sign the letter for you)` },
  { key: 'occasion',       ask: (d) => `Got it! What's the **occasion**? (Birthday, Anniversary, Mother's Day, etc.)` },
  { key: 'age',            ask: (d) => `How **old is ${d.recipientName}** turning? (Type "skip" if you'd prefer not to show the age)` },
  { key: 'relationship',   ask: (d) => `Beautiful! What is ${d.recipientName} to you? (e.g. girlfriend, mom, wife, best friend…)` },
  { key: 'howMet',         ask: (d) => `When and how did you two meet? Give me a short story — even one sentence is perfect 🌸` },
  { key: 'memory1',        ask: (d) => `What's one special memory from your earliest time together? ✨` },
  { key: 'memory2',        ask: (d) => `And a memory from more recently — something that shows how your bond has grown? 💕` },
  { key: 'whatYouLove',    ask: (d) => `What do you love most about ${d.recipientName}? Be honest — this goes into the letter 💌` },
  { key: 'wishMessage',    ask: (d) => `What's your birthday wish or message for ${d.recipientName} this year?` },
  { key: 'effects',        ask: (d) => `Almost there! Choose your **effects** (type the numbers, e.g. "1 3 5"):\n\n1. 🎈 Balloons\n2. 🎊 Confetti\n3. ✨ Sparkles\n4. 💕 Hearts\n5. 🎆 Fireworks\n6. ⭐ Stars\n7. ❄️ Snow` },
  { key: 'theme',          ask: (d) => `Last one! Pick a **color theme**:\n\n1. 🌸 Rose Pink (romantic)\n2. 💜 Lavender Dream (magical)\n3. 🌟 Golden Warmth (warm & joyful)\n4. 🌿 Mint & Rose (fresh & soft)` },
];

const THEMES = {
  '1': { primaryColor:'#f4a7b9', secondaryColor:'#e07a96', bgColor:'#fff5f8', accentColor:'#f0c070' },
  '2': { primaryColor:'#c8a8e8', secondaryColor:'#9b72cf', bgColor:'#f7f0ff', accentColor:'#f4a7b9' },
  '3': { primaryColor:'#f0c070', secondaryColor:'#e07a40', bgColor:'#fffbf0', accentColor:'#f4a7b9' },
  '4': { primaryColor:'#a8d8b0', secondaryColor:'#5a9a6a', bgColor:'#f0fff4', accentColor:'#f4a7b9' },
};

function parseEffects(text) {
  const map = {'1':'balloons','2':'confetti','3':'sparkles','4':'hearts','5':'fireworks','6':'stars','7':'snow'};
  const effects = { balloons:false, confetti:false, sparkles:false, hearts:false, fireworks:false, stars:false, snow:false };
  const nums = text.match(/\d/g) || [];
  nums.forEach(n => { if(map[n]) effects[map[n]] = true; });
  // Default confetti + hearts if nothing picked
  if(!nums.length){ effects.confetti=true; effects.hearts=true; }
  return effects;
}

function buildLetter(d) {
  const rel = d.relationship || 'someone so special';
  return `My dearest ${d.recipientName},

I've been sitting here trying to find the right words, and honestly — no combination of them feels quite enough. But I'm going to try anyway, because you deserve every single one.

You came into my life and changed everything. ${d.howMet || ''} And from that moment, I knew you were someone extraordinary.

${d.memory1 ? `I still think about ${d.memory1} — one of those memories that just lives in my heart.` : ''}

${d.memory2 ? `And more recently, ${d.memory2}. It reminded me all over again how lucky I am.` : ''}

What I love most about you? ${d.whatYouLove || `The way you make everything better just by being you.`}

${d.wishMessage ? `On this special day, I want you to know: ${d.wishMessage}` : `On this special day, I want you to feel every bit as loved as you make me feel — every single day.`}

You are my favorite person, my comfort, my joy. Thank you for being you.

With all the love I have,`;
}

function buildTimeline(d) {
  const year = new Date().getFullYear();
  const timeline = [];

  if (d.howMet) {
    timeline.push({
      year: String(year - 3),
      event: 'When We First Met 💫',
      description: d.howMet
    });
  }

  if (d.memory1) {
    timeline.push({
      year: String(year - 2),
      event: 'Growing Closer 🌸',
      description: d.memory1
    });
  }

  if (d.memory2) {
    timeline.push({
      year: String(year - 1),
      event: 'Unbreakable Bond 💕',
      description: d.memory2
    });
  }

  timeline.push({
    year: String(year),
    event: 'Still Us ✨',
    description: d.whatYouLove
      ? `And today, I love you more than ever. ${d.whatYouLove}. That's what you are to me — everything.`
      : `And here we are. Every moment with you has been a gift. Here's to everything still ahead of us.`
  });

  return timeline;
}

exports.chat = async (req, res) => {
  try {
    const { message, stepIndex = 0, collected = {} } = req.body;

    // Save the answer to current question
    const currentQ = QUESTIONS[stepIndex];
    let updatedData = { ...collected };

    if (stepIndex > 0 && currentQ) {
      const val = message.trim();
      if (currentQ.key === 'age') {
        updatedData.age = val.toLowerCase() === 'skip' ? '' : val;
      } else {
        updatedData[currentQ.key] = val;
      }
    }

    const nextIndex = stepIndex + 1;

    // All questions answered — ready to generate
    if (nextIndex > QUESTIONS.length) {
      return res.json({
        reply: `Perfect! I have everything I need. ✨\n\nGenerating **${updatedData.recipientName}'s** surprise page now...`,
        stepIndex: nextIndex,
        collected: updatedData,
        readyToGenerate: true
      });
    }

    // Ask next question
    const nextQ = QUESTIONS[nextIndex - 1];
    const question = typeof nextQ.ask === 'function' ? nextQ.ask(updatedData) : nextQ.ask;

    res.json({
      reply: question,
      stepIndex: nextIndex,
      collected: updatedData,
      readyToGenerate: false
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── POST /api/ai/generate ─────────────────────────────────────────────────────
exports.generate = async (req, res) => {
  try {
    const { collected } = req.body;
    if (!collected) return res.status(400).json({ error: 'No data provided' });

    const themeKey = (collected.theme || '1').match(/\d/)?.[0] || '1';
    const themeColors = THEMES[themeKey] || THEMES['1'];
    const effects = parseEffects(collected.effects || '1 2');
    const letter  = buildLetter(collected);
    const timeline = buildTimeline(collected);

    const pageData = {
      recipientName:  collected.recipientName || 'My Love',
      senderName:     collected.senderName    || 'Someone Special',
      occasion:       collected.occasion      || 'Birthday',
      age:            collected.age           || '',
      letter,
      timeline,
      effects,
      ...themeColors,
    };

    const generatedHTML = buildHTML(pageData);

    const slug     = nanoid(10);
    const shareUrl = `${BASE_URL}/s/${slug}`;

    const qrCode = await QRCode.toDataURL(shareUrl, {
      width: 400, margin: 2,
      color: { dark: '#1a1a2e', light: '#ffffff' }
    });

    const surprise = new Surprise({
      userId:        req.user._id,
      slug, shareUrl, qrCode,
      title:         `Happy ${pageData.occasion}, ${pageData.recipientName}!`,
      recipientName: pageData.recipientName,
      occasion:      pageData.occasion,
      letter:        pageData.letter,
      effects,
      template:      { primaryColor: themeColors.primaryColor, secondaryColor: themeColors.secondaryColor, bgColor: themeColors.bgColor, accentColor: themeColors.accentColor },
      generatedHTML,
      chatHistory:   [],
      generatedBy:   'template'
    });

    await surprise.save();
    res.status(201).json({ surprise, shareUrl, qrCode, message: 'Page generated! 🎊' });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.regenerate = async (req, res) => {
  res.json({ message: 'Use the editor to make changes.' });
};
