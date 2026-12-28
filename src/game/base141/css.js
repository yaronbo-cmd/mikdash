/* ── b141 ── base141/css.js — the menu screens' look (nihul v8 §10 "תנועה ודופמין"): Brawl Stars' FEEL drawn anew, our colours and shapes.
 * Big chunky buttons with a dark outline and a bottom lip; a "spring" press (94% and back); slides between screens 180–260 ms (back from
 * the left, home from the right); reward reveals 500–900 ms, always with "דלג"; no fast flashing; "פחות תנועה" (.b41-less) cuts it all. */
export const CSS = `
.b41{--ink:#141026;--blue1:#3C7BEA;--blue2:#1B3E9A;--night:#0D1A44;--gold:#FFCF33;--gold2:#F29A12;--cream:#FFF6E2;--green:#46C35A;--red:#E8503A;
  position:fixed;inset:0;z-index:80;direction:rtl;font-family:Heebo,'Rubik','Segoe UI',system-ui,sans-serif;color:#fff;user-select:none;-webkit-user-select:none;
  -webkit-tap-highlight-color:transparent;overflow:hidden}
:where(.b41) *{box-sizing:border-box}
:where(.b41) button{font:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer}
.b41-bg{position:absolute;inset:0;background:radial-gradient(ellipse 46% 62% at 50% 56%,#5C9BFF 0%,#2E62D6 34%,#16348C 70%,#0B1638 100%)}
.b41-bg::after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.035) 0 22px,rgba(255,255,255,0) 22px 44px)}
.b41-rays{position:absolute;left:50%;top:56%;width:120vmax;height:120vmax;margin:-60vmax 0 0 -60vmax;pointer-events:none;
  background:repeating-conic-gradient(from 0deg,rgba(255,240,190,.10) 0 9deg,rgba(255,240,190,0) 9deg 22deg);animation:b41spin 60s linear infinite;
  -webkit-mask:radial-gradient(circle,#000 0,#000 18%,transparent 52%);mask:radial-gradient(circle,#000 0,#000 18%,transparent 52%)}
@keyframes b41spin{to{transform:rotate(360deg)}}
.b41-stage{position:absolute;left:50%;top:12%;width:min(44vw,48vh);height:84%;transform:translateX(-50%)}
.b41-stage canvas{width:100%;height:100%;display:block}
.b41-t{font-weight:900;letter-spacing:.2px;text-shadow:0 2px 0 var(--ink),0 0 1px var(--ink),1.5px 0 0 var(--ink),-1.5px 0 0 var(--ink),0 -1.5px 0 var(--ink)}
/* the chunky button: outline, bottom lip, spring */
.b41-btn{position:relative;display:flex;align-items:center;justify-content:center;gap:6px;border:3px solid var(--ink)!important;border-radius:14px;
  background:linear-gradient(#5D97FF,#2C5FD0)!important;box-shadow:0 5px 0 var(--ink),inset 0 2px 0 rgba(255,255,255,.35);
  transition:transform .12s cubic-bezier(.3,1.6,.5,1),filter .12s;min-height:44px;padding:4px 10px!important}
.b41-btn:active,.b41-btn.b41-press{transform:translateY(2px) scale(.94);box-shadow:0 3px 0 var(--ink),inset 0 2px 0 rgba(255,255,255,.35)}
.b41-btn.y{background:linear-gradient(#FFE266,#FFB21C)!important;color:var(--ink)}
.b41-btn.g{background:linear-gradient(#7EE07A,#2FA544)!important}
.b41-btn.w{background:linear-gradient(#FFFFFF,#DCE6F7)!important;color:var(--ink)}
.b41-btn.p{background:linear-gradient(#C98BFF,#7B3FD3)!important}
.b41-btn.dis{filter:saturate(.25) brightness(.85)}
.b41-btn .b41-dot{direction:ltr;position:absolute;top:-9px;left:-9px;min-width:22px;height:22px;border-radius:11px;background:var(--red);border:2.5px solid var(--ink);
  font:900 12px/17px Heebo,system-ui;color:#fff;text-align:center;padding:0 4px;animation:b41pop .35s cubic-bezier(.3,1.8,.5,1)}
@keyframes b41pop{from{transform:scale(0)}to{transform:scale(1)}}
.b41-ico{width:30px;height:30px;flex:none;display:block}
/* the home screen */
.b41-top{position:absolute;top:8px;left:10px;right:10px;display:flex;direction:ltr;align-items:flex-start;gap:8px;pointer-events:none}
.b41-top>*{pointer-events:auto;direction:rtl}
.b41-card{display:flex;align-items:center;gap:8px;padding:4px 12px 4px 6px!important;border-radius:16px;min-width:190px;background:linear-gradient(#2A4FB8,#183482)!important}
.b41-av{width:46px;height:46px;border-radius:12px;border:3px solid var(--ink);background:radial-gradient(circle at 50% 35%,#FFE7B8,#E4A866);position:relative;overflow:hidden;flex:none}
.b41-av canvas{width:100%;height:100%}
.b41-frame1{box-shadow:0 0 0 3px #7FD0FF}.b41-frame2{box-shadow:0 0 0 3px #D8DDE6,0 0 8px #fff}.b41-frame3{box-shadow:0 0 0 3px var(--gold),0 0 12px var(--gold)}
.b41-card b{display:block;font-size:15px;line-height:1.1}.b41-card small{display:block;font-size:11.5px;opacity:.92;font-weight:700}
.b41-bar{display:block;height:9px;border-radius:5px;background:#0C1A4A;border:2px solid var(--ink);overflow:hidden;margin-top:3px;width:120px}
.b41-bar i{display:block;height:100%;background:linear-gradient(90deg,#7FE36C,#2FBF45);border-radius:3px;transition:width .6s cubic-bezier(.2,1.2,.4,1)}
.b41-purse{display:flex;gap:6px;margin-inline-start:auto;margin-inline-end:auto}
.b41-res{display:flex;align-items:center;gap:5px;height:34px;padding:0 12px 0 6px;border-radius:17px;background:rgba(8,14,40,.72);border:2.5px solid var(--ink);font:900 15px Heebo,system-ui;color:#fff;white-space:nowrap}
.b41-res svg{width:24px;height:24px;flex:none}
.b41-res.pop{animation:b41bump .4s cubic-bezier(.3,1.8,.5,1)}
@keyframes b41bump{40%{transform:scale(1.22)}100%{transform:scale(1)}}
.b41-res small{font-size:11px;opacity:.85;font-weight:700}
.b41-menu{width:48px;height:48px;border-radius:14px}
.b41-col{position:absolute;top:74px;bottom:96px;display:flex;flex-direction:column;gap:12px;justify-content:center}
.b41-col.l{left:12px}.b41-col.r{right:12px}
/* ── ichud ── (build 166: one home for every part — a column with more than 4 buttons wraps inward into a second column of smaller tiles, never under the bottom row) */
.b41-col.many{flex-wrap:wrap;gap:8px;align-content:flex-start;justify-content:flex-start}.b41-col.l.many{direction:ltr}.b41-col.r.many{direction:rtl}.b41-col.many>*{direction:rtl}
.b41-col.many .b41-tile{width:86px;height:58px;font-size:12px}.b41-col.many .b41-tile .b41-ico{width:26px;height:26px}
.b41-col.s2 .b41-tile{width:86px;height:58px;font-size:12px;opacity:.9;background:linear-gradient(#36549E,#22397A)!important}.b41-col.s2 .b41-tile .b41-ico{width:26px;height:26px}
.b41-tile{width:100px;height:68px;flex-direction:column;gap:1px;font:900 13px/1.05 Heebo,system-ui;border-radius:16px;white-space:nowrap}
.b41-tile .b41-ico{width:32px;height:32px}
.b41-tile.lock{background:linear-gradient(#7C86A6,#4A5374)!important}
.b41-dlg h3 svg,.b41-dlg .b41-lk{width:26px;height:26px;vertical-align:-5px;display:inline-block}
@media (max-height:480px){body .b41-home{top:64px;right:9px}.b41-top .n150-m~.n150-m{display:none}.b41-top .b41-menu,.b41-top .b41-card{flex:none}.b41-top .b41-pb{min-width:0;overflow:hidden}}
.b41-osef .stg .prev{z-index:2;text-align:right;pointer-events:none}
@media (max-height:480px){.b41-osef .stg canvas{top:44px;height:calc(100% - 98px)}.b41-osef .stg .prev{top:4px;text-align:center}.b41-osef .stg .prev br+small{display:none}.b41-homeL .b41-name{bottom:auto;top:58px}.b41-homeL .b41-name b{font-size:16px;display:inline;margin-inline-end:8px}.b41-homeL .b41-stage{top:76px!important;height:calc(100% - 84px)}}
.b41-tile .b41-lk{position:absolute;bottom:-7px;right:-6px;width:22px;height:22px}
.b41-name{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);text-align:center;pointer-events:none}
.b41-name b{font-size:20px;display:block}.b41-name small{font-size:13px;font-weight:800;color:var(--gold)}
.b41-go{position:absolute;right:14px;bottom:12px;display:flex;align-items:stretch;gap:8px}
.b41-next{display:flex;flex-direction:column;justify-content:center;min-width:170px;padding:4px 12px!important;border-radius:14px;background:linear-gradient(#2A4FB8,#183482)!important;text-align:right}
.b41-next small{font-size:11px;font-weight:800;color:#BFD6FF}.b41-next b{font-size:15px}
.b41-next{position:relative;border:3px solid var(--gold,#FFC93C)!important}.b41-arw{position:absolute;left:-11px;top:50%;margin-top:-10px;font-style:normal;font-size:16px;line-height:20px;color:#FFC93C;text-shadow:0 1px 0 #000}
.b41-tile[data-new]{animation:b41newg 1.1s ease-in-out 5;box-shadow:0 0 18px 5px #FFE066}.b41-tile[data-new]::after{content:'חדש!';position:absolute;top:-8px;right:-6px;background:#46C35A;color:#fff;font-size:11px;font-weight:900;padding:1px 6px;border-radius:9px;border:2px solid #10351A}
@keyframes b41newg{50%{transform:scale(1.1);box-shadow:0 0 26px 9px #FFE066}}
.b41-work{min-width:190px;height:76px;font:900 30px Heebo,system-ui;border-radius:20px}
.b41-work::before{content:'';position:absolute;inset:-14px;border-radius:30px;background:radial-gradient(closest-side,rgba(255,226,102,.55),rgba(255,226,102,0));z-index:-1;pointer-events:none}
.b41-work.pulse{animation:b41pulse 1.6s ease-in-out infinite}
@keyframes b41pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
.b41-back{position:absolute;left:10px;bottom:12px}
/* the screens over the home */
.b41-scr{position:absolute;inset:0;background:linear-gradient(160deg,#2B5FD3,#142D78 60%,#0C1A4A);transform:translateX(-102%);transition:transform .22s cubic-bezier(.25,.9,.3,1)}
.b41-scr.on{transform:none}
.b41-scr.out{transform:translateX(102%)}
.b41-head{position:absolute;top:0;left:0;right:0;height:58px;display:flex;align-items:center;gap:10px;padding:0 10px;background:rgba(6,12,36,.45);border-bottom:3px solid var(--ink)}
.b41-head h2{margin:0;font-size:22px}
.b41-head .sp{flex:1}
.b41-x{width:46px;height:42px;font:900 22px Heebo,system-ui}
.b41-body{position:absolute;top:58px;left:0;right:0;bottom:0;overflow:auto;padding:12px 14px 20px;-webkit-overflow-scrolling:touch}
.b41-tabs{display:flex;gap:6px}
.b41-tab{height:38px;padding:0 14px!important;font:900 14px Heebo,system-ui;border-radius:12px;min-height:0;background:linear-gradient(#3B5FB5,#22397A)!important}
.b41-tab.on{background:linear-gradient(#FFE266,#FFB21C)!important;color:var(--ink)}
.b41-rows{display:flex;flex-direction:column;gap:8px}
.b41-row{display:flex;align-items:center;gap:10px;min-height:56px;padding:6px 12px!important;border-radius:14px;background:linear-gradient(#3C69D0,#2A4FA8)!important;border:3px solid var(--ink)!important;box-shadow:0 4px 0 var(--ink);text-align:right;width:100%}
.b41-row.me{background:linear-gradient(#FFE266,#FFB21C)!important;color:var(--ink)}
.b41-row .n{font:900 20px Heebo,system-ui;width:30px;text-align:center}
.b41-row .tx{flex:1;min-width:0}.b41-row .tx b{display:block;font-size:16px}.b41-row .tx small{display:block;font-size:12.5px;opacity:.9;font-weight:700}
.b41-row .st{font-size:17px;color:var(--gold);letter-spacing:1px;text-shadow:0 1px 0 var(--ink)}
.b41-row.me .st{color:#8A4A00}
.b41-note{background:rgba(6,12,36,.5);border:2.5px dashed rgba(255,255,255,.4);border-radius:14px;padding:14px;font-weight:700;font-size:14.5px;line-height:1.5}
/* the collection */
.b41-osef{position:absolute;top:58px;bottom:0;left:0;right:0;display:flex;direction:ltr}.b41-osef>*{direction:rtl}
.b41-osef .stg{width:40%;position:relative;background:radial-gradient(ellipse at 50% 60%,#5C9BFF,#1D3E9A 70%)}
.b41-osef .stg canvas{position:absolute;inset:0 0 54px 0;width:100%;height:calc(100% - 54px)}
.b41-osef .act{position:absolute;bottom:8px;left:8px;right:8px;display:flex;gap:6px;justify-content:center}
.b41-osef .act .b41-btn{min-width:120px;font:900 16px Heebo,system-ui}
.b41-osef .prev{position:absolute;top:8px;left:8px;right:8px;text-align:center;font-size:13px;font-weight:800}
.b41-osef .grid{width:60%;overflow:auto;padding:8px 10px 16px}
.b41-fl{display:flex;gap:6px;align-items:center;margin:6px 0 8px;flex-wrap:wrap}
.b41-fl .b41-tab{height:32px;font-size:13px}
.b41-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(86px,1fr));gap:9px}
.b41-it{position:relative;height:102px;border-radius:12px;border:3px solid var(--ink)!important;box-shadow:0 4px 0 var(--ink);background:linear-gradient(#FFFFFF,var(--rt,#B9CBEF))!important;color:var(--ink);
  display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:4px!important;font:800 11px/1.1 Heebo,system-ui;text-align:center;overflow:hidden;transition:transform .12s cubic-bezier(.3,1.6,.5,1)}
.b41-it:active{transform:scale(.94)}
.b41-it .rb{position:absolute;inset:0;border-radius:9px;border:4px solid var(--rc);pointer-events:none}
.b41-it .sym{position:absolute;top:3px;right:5px;font-size:12px;color:var(--rc);text-shadow:0 0 2px #fff}
.b41-it svg.pic{width:50px;height:50px;margin-bottom:1px;flex:none}.b41-it>span:last-child{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.b41-it.lk{background:linear-gradient(#4B5577,#2B3352)!important;color:#C9D3EE}
.b41-it.lk svg.pic{filter:brightness(0) opacity(.55)}
.b41-it .lock{position:absolute;top:24px;left:50%;width:26px;height:26px;margin-left:-13px}
.b41-it.ex:not(.lk){box-shadow:0 4px 0 var(--ink),0 0 14px 2px var(--rc);animation:b41glow 2.4s ease-in-out infinite}
@keyframes b41glow{50%{box-shadow:0 4px 0 var(--ink),0 0 22px 5px var(--rc)}}
.b41-it.sel{outline:4px solid var(--gold);outline-offset:1px}
.b41-it .new{position:absolute;top:-6px;left:-6px;width:16px;height:16px;border-radius:8px;background:var(--red);border:2.5px solid var(--ink)}
.b41-it .on{position:absolute;top:3px;left:4px;font-size:10.5px;background:var(--green);color:#fff;border-radius:6px;padding:0 4px;border:1.5px solid var(--ink)}
.b41-lv{display:flex;align-items:center;gap:8px;font-weight:900;font-size:14px}
.b41-lv .b41-bar{width:140px;height:12px}
.b41-only{display:inline-block;background:var(--red);color:#fff;border:2px solid var(--ink);border-radius:8px;padding:0 8px;font-size:12px;margin-bottom:2px}
.b41-offer{height:118px}.b41-offer .nm{font-size:11px}.b41-offer .pr{display:flex;align-items:center;gap:2px;font:900 14px Heebo,system-ui;margin-top:2px}
.b41-shop .b41-row{flex-wrap:wrap;row-gap:6px}.b41-shop .b41-row .tx{min-width:140px}.b41-shop .b41-row .b41-btn{font-size:13px;padding:2px 8px!important}
.b41-it .nx{position:absolute;top:3px;left:4px;font-size:10px;font-weight:900;background:var(--gold);color:var(--ink);border-radius:6px;padding:0 4px;border:1.5px solid var(--ink);animation:b41pulse 1.4s ease-in-out infinite}
.b41-why{display:flex;flex-direction:column;gap:6px;text-align:right;font-weight:800;font-size:14.5px;margin:4px 0 12px;background:rgba(6,12,36,.35);border-radius:12px;padding:8px 12px}
.b41-res[data-r]{cursor:pointer;min-height:40px}
.b41-lnk{text-decoration:underline;cursor:pointer;color:var(--gold);white-space:nowrap}
.b41-pips{display:inline-flex;gap:3px;margin-inline-start:4px;vertical-align:middle}
.b41-pips i{width:9px;height:9px;border-radius:50%;background:#26305A;border:1.5px solid var(--ink)}
.b41-pips i.on{background:radial-gradient(circle at 35% 35%,#FFF2B0,var(--gold) 60%,#C98A00);box-shadow:0 0 5px var(--gold)}
.b41-pips.big i{width:26px;height:26px;border-width:3px}.b41-pips.big{gap:8px;margin:6px 0 10px}
.b41-row.gold{background:linear-gradient(#FFE266,#E6A21A)!important;color:var(--ink)}.b41-row.gold .st{color:#8A4A00}
.b41-badges{display:flex;gap:8px;flex-wrap:wrap}
.b41-bdg{display:flex;flex-direction:column;align-items:center;width:84px;padding:4px;border-radius:12px;border:3px solid var(--ink);background:linear-gradient(#fff,var(--rt));box-shadow:0 3px 0 var(--ink),inset 0 0 0 3px var(--rc);color:var(--ink);font-size:11px;text-align:center;line-height:1.1}
.b41-bdg svg.pic{width:42px;height:42px}
.b41-hl{display:flex;gap:8px}.b41-hl span{flex:1;display:flex;flex-direction:column;align-items:center;background:rgba(6,12,36,.45);border:2.5px solid var(--ink);border-radius:12px;padding:4px}
.b41-hl b{font:900 20px Heebo,system-ui;color:var(--gold)}.b41-hl small{font-size:11.5px;font-weight:800}
.b41-lvup{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%) rotate(-3deg);z-index:4;font-size:38px;padding:12px 28px;border-radius:20px;border:4px solid var(--ink);background:linear-gradient(#7EE07A,#2FA544);box-shadow:0 6px 0 var(--ink),0 0 40px #7EE07A;text-align:center;animation:b41pop .4s cubic-bezier(.3,1.8,.5,1);transition:opacity .35s,transform .35s;white-space:nowrap}
.b41-lvup small{display:block;font-size:14px;font-weight:800}
.b41-lvup.out{opacity:0;transform:translate(-50%,-80%) rotate(-3deg)}
.b41-sum .res{position:relative}
/* the summary */
.b41-sum{position:absolute;inset:0;display:flex;align-items:stretch;direction:ltr;background:radial-gradient(ellipse at 30% 50%,#4F8CFF,#163A9A 60%,#0B1638)}
.b41-sum .stg{width:34%;position:relative}
.b41-sum .stg canvas{position:absolute;inset:0;width:100%;height:100%}
.b41-sum .res{direction:rtl;flex:1;display:flex;flex-direction:column;justify-content:center;gap:8px;padding:12px 16px 12px 18px}
.b41-sum h1{margin:0;font-size:30px;line-height:1}
.b41-sum .stars{font-size:38px;letter-spacing:4px;color:#3A4C80;line-height:1}
.b41-sum .stars i{font-style:normal;display:inline-block;transform:scale(0)}
.b41-sum .stars i.on{color:var(--gold);text-shadow:0 3px 0 var(--ink),0 0 14px #FFE07A;animation:b41star .45s cubic-bezier(.3,1.8,.5,1) forwards}
.b41-sum .stars i.off{animation:b41star .3s ease forwards}
@keyframes b41star{0%{transform:scale(0) rotate(-40deg)}100%{transform:scale(1) rotate(0)}}
.b41-sum .big{font:900 44px Heebo,system-ui;color:var(--gold);line-height:1}
.b41-sum .lines{display:grid;grid-template-columns:1fr auto;gap:3px 14px;font-weight:800;font-size:15px;max-width:440px;background:rgba(6,12,36,.42);border:2.5px solid var(--ink);border-radius:12px;padding:8px 12px}
.b41-sum .lines .g{color:var(--gold)}
.b41-sum .btns{display:flex;gap:10px;margin-top:6px}
.b41-sum .btns .b41-btn{min-width:118px;height:52px;font:900 18px Heebo,system-ui}
.b41-sum .btns .b41-btn.big2{min-width:200px;height:60px;font-size:22px}
.b41-sum .btns .b41-btn.sm{min-width:0;height:44px;font-size:14px;align-self:center}
.b41-sum .btns .b41-btn.sm svg{width:22px;height:22px}
.b41-best{display:inline-block;background:var(--red);border:2.5px solid var(--ink);border-radius:10px;padding:1px 9px;font:900 15px Heebo,system-ui;transform:rotate(-4deg);animation:b41pop .4s cubic-bezier(.3,1.8,.5,1)}
/* the unlock ceremony */
.b41-cer{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:radial-gradient(circle,rgba(255,226,120,.5),rgba(10,16,50,.94) 60%)}
.b41-cer .pk{position:relative;width:170px;height:170px;border-radius:26px;border:4px solid var(--ink);background:linear-gradient(#EAF1FF,#B9CBEF);display:flex;align-items:center;justify-content:center;box-shadow:0 6px 0 var(--ink),0 0 40px var(--rc)}
.b41-cer .pk svg.pic{width:110px;height:110px;filter:brightness(0) opacity(.6);transition:filter .5s}
.b41-cer.open .pk svg.pic{filter:none}
.b41-cer .pk .lock{position:absolute;width:70px;height:70px;transition:transform .5s cubic-bezier(.5,-0.4,.7,1.4),opacity .5s}
.b41-cer.shake .pk{animation:b41shake .5s linear}
.b41-cer .pk{cursor:pointer;padding:0!important}
.b41-cer .pk.hit{animation:b41hit .32s linear}
@keyframes b41hit{20%{transform:rotate(calc(-4deg * var(--sh,1))) scale(1.04)}40%{transform:rotate(calc(4deg * var(--sh,1)))}60%{transform:rotate(calc(-3deg * var(--sh,1)))}100%{transform:none}}
.b41-cer .crk{position:absolute;inset:0;pointer-events:none;opacity:0;background:linear-gradient(60deg,transparent 47%,#fff 48%,transparent 50%),linear-gradient(-35deg,transparent 54%,#fff 55%,transparent 57%)}
.b41-cer.c1 .crk{opacity:.55}.b41-cer.c2 .crk{opacity:1;background:linear-gradient(60deg,transparent 47%,#fff 48%,transparent 50%),linear-gradient(-35deg,transparent 54%,#fff 55%,transparent 57%),linear-gradient(10deg,transparent 30%,#fff 31%,transparent 33%)}
.b41-cer.c1 .pk{box-shadow:0 6px 0 var(--ink),0 0 60px var(--rc)}.b41-cer.c2 .pk{box-shadow:0 6px 0 var(--ink),0 0 90px 10px var(--rc)}
.b41-cer.open .crk{opacity:0}
.b41-cer .hint{font-size:20px;color:var(--gold);min-height:26px;animation:b41pulse 1.2s ease-in-out infinite}
.b41-cer.open .pk .lock{transform:translateY(90px) rotate(70deg) scale(.6);opacity:0}
@keyframes b41shake{20%{transform:rotate(-6deg)}40%{transform:rotate(6deg)}60%{transform:rotate(-4deg)}80%{transform:rotate(3deg)}}
.b41-cer .flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}
.b41-cer.open .flash{animation:b41flash .5s ease-out}
@keyframes b41flash{0%{opacity:.75}100%{opacity:0}}
.b41-cer h3{margin:0;font-size:26px}.b41-cer p{margin:0;font-weight:800;font-size:14px;color:#D8E6FF}
.b41-cer .rar{font-weight:900;padding:2px 12px;border-radius:10px;border:2.5px solid var(--ink);background:var(--rc);color:#fff}
.b41-cer .row{display:flex;gap:10px}
.b41-skip{position:absolute;top:10px;left:12px;opacity:.85;z-index:4;height:38px!important;min-height:0;font:900 14px Heebo,system-ui}
.b41-fw{position:absolute;width:8px;height:8px;border-radius:4px;pointer-events:none;animation:b41fw .9s ease-out forwards}
@keyframes b41fw{0%{transform:translate(0,0) scale(1);opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(.3);opacity:0}}
.b41-fly{position:fixed;z-index:95;width:30px;height:30px;pointer-events:none;transition:transform .7s cubic-bezier(.4,-0.3,.6,1),opacity .7s}
/* the dialog (buy: price, קנה / לא עכשיו — never one touch) */
.b41-dlg{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;background:rgba(6,10,30,.6)}
.b41-dlg>div{min-width:300px;max-width:440px;border-radius:18px;border:3px solid var(--ink);background:linear-gradient(#3C69D0,#1E3F94);box-shadow:0 6px 0 var(--ink);padding:16px;text-align:center;animation:b41pop .25s cubic-bezier(.3,1.6,.5,1)}
.b41-dlg h3{margin:0 0 6px;font-size:21px}.b41-dlg p{margin:0 0 12px;font-weight:700}
.b41-dlg .row{display:flex;gap:10px;justify-content:center}
.b41-dlg .b41-btn{min-width:120px;height:50px;font:900 17px Heebo,system-ui}
/* the home button in the world (only while walking) */
.b41-home{position:fixed;z-index:60;top:8px;right:66px;width:50px;height:50px;border-radius:15px;border:3px solid #141026;background:linear-gradient(#FFE266,#FFB21C);box-shadow:0 4px 0 #141026;
  display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform .12s cubic-bezier(.3,1.6,.5,1)}
.b41-home:active{transform:scale(.92)}
.b41-home svg{width:30px;height:30px}
.b41-home .b41-dot{position:absolute;top:-8px;left:-8px;min-width:20px;height:20px;border-radius:10px;background:#E8503A;border:2.5px solid #141026;font:900 11px/15px Heebo,system-ui;color:#fff;text-align:center}
body.h109-act .b41-home,body.h109-film .b41-home,body.b41-open .b41-home,body.b41-hidehome .b41-home{display:none}
body.b41-open .gm-hud,body.b41-open .h109-ui{visibility:hidden}
.b41-less *,.b41-less *::before,.b41-less *::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.06s!important}
.b41-less .b41-rays{display:none}
@media (max-height:380px){.b41-tile{width:82px;height:58px;font-size:12px}.b41-tile .b41-ico{width:26px;height:26px}.b41-col{gap:8px;top:64px;bottom:84px}.b41-work{height:56px;font-size:22px}.b41-sum h1{font-size:24px}.b41-sum .big{font-size:34px}.b41-sum .stars{font-size:30px}}
`;
