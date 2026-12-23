import { Controller, Get, Header } from '@nestjs/common';

@Controller()
export class WebsiteController {
  @Get()
  @Header('Content-Type', 'text/html; charset=utf-8')
  @Header(
    'Content-Security-Policy',
    "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
  )
  home(): string {
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#101d3b">
  <meta name="description" content="DALMA is your professional AI creative and intelligence platform. Create, edit, research, learn and build in one place.">
  <title>DALMA — Your AI Creative Partner</title>
  <style>
    :root{color-scheme:light;--navy:#101d3b;--blue:#173f8a;--blue2:#2459b8;--green:#087f68;--gold:#d7aa4b;--cream:#f7f5ef;--ink:#17233d;--muted:#68738a;--line:#e6e8ed;--white:#fff}
    *{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--cream);color:var(--ink);font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;line-height:1.55}
    a{color:inherit;text-decoration:none}.shell{max-width:1160px;margin:auto;padding:0 28px}
    .topbar{height:78px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(16,29,59,.08)}
    .brand{display:flex;align-items:center;gap:12px;font-size:21px;font-weight:850;letter-spacing:3px;color:var(--navy)}
    .mark{width:38px;height:38px;border-radius:13px;background:linear-gradient(145deg,#2459b8,#101d3b);display:grid;place-items:center;color:white;font-weight:900;font-size:22px;box-shadow:0 7px 18px #173f8a35}
    .nav{display:flex;gap:28px;align-items:center;color:#4e5b73;font-size:14px;font-weight:600}.nav a:hover{color:var(--blue2)}
    .nav-cta,.button{display:inline-flex;align-items:center;justify-content:center;border-radius:12px;padding:12px 19px;background:var(--blue);color:white;font-weight:700;border:1px solid var(--blue);transition:.2s}
    .nav-cta:hover,.button:hover{background:var(--blue2);transform:translateY(-1px)}
    .hero{padding:84px 0 72px;display:grid;grid-template-columns:1.08fr .92fr;gap:55px;align-items:center}
    .eyebrow{display:inline-flex;align-items:center;gap:9px;color:var(--green);font-size:12px;font-weight:800;letter-spacing:1.8px;text-transform:uppercase}
    .dot{width:8px;height:8px;border-radius:50%;background:#17a884;box-shadow:0 0 0 5px #17a88418}
    h1{font-size:clamp(42px,5.5vw,68px);line-height:1.06;letter-spacing:-2.8px;margin:20px 0;color:var(--navy)}
    h1 span{color:var(--blue2)}.lead{font-size:18px;color:var(--muted);max-width:570px;margin:0 0 30px}
    .actions{display:flex;gap:13px;flex-wrap:wrap}.button.secondary{background:transparent;color:var(--navy);border-color:#cbd2df}.button.secondary:hover{background:#fff}
    .micro{font-size:12px;color:#7a8498;margin-top:18px}
    .visual{min-height:390px;border-radius:28px;background:radial-gradient(circle at 78% 20%,#315ca7 0,#1b3262 38%,#101d3b 78%);padding:30px;position:relative;overflow:hidden;box-shadow:0 28px 70px #101d3b2c}
    .visual:before,.visual:after{content:"";position:absolute;border:1px solid #ffffff20;border-radius:50%;width:330px;height:330px;right:-95px;top:-100px}.visual:after{width:230px;height:230px;right:-45px;top:-50px}
    .visual-head{color:#ffffff9c;font-size:11px;letter-spacing:2px;font-weight:700;position:relative;z-index:1}
    .glass{position:relative;z-index:1;margin-top:38px;border:1px solid #ffffff28;background:#ffffff12;backdrop-filter:blur(12px);border-radius:20px;padding:22px;color:white}
    .glass-title{font-size:20px;font-weight:750;margin-bottom:5px}.glass-sub{font-size:12px;color:#c6d2e9}
    .mini-grid{display:grid;grid-template-columns:1fr 1fr;gap:11px;margin-top:20px}
    .mini{border:1px solid #ffffff20;background:#ffffff0c;border-radius:13px;padding:13px}.mini-icon{font-size:19px}.mini strong{display:block;font-size:12px;margin-top:8px}.mini small{font-size:10px;color:#c6d2e9}
    .status{display:inline-flex;align-items:center;gap:7px;margin-top:17px;font-size:11px;color:#d6f8ed}
    .status:before{content:"";width:7px;height:7px;background:#39d4a3;border-radius:50%}
    .section{padding:64px 0}.section-head{text-align:center;max-width:650px;margin:0 auto 34px}.kicker{color:var(--green);font-size:11px;letter-spacing:1.7px;font-weight:800;text-transform:uppercase}
    h2{font-size:clamp(29px,3vw,40px);line-height:1.15;letter-spacing:-1.1px;color:var(--navy);margin:10px 0 12px}.section-head p{color:var(--muted);margin:0}
    .cards{display:grid;grid-template-columns:repeat(3,1fr);gap:17px}.card{background:var(--white);border:1px solid var(--line);border-radius:18px;padding:23px;min-height:180px;box-shadow:0 7px 22px #14264a08}
    .card-icon{width:43px;height:43px;border-radius:13px;background:#edf2fc;color:var(--blue);display:grid;place-items:center;font-size:21px}
    .card h3{font-size:16px;margin:15px 0 6px;color:var(--navy)}.card p{font-size:13px;color:var(--muted);margin:0}
    .band{margin:26px 0 76px;padding:36px;border-radius:23px;background:var(--navy);color:white;display:flex;align-items:center;justify-content:space-between;gap:24px}
    .band h2{color:white;font-size:27px;margin:0 0 7px}.band p{margin:0;color:#bdc9df;font-size:14px}.band .button{background:#0b8d73;border-color:#0b8d73;white-space:nowrap}
    footer{border-top:1px solid var(--line);padding:25px 0 32px;color:#7a8498;font-size:12px}.footer-row{display:flex;justify-content:space-between;gap:18px;flex-wrap:wrap}
    @media(max-width:800px){.nav a:not(.nav-cta){display:none}.hero{grid-template-columns:1fr;padding:58px 0 48px;gap:34px}.visual{min-height:350px}.cards{grid-template-columns:repeat(2,1fr)}.band{align-items:flex-start;flex-direction:column}}
    @media(max-width:520px){.shell{padding:0 19px}.topbar{height:68px}.brand{font-size:18px}.nav-cta{padding:10px 13px;font-size:12px}.hero{padding-top:48px}h1{letter-spacing:-1.8px}.lead{font-size:16px}.visual{padding:22px;min-height:330px}.cards{grid-template-columns:1fr}.section{padding:48px 0}.band{padding:26px}}
  </style>
</head>
<body>
  <header class="shell topbar">
    <a class="brand" href="/" aria-label="DALMA home"><span class="mark" aria-hidden="true">D</span><span>DALMA</span></a>
    <nav class="nav" aria-label="Main navigation">
      <a href="#platform">Platform</a><a href="#capabilities">Capabilities</a><a href="#about">About</a>
      <a class="nav-cta" href="#capabilities">Explore DALMA</a>
    </nav>
  </header>
  <main>
    <section class="shell hero" id="platform">
      <div>
        <div class="eyebrow"><span class="dot"></span> Professional AI platform</div>
        <h1>Your ideas.<br><span>Amplified by AI.</span></h1>
        <p class="lead">Create, edit, research, learn and build with one intelligent creative partner. DALMA brings powerful AI workflows together in a focused workspace.</p>
        <div class="actions"><a class="button" href="#capabilities">Discover the platform <span aria-hidden="true">&nbsp;→</span></a><a class="button secondary" href="/api/v1/health">Backend status</a></div>
        <p class="micro">One platform for creativity, knowledge and productivity.</p>
      </div>
      <div class="visual" aria-label="DALMA platform preview">
        <div class="visual-head">DALMA INTELLIGENCE STUDIO</div>
        <div class="glass">
          <div class="glass-title">Make something remarkable.</div>
          <div class="glass-sub">Your creative and intelligence workspace</div>
          <div class="mini-grid">
            <div class="mini"><span class="mini-icon">✦</span><strong>AI Creation</strong><small>Images, audio & video</small></div>
            <div class="mini"><span class="mini-icon">⌘</span><strong>AI Assistant</strong><small>Chat, research & coding</small></div>
            <div class="mini"><span class="mini-icon">▤</span><strong>Knowledge</strong><small>Documents & learning</small></div>
            <div class="mini"><span class="mini-icon">◈</span><strong>Projects</strong><small>Ideas into workflows</small></div>
          </div>
          <div class="status">DALMA platform preview</div>
        </div>
      </div>
    </section>
    <section class="section" id="capabilities">
      <div class="shell">
        <div class="section-head"><div class="kicker">One connected platform</div><h2>Everything you need to move ideas forward.</h2><p>DALMA is being built as a connected suite, with a secure foundation and a growing set of AI-powered tools.</p></div>
        <div class="cards">
          <article class="card"><div class="card-icon">✦</div><h3>Creative Studio</h3><p>Plan and create visual, audio and video content with consistent creative workflows.</p></article>
          <article class="card"><div class="card-icon">⌘</div><h3>AI Chat & Memory</h3><p>Work with an assistant designed to help you think, plan and keep useful context.</p></article>
          <article class="card"><div class="card-icon">⌕</div><h3>Research & Learning</h3><p>Explore topics, understand documents and support study with structured assistance.</p></article>
          <article class="card"><div class="card-icon">▤</div><h3>Documents & Coding</h3><p>Build, analyse and improve written work, technical projects and everyday documents.</p></article>
          <article class="card"><div class="card-icon">◈</div><h3>Projects & Characters</h3><p>Organise creative projects and preserve the details that make them coherent.</p></article>
          <article class="card"><div class="card-icon">↗</div><h3>Business Workspace</h3><p>Bring planning, spreadsheets and business productivity into one future workspace.</p></article>
        </div>
      </div>
    </section>
    <section class="shell" id="about">
      <div class="band"><div><h2>One platform. More possibilities.</h2><p>DALMA — Professional AI Creative & Intelligence Platform.</p></div><a class="button" href="/api/v1/health">Check platform status</a></div>
    </section>
  </main>
  <footer><div class="shell footer-row"><span>© 2026 DALMA. All rights reserved.</span><span>CREATE · EDIT · LEARN · GROW</span></div></footer>
</body>
</html>`;
  }
}
