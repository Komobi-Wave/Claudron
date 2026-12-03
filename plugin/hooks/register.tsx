import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Act, Activity, Brew } from '../types'

// The cauldron drawing, copied from Claudron/index.html by build_mod.pl.
// Don't edit it here: edit index.html and run the build script again.
const BASE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="425" viewBox="10 6 100 118" role="img" aria-label="A cauldron being stirred: Claude is working"><style>
:root {
--bg: #faf7f2;
--text: #3a3330;
--muted: #8a7f78;
--pot-line: #1c1a20;   
--magic: #8b6cf0;      
--glyph: #a3461a;      
--glyph-halo: #fff7ec; 
--snow: #ffffff; --snow-shade: #c3d1e3; --flake: #8fa8c8; --ice: #e4f1ff;
--steam: #ffffff; --scarf: #2f7f62; --scarf-stripe: #f6ecd6;
--hat: #9b1c2c; --hat-shade: #6c1220; --hat-sheen: #c8404e; --fur: #ece6dc; --fur-shade: #b9ad9f;
--parch: #f5e8c8; --parch-edge: #c9a46a; --ink: #6b4a2a; --roller: #7a4b25; --roller-end: #4e2f16;
--orb-in: #f1ecff; --orb-mid: #b9a6ff; --orb-edge: #5d48b8; --brass: #c69a45; --brass-dark: #7d5a1e;
--code: #0f9a52; --code-glow: #46e08f; --spark-bolt: #eafff3;
--card: #ffffff;
--card-line: #ebe4dc;
--wall: #efe4d3; --stone: #e2d3bd; --floor: #c99f73; --floor-line: #b08659;
--wood: #9b6b43; --wood-dark: #7a5032; --frame: #8a5d3b;
--sky-top: #9fd0ff; --sky-bottom: #fde7c4;
--cat-fur: #25232c; --cat-shade: #131117; --cat-light: #4a4656; --cat-stripe: #2f2c37;
--cat-muzzle: #34313d; --cat-paw: #3a3744; --cat-line: #0d0c10; --cat-eye: #d4f05a;
--cat-detail: #a49eb0; --cat-whisker: #c9c4d2; --cat-nose: #9a6a7e; --cat-ear: #6b4a5a;
}
@media (prefers-color-scheme: dark) {
:root:not([data-theme="light"]) {
--bg: #1a1820; --text: #eee7e1; --muted: #9d948d;
--pot-line: #6e6680; --magic: #b9a6ff; --glyph: #ffb27a; --glyph-halo: #1a1820;
--snow: #eef3fb; --snow-shade: #8e9cb6; --flake: #dfe8f6; --ice: #cfe4fb;
--steam: #e9e4f5; --scarf: #3a9a77; --scarf-stripe: #f6ecd6;
--hat: #a8222f; --hat-shade: #701423; --hat-sheen: #d14d5a; --fur: #ebe5dc; --fur-shade: #a99d90;
--parch: #e3d2ad; --parch-edge: #a8834f; --ink: #4f3519; --roller: #6e4322; --roller-end: #42270f;
--orb-in: #e4dcff; --orb-mid: #9d88f2; --orb-edge: #4a379e; --brass: #b88b3a; --brass-dark: #6a4a16;
--code: #3dff95; --code-glow: #2bd97a; --spark-bolt: #eafff3;
--card: #23202b; --card-line: #34303e;
--wall: #26222f; --stone: #2f2a3a; --floor: #3b2f2b; --floor-line: #2b2220;
--wood: #5c3f2c; --wood-dark: #43301f; --frame: #4d3626;
--sky-top: #141a3a; --sky-bottom: #3b3a6e;
--cat-fur: #e2884a; --cat-shade: #b25e2a; --cat-light: #f7c08a; --cat-stripe: #c0602a;
--cat-muzzle: #fbe3c6; --cat-paw: #fbe3c6; --cat-line: #7a3e1c; --cat-eye: #8fd16a;
--cat-detail: #6b3415; --cat-whisker: #fff4e2; --cat-nose: #e88aa8; --cat-ear: #f2a4a0;
}
:root:not([data-theme="light"]) .sun { display: none; }
:root:not([data-theme="light"]) .moon { display: inline; }
}
svg {            
--b-top: #f7a85c; --b-bottom: #dc7442; --b-light: #ffd08f;
--b-foam: #ffe0a8; --b-bubble: #f8b46c; --b-glow: #ffb46b;
}
svg.brew-purple { 
--b-top: #b48cff; --b-bottom: #6a3fd0; --b-light: #e4d4ff;
--b-foam: #f3ebff; --b-bubble: #c6a8ff; --b-glow: #b083ff;
}
svg.brew-green {  
--b-top: #86de8e; --b-bottom: #2e9e5b; --b-light: #cbf5c6;
--b-foam: #e8ffe2; --b-bubble: #a0e8a6; --b-glow: #8ce592;
}
svg.brew-red {    
--b-top: #f2665a; --b-bottom: #b0261e; --b-light: #ffb4a8;
--b-foam: #ffd8d0; --b-bubble: #f58a7e; --b-glow: #ff6b5a;
}
.b-top    { stop-color: var(--b-top); }
.b-bottom { stop-color: var(--b-bottom); }
.b-glow   { stop-color: var(--b-glow); }
.b-foam   { stop-color: var(--b-foam); }
.brew-purple .glow { animation: glowstrong 1.3s ease-in-out infinite; }
@keyframes glowstrong { 0%, 100% { opacity: .75; } 50% { opacity: 1; filter: brightness(1.25); } }
.brew-red .bulge { animation-duration: 1.7s; }
.brew-red .pop   { animation-duration: 1.6s; }
.no-scene .scene { display: none; }
.moon { display: none; }                 
.bulb { animation: ember 2.4s ease-in-out infinite; }
.bulb.b2 { animation-delay: -.8s; } .bulb.b3 { animation-delay: -1.6s; }
.star { animation: ember 3s ease-in-out infinite; }
.star.s2 { animation-delay: -1s; } .star.s3 { animation-delay: -2s; }
.led { animation: ledblink 1.1s steps(1) infinite; }
.led.l2 { animation-duration: 1.7s; } .led.l3 { animation-duration: .8s; animation-delay: -.3s; }
@keyframes ledblink { 0%, 100% { opacity: 1; } 50% { opacity: .25; } }
.rune { animation: glow 2.6s ease-in-out infinite; }
.candle { transform-box: fill-box; transform-origin: 50% 100%; animation: flicker .5s ease-in-out infinite alternate; }
.datastream { animation: orbit 1.6s linear infinite; }
.orbcode { animation: ledblink 1.4s steps(1) infinite; }
.glow { animation: glow 3s ease-in-out infinite; }
@keyframes glow { 0%, 100% { opacity: .55; } 50% { opacity: 1; } }
.flame { transform-box: fill-box; transform-origin: 50% 100%; animation: flicker .55s ease-in-out infinite alternate; }
.flame.f2 { animation-duration: .43s; animation-delay: -.2s; }
.flame.f3 { animation-duration: .67s; animation-delay: -.4s; }
.flame.f4 { animation-duration: .37s; animation-delay: -.1s; }
@keyframes flicker {
0%   { transform: scale(1, 1)      skewX(0deg); }
30%  { transform: scale(.9, 1.15)  skewX(-5deg); }
60%  { transform: scale(1.06, .92) skewX(4deg); }
100% { transform: scale(.95, 1.08) skewX(-2deg); }
}
.embers, .underglow, .firelight { animation: glow 1.8s ease-in-out infinite; }
.crack { animation: ember 1.6s ease-in-out infinite; }
.crack.c2 { animation-delay: -.8s; }
@keyframes ember { 0%, 100% { opacity: .35; } 50% { opacity: 1; } }
.spark { animation: sparkup 1.7s ease-out infinite; opacity: 0; }
.spark.s2 { animation-delay: .6s; } .spark.s3 { animation-delay: 1.1s; }
@keyframes sparkup {
0%   { transform: translate(0, 0); opacity: 0; }
15%  { opacity: 1; }
100% { transform: translate(3px, -14px); opacity: 0; }
}
.swirl { animation: spin 2s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.ladle-x { animation: lx 1s ease-in-out infinite alternate; transform-origin: 60px 56px; }
.ladle-y { animation: ly 1s ease-in-out infinite alternate; animation-delay: -.5s; }
@keyframes lx { from { transform: translateX(-13px) rotate(-7deg); } to { transform: translateX(13px) rotate(7deg); } }
@keyframes ly { from { transform: translateY(2.6px); } to { transform: translateY(-2.6px); } }
.tw { transform-box: fill-box; transform-origin: center; animation: twinkle 3.2s ease-in-out infinite; }
.tw.d1 { animation-delay: -.8s; } .tw.d2 { animation-delay: -1.6s; } .tw.d3 { animation-delay: -2.4s; }
@keyframes twinkle {
0%, 100% { transform: scale(0) rotate(0deg); opacity: 0; }
50%      { transform: scale(1) rotate(45deg); opacity: 1; }
}
.aura { transform-box: fill-box; transform-origin: center; animation: aura 3s ease-in-out infinite; }
@keyframes aura { 0%, 100% { transform: scale(.7); opacity: .15; } 50% { transform: scale(1.15); opacity: .4; } }
.orbit { animation: orbit 3s linear infinite; }
@keyframes orbit { to { stroke-dashoffset: -30; } }
.pop { transform-box: fill-box; transform-origin: center; animation: pop 2.4s ease-out infinite; opacity: 0; }
.pop.d1 { animation-delay: .8s; } .pop.d2 { animation-delay: 1.6s; }
.pop.d3 { animation-delay: .4s; } .pop.d4 { animation-delay: 1.2s; } .pop.d5 { animation-delay: 2s; }
.bulge { transform-box: fill-box; transform-origin: 50% 100%; animation: bulge 2.8s ease-in-out infinite; opacity: 0; }
.bulge.b2 { animation-delay: 1s; } .bulge.b3 { animation-delay: 1.9s; }
@keyframes bulge {
0%   { transform: scale(0); opacity: 0; }
10%  { opacity: 1; }
40%  { transform: scale(1); opacity: 1; }
50%  { transform: scale(1.12, .92); opacity: 1; }
56%  { transform: scale(1.5); opacity: 0; }
100% { transform: scale(0); opacity: 0; }
}
.drift { animation: drift 5s ease-in-out infinite alternate; }
@keyframes drift { from { transform: translateX(-1.5px); } to { transform: translateX(1.5px); } }
@keyframes pop {
0%   { transform: scale(0); opacity: 0; }
30%  { transform: scale(1); opacity: 1; }
45%  { transform: scale(1.5); opacity: 0; }
100% { opacity: 0; }
}
.rise { transform-box: fill-box; transform-origin: center; animation: rise 3.2s ease-out infinite; opacity: 0; }
.rise.d1 { animation-delay: .6s; }  .rise.d2 { animation-delay: 1.3s; }
.rise.d3 { animation-delay: 1.9s; } .rise.d4 { animation-delay: 2.5s; }
@keyframes rise {
0%   { transform: translateY(0) scale(.4); opacity: 0; }
15%  { opacity: 1; }
70%  { opacity: .9; }
100% { transform: translateY(-34px) scale(1); opacity: 0; }
}
.glyph { font: 700 6.5px ui-monospace, Menlo, monospace; fill: var(--glyph);
stroke: var(--glyph-halo); stroke-width: .7px; stroke-linejoin: round; paint-order: stroke; }
.snow, .flakes, .winter-only { display: none; }
.winter .snow, .winter .flakes, .winter .winter-only { display: inline; }
.winter .not-winter { display: none; }
.scarf-end { transform-box: fill-box; transform-origin: 50% 0%; animation: flutter 2s ease-in-out infinite alternate; }
@keyframes flutter { from { transform: rotate(-6deg); } to { transform: rotate(9deg); } }
.wisp { animation: wisp 40s ease-out infinite; opacity: 0; }
@keyframes wisp {
0%           { transform: translateY(4px);  opacity: 0; }
3.5%         { opacity: .5; }
15%, 100%    { transform: translateY(-10px); opacity: 0; }
}
.glint { transform-box: fill-box; transform-origin: center; animation: glint 5s ease-in-out infinite; opacity: 0; }
@keyframes glint { 0%, 70%, 100% { transform: scale(0); opacity: 0; } 80% { transform: scale(1) rotate(45deg); opacity: 1; } 90% { transform: scale(.2); opacity: 0; } }
.pom-bob { animation: pombob 2s ease-in-out infinite alternate; }
@keyframes pombob { from { transform: translateY(0); } to { transform: translateY(.7px); } }
.hiss { transform-box: fill-box; transform-origin: center; animation: hiss 30s ease-out infinite; opacity: 0; }
.hiss.h2 { animation-name: hiss2; } .hiss.h3 { animation-name: hiss3; }
@keyframes hiss  { 0%, 44.3% { transform: translate(0, 0) scale(.3); opacity: 0; } 44.7% { opacity: .8; } 50%, 100% { transform: translate(0, -9px) scale(1.6); opacity: 0; } }
@keyframes hiss2 { 0%, 44.5% { transform: translate(0, 0) scale(.3); opacity: 0; } 45% { opacity: .7; } 49.5%, 100% { transform: translate(-3px, -7px) scale(1.5); opacity: 0; } }
@keyframes hiss3 { 0%, 44.5% { transform: translate(0, 0) scale(.3); opacity: 0; } 45% { opacity: .7; } 49.5%, 100% { transform: translate(3px, -8px) scale(1.4); opacity: 0; } }
.fall { animation: fall 10s linear infinite; animation-delay: calc(var(--sync, 0ms) - var(--o, 0s)); opacity: 0; }
.sway { transform-box: fill-box; transform-origin: center;
animation: sway 4s ease-in-out infinite alternate; animation-delay: calc(var(--sync, 0ms) - var(--o, 0s)); }
@keyframes fall {
0%   { transform: translateY(0);    opacity: 0; }
12%  { opacity: .95; }
75%  { opacity: .85; }
100% { transform: translateY(78px); opacity: 0; }
}
@keyframes sway {
from { transform: translateX(-2.2px) rotate(-25deg); }
to   { transform: translateX(2.2px)  rotate(25deg); }
}
.claude { animation: peek 30s ease-in-out infinite; transform-origin: 0px 49px; }
@keyframes peek {
0%, 2%     { transform: translate(0, 42px) rotate(0deg); }
4.6%       { transform: translate(0, -3px) rotate(0deg); }
5.6%       { transform: translate(0, 0) rotate(0deg); }
8.6%, 12%  { transform: translate(0, 0) rotate(-8deg); }
14%        { transform: translate(0, 0) rotate(3deg); }
16%        { transform: translate(0, 0) rotate(0deg); }
19%, 35%   { transform: translate(0, 42px) rotate(0deg); }
37.6%      { transform: translate(0, -3px) rotate(0deg); }
38.6%      { transform: translate(0, 0) rotate(0deg); }
41%        { transform: translate(0, 0) rotate(8deg); }     
42.5%      { transform: translate(0, 0) rotate(-12deg); }   
44%        { transform: translate(0, 0) rotate(0deg); }
45.5%      { transform: translate(0, -3px) rotate(0deg); }  
46.5%      { transform: translate(0, 0) rotate(0deg); }
48%        { transform: translate(0, -3px) rotate(0deg); }
49%        { transform: translate(0, 0) rotate(0deg); }
53%, 66%   { transform: translate(0, 42px) rotate(0deg); }
68.6%      { transform: translate(0, -3px) rotate(0deg); }
69.6%      { transform: translate(0, 0) rotate(0deg); }
71%        { transform: translate(-2.5px, -2.5px) rotate(0deg); }  
72.2%      { transform: translate(-5px, -.7px) rotate(0deg); }
73.4%      { transform: translate(-7.5px, -3.2px) rotate(0deg); }
74.6%      { transform: translate(-10px, -1.3px) rotate(0deg); }
75.8%      { transform: translate(-12.5px, -3.8px) rotate(0deg); }
77%        { transform: translate(-15px, -2px) rotate(0deg); }
79%, 82%   { transform: translate(-15px, -2px) rotate(-10deg); }  
83%        { transform: translate(-15px, -2px) rotate(0deg); }
84.2%      { transform: translate(-11px, -3.5px) rotate(0deg); }  
85.4%      { transform: translate(-7px, -1px) rotate(0deg); }
86.6%      { transform: translate(-3px, -2.5px) rotate(0deg); }
87.8%      { transform: translate(0, 0) rotate(0deg); }
91%, 100%  { transform: translate(0, 42px) rotate(0deg); }
}
.leg { animation: tap .5s steps(1) infinite; }
.leg.l2, .leg.l4 { animation-delay: -.25s; }
@keyframes tap { 0% { transform: translateY(0); } 50% { transform: translateY(-1px); } }
.eyes { transform-box: fill-box; transform-origin: center; animation: eyeblink 30s infinite; }
@keyframes eyeblink {
0%, 6.7%, 7.3%, 12.7%, 13.3%, 44.7%, 45.3%, 79.7%, 80.3%, 100% { transform: scaleY(1); }
7%, 13%, 45%, 80% { transform: scaleY(.1); }
}
.zap { animation: zap 30s ease-in infinite; opacity: 0; }
@keyframes zap {
0%, 9.9%   { transform: translate(0, 0); opacity: 0; }
10%        { transform: translate(0, 0); opacity: 1; }
12%        { transform: translate(-20px, -9px); opacity: 0; }
12.1%, 100% { opacity: 0; }
}
.wandtip { transform-box: fill-box; transform-origin: center; animation: twinkle 1.2s ease-in-out infinite; }
.wand { animation: wandshow 30s steps(1) infinite; }
@keyframes wandshow { 0% { opacity: 1; } 35.5% { opacity: 0; } 49% { opacity: 1; } }
.ingr { animation: ingrshow 30s steps(1) infinite; opacity: 0; }
@keyframes ingrshow { 0% { opacity: 0; } 35.5% { opacity: 1; } 42.5% { opacity: 0; } }
.toss { transform-box: fill-box; transform-origin: center; animation: toss 30s linear infinite; opacity: 0; }
@keyframes toss {
0%, 42.4%  { transform: translate(0, 0) rotate(0deg); opacity: 0; }
42.50%  { transform: translate(-0.00px, 0.00px) rotate(-0deg); opacity: 1; }
42.73%  { transform: translate(-1.38px, -3.70px) rotate(-38deg); opacity: 1; }
42.95%  { transform: translate(-2.75px, -5.66px) rotate(-75deg); opacity: 1; }
43.17%  { transform: translate(-4.12px, -5.88px) rotate(-112deg); opacity: 1; }
43.40%  { transform: translate(-5.50px, -4.38px) rotate(-150deg); opacity: 1; }
43.62%  { transform: translate(-6.88px, -1.13px) rotate(-188deg); opacity: 1; }
43.85%  { transform: translate(-8.25px, 3.84px) rotate(-225deg); opacity: 1; }
44.07%  { transform: translate(-9.62px, 10.55px) rotate(-262deg); opacity: 1; }
44.30%  { transform: translate(-11.00px, 19.00px) rotate(-300deg); opacity: 1; }
44.31%, 100% { transform: translate(-11px, 19px) rotate(-300deg); opacity: 0; }
}
.splash { transform-box: fill-box; transform-origin: center; animation: splash 30s ease-out infinite; opacity: 0; }
@keyframes splash {
0%, 44.3%  { transform: scale(.2); opacity: 0; }
44.5%      { transform: scale(.5); opacity: 1; }
49%        { transform: scale(2.4); opacity: 0; }
100%     { opacity: 0; }
}
.drop { animation: drop 30s ease-out infinite; opacity: 0; }
.drop.d2 { animation-name: drop2; }
@keyframes drop  { 0%, 44.3% { transform: translate(0, 0); opacity: 0; } 44.5% { opacity: 1; } 45.6% { transform: translate(-2px, -6px); opacity: 1; } 46.8%, 100% { transform: translate(-3px, -1px); opacity: 0; } }
@keyframes drop2 { 0%, 44.3% { transform: translate(0, 0); opacity: 0; } 44.5% { opacity: 1; } 45.5% { transform: translate(2px, -5px); opacity: 1; } 46.6%, 100% { transform: translate(3px, 0); opacity: 0; } }
.zzz { display: none; }
.resting .zzz { display: inline; }
.zz { animation: zfloat 3.6s ease-out infinite; opacity: 0; }
.zz.z2 { animation-delay: 1.2s; } .zz.z3 { animation-delay: 2.4s; }
@keyframes zfloat {
0%   { transform: translate(0, 0); opacity: 0; }
20%  { opacity: .9; }
100% { transform: translate(5px, -10px); opacity: 0; }
}
@keyframes doze { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(.6px); } }
.cat-move { animation: catmove 40s linear infinite; }
@keyframes catmove {
0%, 41%   { transform: translateX(22px); }
51%, 86%  { transform: translateX(97px); }
98%, 100% { transform: translateX(22px); }
}
.cat-flip { animation: catflip 40s steps(1) infinite; }
@keyframes catflip { 0% { transform: scaleX(1); } 51% { transform: scaleX(-1); } 98% { transform: scaleX(1); } }
.cat-curl    { animation: p-curl 40s steps(1) infinite; }
.cat-stretch { animation: p-stretch 40s steps(1) infinite; }
.cat-walk    { animation: p-walk 40s steps(1) infinite; }
.cat-sit     { animation: p-sit 40s steps(1) infinite; }
@keyframes p-curl    { 0% { opacity: 1; } 34% { opacity: 0; } 98% { opacity: 1; } }
@keyframes p-stretch { 0% { opacity: 0; } 34% { opacity: 1; } 41% { opacity: 0; } 80% { opacity: 1; } 86% { opacity: 0; } }
@keyframes p-walk    { 0% { opacity: 0; } 41% { opacity: 1; } 51% { opacity: 0; } 86% { opacity: 1; } 98% { opacity: 0; } }
@keyframes p-sit     { 0% { opacity: 0; } 51% { opacity: 1; } 80% { opacity: 0; } }
.cat-breathe { transform-box: fill-box; transform-origin: 50% 100%; animation: breathe 3.4s ease-in-out infinite; }
@keyframes breathe { 0%, 100% { transform: scale(1, 1); } 50% { transform: scale(1.02, 1.07); } }
.cat-ear { transform-box: fill-box; transform-origin: 50% 100%; animation: eartwitch 40s infinite; }
@keyframes eartwitch { 0%, 11%, 12.4%, 24%, 25.4%, 100% { transform: rotate(0deg); } 11.6%, 24.6% { transform: rotate(-25deg); } 12%, 25% { transform: rotate(10deg); } }
.cat-leg { transform-box: fill-box; transform-origin: 50% 0%; animation: catstep .45s ease-in-out infinite alternate; }
.cat-leg.lb { animation-delay: -.45s; }
@keyframes catstep { from { transform: rotate(-16deg); } to { transform: rotate(16deg); } }
.cat-bob { animation: catbob .225s ease-in-out infinite alternate; }
@keyframes catbob { from { transform: translateY(0); } to { transform: translateY(-.5px); } }
.cat-tail { transform-box: fill-box; transform-origin: 100% 100%; animation: tailswish 2.2s ease-in-out infinite alternate; }
.cat-tail.up { transform-origin: 100% 100%; animation-duration: 1.4s; }
@keyframes tailswish { from { transform: rotate(-10deg); } to { transform: rotate(12deg); } }
.cat-eyes { transform-box: fill-box; transform-origin: center; animation: catblink 40s infinite; }
@keyframes catblink { 0%, 57.7%, 58.3%, 72.7%, 73.3%, 100% { transform: scaleY(1); } 58%, 73% { transform: scaleY(.1); } }
.cat-yawn { animation: catyawn 40s steps(1) infinite; opacity: 0; }
@keyframes catyawn { 0% { opacity: 0; } 65% { opacity: 1; } 68% { opacity: 0; } }
.cat-yawn2 { animation: catyawn2 40s steps(1) infinite; opacity: 0; }
@keyframes catyawn2 { 0% { opacity: 0; } 36.5% { opacity: 1; } 39% { opacity: 0; } 82% { opacity: 1; } 84.5% { opacity: 0; } }
.firelit { animation: firelit 1.8s ease-in-out infinite; }
@keyframes firelit { 0%, 100% { opacity: .3; } 50% { opacity: .75; } }
.cat-head { transform-box: fill-box; transform-origin: 50% 100%; animation: cathead 40s ease-in-out infinite; }
@keyframes cathead { 0%, 64%, 69%, 100% { transform: rotate(0deg); } 65%, 68% { transform: rotate(-14deg); } }
.resting .leg, .resting .eyes { animation-play-state: paused; }
.resting .ladle-x { animation: none; transform: translateX(-13px) rotate(-7deg); }
.resting .ladle-y { animation: none; }
.resting .tw, .resting .aura, .resting .rise, .resting .zap, .resting .wandtip, .resting .orbit,
.resting .wand, .resting .ingr, .resting .toss, .resting .splash, .resting .drop { animation: none; opacity: 0; }
.resting .claude { animation: doze 3.4s ease-in-out infinite; }      
.resting .eyes { animation: none; transform: scaleY(.15); }          
.resting .swirl { animation-duration: 16s; }
.resting .pop   { animation-duration: 5s; }
.resting .bulge { animation-duration: 6s; }
.resting .bulge.b2, .resting .pop.d1, .resting .pop.d3, .resting .pop.d5 { animation: none; opacity: 0; }
.reward, .reward-burst-wrap { display: none; }
.show-potion .reward-potion, .show-spell .reward-spell, .show-scroll .reward-scroll,
.show-heart .reward-heart, .show-fizzle .reward-fizzle { display: inline; }
.show-potion .reward-burst-wrap, .show-spell .reward-burst-wrap, .show-scroll .reward-burst-wrap,
.show-heart .reward-burst-wrap { display: inline; }
.reward-rise { transform-box: fill-box; transform-origin: center; animation: rewardrise 1.4s ease-out both; }
@keyframes rewardrise {
0%   { transform: translateY(24px) scale(.2); opacity: 0; }
15%  { opacity: 1; }
60%  { transform: translateY(-3px) scale(1.1); }
80%  { transform: translateY(1px) scale(.96); }
100% { transform: translateY(0) scale(1); opacity: 1; }
}
.reward-bob { animation: bob 2.6s ease-in-out 1.4s infinite; }
@keyframes bob {
0%, 100% { transform: translateY(0) rotate(-4deg); }
50%      { transform: translateY(-2px) rotate(4deg); }
}
.reward-ring { transform-box: fill-box; transform-origin: center; animation: ring 1s ease-out both; }
@keyframes ring { 0% { transform: scale(.3); opacity: 1; } 100% { transform: scale(5); opacity: 0; } }
.burst { transform-box: fill-box; transform-origin: center; animation: burst 1.1s ease-out both; }
@keyframes burst {
0%   { transform: translate(0, 0) scale(.3); opacity: 1; }
100% { transform: translate(var(--dx), var(--dy)) scale(1.1) rotate(90deg); opacity: 0; }
}
.bs1 { --dx: -14px; --dy: -10px; } .bs2 { --dx: 14px;  --dy: -12px; } .bs3 { --dx: -6px; --dy: -18px; }
.bs4 { --dx: 8px;   --dy: -19px; } .bs5 { --dx: -17px; --dy: -2px; }  .bs6 { --dx: 17px; --dy: -3px; }
.puff { transform-box: fill-box; transform-origin: center; animation: puff 2.2s ease-out both; }
.puff.p2 { animation-delay: .25s; } .puff.p3 { animation-delay: .5s; }
@keyframes puff {
0%   { transform: translateY(0) scale(.3); opacity: 0; }
20%  { opacity: .8; }
100% { transform: translateY(-26px) scale(2.2); opacity: 0; }
}
.reward-rise:hover .reward-bob { animation: wiggle .45s ease-in-out infinite; filter: brightness(1.15); }
@keyframes wiggle { 0%, 100% { transform: rotate(-9deg) scale(1.05); } 50% { transform: rotate(9deg) scale(1.05); } }
.pop-burst { display: none; }
.popped .pop-burst { display: inline; }
.popped .reward-burst-wrap { display: none; }
.popped .reward-rise { animation: rewardpop .35s ease-in both; }
@keyframes rewardpop {
0%   { transform: scale(1); opacity: 1; }
55%  { transform: scale(1.4); opacity: 1; }
100% { transform: scale(.2); opacity: 0; }
}
.pop-ring { transform-box: fill-box; transform-origin: center; animation: ring .6s ease-out .25s both; }
.pb { transform-box: fill-box; transform-origin: center; animation: burst .8s ease-out .25s both; }
.pb1 { --dx: 0px;   --dy: -16px; } .pb2 { --dx: 11px;  --dy: -11px; } .pb3 { --dx: 16px; --dy: 0px; }
.pb4 { --dx: 11px;  --dy: 11px; }  .pb5 { --dx: 0px;   --dy: 16px; }  .pb6 { --dx: -11px; --dy: 11px; }
.pb7 { --dx: -16px; --dy: 0px; }   .pb8 { --dx: -11px; --dy: -11px; }
.scarf-end, .wisp, .glint, .pom-bob {
animation-delay: calc(var(--sync, 0ms) - var(--o, 0s)); }
.reading-scroll { display: none; }
.act-read .reading-scroll, .act-edit .reading-scroll { display: inline; }
.act-read .wand, .act-read .ingr, .act-read .toss, .act-read .splash, .act-read .drop,
.act-read .zap, .act-read .hiss, .act-edit .wand, .act-edit .ingr, .act-edit .toss, .act-edit .splash,
.act-edit .drop, .act-edit .zap, .act-edit .hiss, .act-cmd .ingr, .act-cmd .toss, .act-cmd .splash,
.act-cmd .drop, .act-cmd .zap, .act-cmd .hiss { animation: none; opacity: 0; }
.act-read .leg, .act-edit .leg, .act-cmd .leg { animation: none; }
.act-read .claude, .act-edit .claude { animation: actenter 1s ease-out both, readbob 5s ease-in-out infinite;
animation-delay: var(--act, 0ms), calc(var(--act, 0ms) + 1s); }
@keyframes actenter {
0%   { transform: translate(0, 42px) rotate(0deg); }
70%  { transform: translate(0, -1.5px) rotate(0deg); }
100% { transform: translate(0, 0) rotate(0deg); }
}
@keyframes readbob {
0%, 100% { transform: translate(0, 0) rotate(0deg); }
50%      { transform: translate(0, .45px) rotate(.8deg); }
}
.act-read .scroll-pull, .act-edit .scroll-pull { animation: scrollpull .6s ease-out both; animation-delay: calc(var(--act, 0ms) + 1s); }
@keyframes scrollpull { 0% { transform: translateY(12px); opacity: 0; } 15% { opacity: 1; } 100% { transform: translateY(0); opacity: 1; } }
.act-read .unroll, .act-edit .unroll { transform-box: fill-box; transform-origin: 50% 0; animation: unroll 1s ease-in-out both;
animation-delay: calc(var(--act, 0ms) + 1.6s); }
@keyframes unroll { 0% { transform: scaleY(.02); } 100% { transform: scaleY(1); } }
.act-read .unroll-end, .act-edit .unroll-end { animation: unrollend 1s ease-in-out both; animation-delay: calc(var(--act, 0ms) + 1.6s); }
@keyframes unrollend { 0% { transform: translateY(-7px); } 100% { transform: translateY(0); } }
.act-read .scroll-text { animation: scrolltext 24s linear infinite; animation-delay: calc(var(--act, 0ms) + 2.6s); }
@keyframes scrolltext { from { transform: translateY(0); } to { transform: translateY(-12.8px); } }
.act-read .eyes { animation: readeyes 7.5s ease-in-out infinite both; animation-delay: calc(var(--act, 0ms) + 2.6s); }
@keyframes readeyes {
0%         { transform: translate(2px, .5px) scaleY(1); }
27%        { transform: translate(-0.6px, .5px) scaleY(1); }
31%        { transform: translate(2px, .8px) scaleY(1); }
44%        { transform: translate(0.7px, .8px) scaleY(1); }
45.5%      { transform: translate(0.7px, .8px) scaleY(.1); }
47%        { transform: translate(0.7px, .8px) scaleY(1); }
58%        { transform: translate(-0.6px, .8px) scaleY(1); }
62%        { transform: translate(2px, 1.1px) scaleY(1); }
89%        { transform: translate(-0.6px, 1.1px) scaleY(1); }
100%       { transform: translate(2px, .5px) scaleY(1); }
}
.edit-text, .quill-in, .edit-wand { display: none; }
.act-edit .edit-text, .act-edit .quill-in, .act-edit .edit-wand { display: inline; }
.act-edit .scroll-text { display: none; }
.act-edit .quill-in { animation: quillin .5s ease-out both; animation-delay: calc(var(--act, 0ms) + 2.4s); }
@keyframes quillin { 0% { transform: translate(3px, -5px); opacity: 0; } 100% { transform: translate(0, 0); opacity: 1; } }
.act-edit .quill-move, .act-edit .pen-a, .act-edit .pen-b, .act-edit .edit-text, .act-edit .eyes {
animation-duration: 9s; animation-iteration-count: infinite; animation-timing-function: linear;
animation-fill-mode: both; animation-delay: calc(var(--act, 0ms) + 2.9s); }
.act-edit .quill-move { animation-name: quillwrite; }
@keyframes quillwrite {
0.00% { transform: translate(7.20px, 44.00px); }
3.33% { transform: translate(6.18px, 43.65px); }
6.67% { transform: translate(5.16px, 44.00px); }
10.00% { transform: translate(4.14px, 43.65px); }
13.33% { transform: translate(3.12px, 44.00px); }
16.67% { transform: translate(2.10px, 43.65px); }
20.00% { transform: translate(1.08px, 44.00px); }
23.33% { transform: translate(0.06px, 43.65px); }
26.67% { transform: translate(-0.96px, 44.00px); }
30.00% { transform: translate(-1.98px, 43.65px); }
33.33% { transform: translate(-3.00px, 44.00px); }
36.11% { transform: translate(-3.00px, 42.60px); }
41.67% { transform: translate(7.80px, 44.10px); }
44.44% { transform: translate(7.20px, 45.50px); }
44.44% { transform: translate(7.20px, 45.50px); }
47.78% { transform: translate(6.00px, 45.15px); }
51.11% { transform: translate(4.80px, 45.50px); }
54.44% { transform: translate(3.60px, 45.15px); }
57.78% { transform: translate(2.40px, 45.50px); }
61.11% { transform: translate(1.20px, 45.15px); }
64.44% { transform: translate(0.00px, 45.50px); }
67.78% { transform: translate(-1.20px, 45.15px); }
71.11% { transform: translate(-2.40px, 45.50px); }
74.44% { transform: translate(-3.60px, 45.15px); }
77.78% { transform: translate(-4.80px, 45.50px); }
81.67% { transform: translate(-4.80px, 43.90px); }
86.67% { transform: translate(1.50px, 40.60px); }
95.56% { transform: translate(4.50px, 41.20px); }
100.00% { transform: translate(7.20px, 44.00px); }
}
.act-edit .wand-conduct { animation: wandconduct 9s linear infinite both; animation-delay: calc(var(--act, 0ms) + 2.9s); }
@keyframes wandconduct {
0.00% { transform: rotate(6.6deg); }
3.33% { transform: rotate(5.5deg); }
6.67% { transform: rotate(4.4deg); }
10.00% { transform: rotate(3.2deg); }
13.33% { transform: rotate(2.1deg); }
16.67% { transform: rotate(1.0deg); }
20.00% { transform: rotate(-0.1deg); }
23.33% { transform: rotate(-1.3deg); }
26.67% { transform: rotate(-2.4deg); }
30.00% { transform: rotate(-3.5deg); }
33.33% { transform: rotate(-4.6deg); }
36.11% { transform: rotate(-4.6deg); }
41.67% { transform: rotate(7.3deg); }
44.44% { transform: rotate(6.6deg); }
44.44% { transform: rotate(6.6deg); }
47.78% { transform: rotate(5.3deg); }
51.11% { transform: rotate(4.0deg); }
54.44% { transform: rotate(2.6deg); }
57.78% { transform: rotate(1.3deg); }
61.11% { transform: rotate(0.0deg); }
64.44% { transform: rotate(-1.3deg); }
67.78% { transform: rotate(-2.6deg); }
71.11% { transform: rotate(-4.0deg); }
74.44% { transform: rotate(-5.3deg); }
77.78% { transform: rotate(-6.6deg); }
81.67% { transform: rotate(-6.6deg); }
86.67% { transform: rotate(0.3deg); }
95.56% { transform: rotate(3.6deg); }
100.00% { transform: rotate(6.6deg); }
}
.quill-aura { animation: quillaura 2.4s ease-in-out infinite alternate; }
@keyframes quillaura { from { opacity: .55; } to { opacity: 1; } }
.act-edit .pen-a { animation-name: pena; }
@keyframes pena { 0% { stroke-dashoffset: 1; } 33.33%, 100% { stroke-dashoffset: 0; } }
.act-edit .pen-b { animation-name: penb; }
@keyframes penb { 0%, 44.44% { stroke-dashoffset: 1; } 77.78%, 100% { stroke-dashoffset: 0; } }
.act-edit .edit-text { animation-name: pageup; }
@keyframes pageup { 0%, 84.44% { transform: translateY(0); animation-timing-function: ease-in-out; } 97.78%, 100% { transform: translateY(-3px); } }
.act-edit .eyes { animation-name: editeyes; }
@keyframes editeyes {
0.00% { transform: translate(2.00px, 0.8px) scaleY(1); }
3.33% { transform: translate(1.81px, 0.8px) scaleY(1); }
6.67% { transform: translate(1.63px, 0.8px) scaleY(1); }
10.00% { transform: translate(1.45px, 0.8px) scaleY(1); }
13.33% { transform: translate(1.26px, 0.8px) scaleY(1); }
16.67% { transform: translate(1.08px, 0.8px) scaleY(1); }
20.00% { transform: translate(0.89px, 0.8px) scaleY(1); }
23.33% { transform: translate(0.71px, 0.8px) scaleY(1); }
26.67% { transform: translate(0.53px, 0.8px) scaleY(1); }
30.00% { transform: translate(0.34px, 0.8px) scaleY(1); }
33.33% { transform: translate(0.16px, 0.8px) scaleY(1); }
36.11% { transform: translate(0.16px, 0.3px) scaleY(1); }
41.67% { transform: translate(2.10px, 0.8px) scaleY(1); }
44.44% { transform: translate(2.00px, 1.1px) scaleY(1); }
44.44% { transform: translate(2.00px, 1.1px) scaleY(1); }
47.78% { transform: translate(1.78px, 1.1px) scaleY(1); }
51.11% { transform: translate(1.56px, 1.1px) scaleY(1); }
54.44% { transform: translate(1.35px, 1.1px) scaleY(1); }
57.78% { transform: translate(1.13px, 1.1px) scaleY(1); }
61.11% { transform: translate(0.92px, 1.1px) scaleY(1); }
64.44% { transform: translate(0.70px, 1.1px) scaleY(1); }
67.78% { transform: translate(0.48px, 1.1px) scaleY(1); }
71.11% { transform: translate(0.27px, 1.1px) scaleY(1); }
74.44% { transform: translate(0.05px, 1.1px) scaleY(1); }
77.78% { transform: translate(-0.16px, 1.1px) scaleY(1); }
81.67% { transform: translate(-0.16px, 0.8px) scaleY(1); }
86.67% { transform: translate(0.97px, 0.3px) scaleY(1); }
88.89% { transform: translate(0.97px, 0.3px) scaleY(1); }
90.22% { transform: translate(0.97px, 0.3px) scaleY(0.1); }
91.56% { transform: translate(0.97px, 0.3px) scaleY(1); }
95.56% { transform: translate(1.51px, 0.3px) scaleY(1); }
100.00% { transform: translate(2.00px, 0.8px) scaleY(1); }
}
.cmd-charge-wrap, .cmd-fx { display: none; }
.act-cmd .cmd-charge-wrap, .act-cmd .cmd-fx { display: inline; }
.act-cmd .wand { animation: none; opacity: 1; }
.act-cmd .wandtip { animation: cmdtwinkle 4.5s ease-in-out infinite both; animation-delay: calc(var(--act, 0ms) + 1s); }
@keyframes cmdtwinkle {
0%, 24.4%, 44.4%, 58.2%, 100% { transform: scale(0) rotate(0deg); opacity: 0; }
13.3%, 36.7%, 51.1% { transform: scale(1) rotate(45deg); opacity: 1; }
}
.act-cmd .claude { animation: actenter 1s ease-out both, cmdlean 4.5s ease-in-out infinite;
animation-delay: var(--act, 0ms), calc(var(--act, 0ms) + 1s); }
.cmd-charge, .cmd-core, .cmd-ripple, .cmd-bubble { transform-box: fill-box; transform-origin: center; }
.act-cmd .cmd-charge, .act-cmd .cmd-core, .act-cmd .cmd-spark, .act-cmd .cmd-glow, .act-cmd .cmd-ripple, .act-cmd .cmd-bubble, .act-cmd .eyes {
animation-duration: 4.5s; animation-iteration-count: infinite; animation-timing-function: ease-in-out;
animation-fill-mode: both; animation-delay: calc(var(--act, 0ms) + 1s); }
.act-cmd .cmd-spark { animation-timing-function: linear; }
@keyframes cmdlean {
0%, 100% { transform: translate(0, 0) rotate(0deg); }
37.8%  { transform: translate(0, 0) rotate(-2deg); }
51.1%  { transform: translate(0, -.6px) rotate(-6deg); }
60.0%  { transform: translate(0, 0) rotate(-3deg); }
80.0%  { transform: translate(0, 0) rotate(-1deg); }
}
.act-cmd .cmd-charge { animation-name: cmdcharge; }
@keyframes cmdcharge { 0% { transform: scale(.2); opacity: 0; } 13.3% { transform: scale(.8); opacity: .75; } 23.3% { transform: scale(.45); opacity: .3; }
36.7% { transform: scale(1.05); opacity: .9; } 44.4% { transform: scale(.8); opacity: .6; } 51.1% { transform: scale(1.5); opacity: 1; }
54.4% { transform: scale(1.15); opacity: .85; } 80.0% { transform: scale(1); opacity: .7; } 88.9% { transform: scale(.4); opacity: 0; } 100% { transform: scale(.2); opacity: 0; } }
.act-cmd .cmd-core { animation-name: cmdcore; }
@keyframes cmdcore { 0% { transform: scale(.3); opacity: 0; } 13.3% { transform: scale(.8); opacity: .8; } 23.3% { transform: scale(.4); opacity: .3; }
36.7% { transform: scale(1); opacity: 1; } 44.4% { transform: scale(.7); opacity: .6; } 51.1% { transform: scale(1.2); opacity: 1; }
54.4% { transform: scale(.9); opacity: .9; } 80.0% { transform: scale(.8); opacity: .8; } 88.9% { transform: scale(.3); opacity: 0; } 100% { transform: scale(.3); opacity: 0; } }
.act-cmd .cmd-spark.s0 { animation-name: cmdspark0; }
@keyframes cmdspark0 { 0%, 52.2% { transform: translate(0, 0) scale(.5); opacity: 0; } 53.3% { opacity: 1; }
58.9% { transform: translate(-6.4px, 3.7px) scale(1); opacity: 1; }
66.7% { transform: translate(-16.0px, 24.6px) scale(.6); opacity: .9; } 67.8%, 100% { transform: translate(-16.0px, 24.6px) scale(.6); opacity: 0; } }
.act-cmd .cmd-spark.s1 { animation-name: cmdspark1; }
@keyframes cmdspark1 { 0%, 54.4% { transform: translate(0, 0) scale(.5); opacity: 0; } 55.6% { opacity: 1; }
61.1% { transform: translate(-4.8px, 3.9px) scale(1); opacity: 1; }
68.9% { transform: translate(-12.0px, 25.6px) scale(.6); opacity: .9; } 70.0%, 100% { transform: translate(-12.0px, 25.6px) scale(.6); opacity: 0; } }
.act-cmd .cmd-spark.s2 { animation-name: cmdspark2; }
@keyframes cmdspark2 { 0%, 56.7% { transform: translate(0, 0) scale(.5); opacity: 0; } 57.8% { opacity: 1; }
63.3% { transform: translate(-3.1px, 3.6px) scale(1); opacity: 1; }
71.1% { transform: translate(-7.8px, 24.2px) scale(.6); opacity: .9; } 72.2%, 100% { transform: translate(-7.8px, 24.2px) scale(.6); opacity: 0; } }
.act-cmd .cmd-spark.s3 { animation-name: cmdspark3; }
@keyframes cmdspark3 { 0%, 58.9% { transform: translate(0, 0) scale(.5); opacity: 0; } 60.0% { opacity: 1; }
65.6% { transform: translate(-1.8px, 3.9px) scale(1); opacity: 1; }
73.3% { transform: translate(-4.6px, 25.8px) scale(.6); opacity: .9; } 74.4%, 100% { transform: translate(-4.6px, 25.8px) scale(.6); opacity: 0; } }
.act-cmd .cmd-spark.s4 { animation-name: cmdspark4; }
@keyframes cmdspark4 { 0%, 61.1% { transform: translate(0, 0) scale(.5); opacity: 0; } 62.2% { opacity: 1; }
67.8% { transform: translate(-4.2px, 3.4px) scale(1); opacity: 1; }
75.6% { transform: translate(-10.4px, 23.8px) scale(.6); opacity: .9; } 76.7%, 100% { transform: translate(-10.4px, 23.8px) scale(.6); opacity: 0; } }
.act-cmd .cmd-glow { animation-name: cmdglow; }
@keyframes cmdglow { 0%, 63.3% { opacity: 0; } 71.1% { opacity: .9; } 95.6%, 100% { opacity: 0; } }
.act-cmd .cmd-ripple { animation-name: cmdripple; }
.act-cmd .cmd-ripple.r2 { animation-name: cmdripple2; }
@keyframes cmdripple  { 0%, 64.4% { transform: scale(.3); opacity: 0; } 66.2% { opacity: .9; } 87.8%, 100% { transform: scale(2.6); opacity: 0; } }
@keyframes cmdripple2 { 0%, 70.0% { transform: scale(.3); opacity: 0; } 71.8% { opacity: .7; } 93.3%, 100% { transform: scale(2.2); opacity: 0; } }
.act-cmd .cmd-bubble { animation-name: cmdbubble; }
.act-cmd .cmd-bubble.b2 { animation-name: cmdbubble2; }
.act-cmd .cmd-bubble.b3 { animation-name: cmdbubble3; }
@keyframes cmdbubble { 0%, 66.7% { transform: translateY(0) scale(.4); opacity: 0; } 68.9% { opacity: .9; } 78.9% { transform: translateY(-2px) scale(1.2); opacity: .8; } 81.1%, 100% { transform: translateY(-2.3px) scale(1.6); opacity: 0; } }
@keyframes cmdbubble2 { 0%, 70.0% { transform: translateY(0) scale(.4); opacity: 0; } 72.2% { opacity: .9; } 82.2% { transform: translateY(-2.4px) scale(1.2); opacity: .8; } 84.4%, 100% { transform: translateY(-2.7px) scale(1.6); opacity: 0; } }
@keyframes cmdbubble3 { 0%, 73.3% { transform: translateY(0) scale(.4); opacity: 0; } 75.6% { opacity: .9; } 85.6% { transform: translateY(-1.8px) scale(1.2); opacity: .8; } 87.8%, 100% { transform: translateY(-2.1px) scale(1.6); opacity: 0; } }
.act-cmd .eyes { animation-name: cmdeyes; }
@keyframes cmdeyes {
0%, 51.1%  { transform: translate(-.8px, -.6px) scaleY(1); }
62.2%, 84.4% { transform: translate(-.9px, .7px) scaleY(1); }
88.9%      { transform: translate(-.4px, 0) scaleY(1); }
91.1%      { transform: translate(-.4px, 0) scaleY(.1); }
93.3%, 100% { transform: translate(-.6px, -.3px) scaleY(1); }
}
.web-orb { display: none; }
.act-web .web-orb { display: inline; }
.act-web .wand, .act-web .ingr, .act-web .toss, .act-web .splash, .act-web .drop,
.act-web .zap, .act-web .hiss { animation: none; opacity: 0; }
.act-web .leg { animation: none; }
.act-web .claude { animation: webenter 1s ease-out both, webbob 5s ease-in-out infinite;
animation-delay: var(--act, 0ms), calc(var(--act, 0ms) + 1s); }
@keyframes webenter {
0%   { transform: translate(-10px, 42px); }
70%  { transform: translate(-10px, -1.5px); }
100% { transform: translate(-10px, 0); }
}
@keyframes webbob { 0%, 100% { transform: translate(-10px, 0); } 50% { transform: translate(-10px, .45px); } }
.orb-appear { transform-box: fill-box; transform-origin: center; }
.act-web .orb-appear { animation: orbappear .7s ease-out both; animation-delay: calc(var(--act, 0ms) + 1s); }
@keyframes orbappear { 0% { transform: scale(.1); opacity: 0; } 60% { opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
.act-web .orb-bob { animation: orbbob 4s ease-in-out infinite alternate; animation-delay: var(--act, 0ms); }
@keyframes orbbob { from { transform: translateY(.6px); } to { transform: translateY(-1.2px); } }
.act-web .web-wand { animation: webwand 4s ease-in-out infinite alternate; animation-delay: var(--act, 0ms); }
@keyframes webwand { from { transform: rotate(3deg); } to { transform: rotate(-4deg); } }
.act-web .orb-dim { animation: orbdim .9s ease-in both; animation-delay: calc(var(--act, 0ms) + 1.6s); }
@keyframes orbdim { from { opacity: .75; } to { opacity: 0; } }
.act-web .orb-lift { animation: orblift 2.4s ease-in-out infinite alternate both; animation-delay: calc(var(--act, 0ms) + 1.6s); }
@keyframes orblift { from { opacity: .7; } to { opacity: 1; } }
.act-web .orb-mote { animation: orbmote 2.4s ease-out infinite; animation-delay: var(--act, 0ms); opacity: 0; }
.act-web .orb-mote.m2 { animation-delay: calc(var(--act, 0ms) - .8s); }
.act-web .orb-mote.m3 { animation-delay: calc(var(--act, 0ms) - 1.6s); }
@keyframes orbmote { 0% { transform: translateY(0); opacity: 0; } 30% { opacity: .9; } 100% { transform: translateY(-1.6px); opacity: 0; } }
.orb-mist { transform-origin: 0px 43.4px; }
.act-web .orb-mist { animation: orbspin 9s linear infinite; animation-delay: var(--act, 0ms); }
.act-web .orb-mist.m2 { animation: orbspin 13s linear infinite reverse; animation-delay: var(--act, 0ms); }
@keyframes orbspin { to { transform: rotate(360deg); } }
.orb-speck { transform-box: fill-box; transform-origin: center; }
.act-web .orb-speck { animation: orbspeck 2.6s ease-in-out infinite; animation-delay: var(--act, 0ms); }
.act-web .orb-speck.s2 { animation-delay: calc(var(--act, 0ms) - .9s); }
.act-web .orb-speck.s3 { animation-delay: calc(var(--act, 0ms) - 1.7s); }
@keyframes orbspeck { 0%, 100% { transform: scale(.3); opacity: .2; } 50% { transform: scale(1.2); opacity: 1; } }
.act-web .orb-tint { animation: orbtint 8s ease-in-out infinite both; animation-delay: calc(var(--act, 0ms) + 1.6s); }
@keyframes orbtint { 0%, 100% { opacity: .1; } 50% { opacity: .85; } }
.act-web .orb-code { animation: orbcode 8s ease-in-out infinite both; animation-delay: calc(var(--act, 0ms) + 1.6s); }
@keyframes orbcode { 0%, 100% { opacity: .35; } 50% { opacity: .95; } }
.act-web .code-col { animation: coderain 3.6s linear infinite; animation-delay: var(--act, 0ms); }
.act-web .code-col.c0 { animation-duration: 4.2s; } .act-web .code-col.c1 { animation-duration: 3.1s; }
.act-web .code-col.c2 { animation-duration: 3.7s; } .act-web .code-col.c3 { animation-duration: 2.8s; }
@keyframes coderain { from { transform: translateY(0); } to { transform: translateY(9.6px); } }
.orb-bolt { opacity: 0; }
.act-web .orb-bolt { animation: orbbolt 4s steps(1) infinite; animation-delay: calc(var(--act, 0ms) + 2.2s); }
.act-web .orb-bolt.b2 { animation-delay: calc(var(--act, 0ms) + 4.2s); }
@keyframes orbbolt { 0% { opacity: 1; } 2% { opacity: 0; } 4% { opacity: .8; } 6% { opacity: 0; } 9% { opacity: 1; } 12%, 100% { opacity: 0; } }
.act-web .eyes { animation: webeyes 6s ease-in-out infinite both; animation-delay: calc(var(--act, 0ms) + 1.6s); }
@keyframes webeyes {
0%, 100% { transform: translate(2.6px, -.2px) scaleY(1); }
30%      { transform: translate(3.1px, 0) scaleY(1); }
60%      { transform: translate(2.4px, -.4px) scaleY(1); }
62%      { transform: translate(2.4px, -.4px) scaleY(.1); }
64%      { transform: translate(2.4px, -.4px) scaleY(1); }
}
svg.act-out .claude { animation: actexit .7s ease-in both; }
svg.act-web.act-out .claude { animation-name: actexitweb; }
@keyframes actexit { 0% { transform: translate(0, 0); } 30% { transform: translate(0, -1.5px); } 100% { transform: translate(0, 42px); } }
@keyframes actexitweb { 0% { transform: translate(-10px, 0); } 30% { transform: translate(-10px, -1.5px); } 100% { transform: translate(-10px, 42px); } }
@media (prefers-reduced-motion: reduce) {
.rise, .pop, .zap, .tw, .fall, .wisp, .hiss, .glint { animation: none; opacity: 0; }
.pom-bob { animation: none; }
.scarf-end { animation: none; }
.scroll-text, .orb-mist, .code-col { animation: none; }
.orb-bolt, .orb-mote { animation: none; opacity: 0; }
.swirl { animation-duration: 8s; }
.ladle-x, .ladle-y { animation-duration: 4s; }
}
</style><defs><radialGradient id="glowGrad"><stop offset="0%" class="b-glow" stop-opacity=".75"/><stop offset="100%" class="b-glow" stop-opacity="0"/></radialGradient><linearGradient id="liquidGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" class="b-top"/><stop offset="100%" class="b-bottom"/></linearGradient><radialGradient id="surfaceGlow"><stop offset="0%" class="b-foam" stop-opacity=".9"/><stop offset="100%" class="b-foam" stop-opacity="0"/></radialGradient><linearGradient id="potGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#2a2a30"/><stop offset="18%" stop-color="#4c4c56"/><stop offset="38%" stop-color="#2d2c32"/><stop offset="70%" stop-color="#17161a"/><stop offset="90%" stop-color="#232227"/><stop offset="100%" stop-color="#2f2e34"/></linearGradient><linearGradient id="potShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#000" stop-opacity="0"/><stop offset="55%" stop-color="#000" stop-opacity=".12"/><stop offset="100%" stop-color="#000" stop-opacity=".45"/></linearGradient><linearGradient id="rimGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5c5b65"/><stop offset="45%" stop-color="#2b2a30"/><stop offset="100%" stop-color="#151417"/></linearGradient><linearGradient id="legGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#46454e"/><stop offset="100%" stop-color="#18171b"/></linearGradient><radialGradient id="quillGlow"><stop offset="0%" style="stop-color:var(--magic);stop-opacity:.5"/><stop offset="55%" style="stop-color:var(--magic);stop-opacity:.22"/><stop offset="100%" style="stop-color:var(--magic);stop-opacity:0"/></radialGradient><radialGradient id="underGlow"><stop offset="0%" stop-color="#ff9a45" stop-opacity=".8"/><stop offset="50%" stop-color="#ff6a25" stop-opacity=".35"/><stop offset="100%" stop-color="#ff6a25" stop-opacity="0"/></radialGradient><clipPath id="potClip"><path d="M23 56 C 19 80, 34 99, 60 99 C 86 99, 101 80, 97 56 Z"/></clipPath><g id="rivet"><circle r="1.05" fill="#302f36" stroke="#0e0d10" stroke-width=".3"/><circle cx="-.3" cy="-.35" r=".38" fill="#9a99a3"/></g><clipPath id="liquidClip"><ellipse cx="60" cy="55.5" rx="33" ry="6.5"/></clipPath><clipPath id="peekClip"><rect x="0" y="0" width="120" height="54"/></clipPath><clipPath id="orbClip"><circle cx="0" cy="43.4" r="4.6"/></clipPath><radialGradient id="orbGreen"><stop offset="0%" style="stop-color:var(--code-glow);stop-opacity:.75"/><stop offset="70%" style="stop-color:var(--code-glow);stop-opacity:.35"/><stop offset="100%" style="stop-color:var(--code);stop-opacity:.6"/></radialGradient><radialGradient id="webOrbGrad" cx=".4" cy=".36" r=".7"><stop offset="0%" style="stop-color:var(--orb-in)"/><stop offset="55%" style="stop-color:var(--orb-mid)"/><stop offset="100%" style="stop-color:var(--orb-edge)"/></radialGradient><clipPath id="scrollClip"><rect x="-8.2" y="40.2" width="16.4" height="6.2"/></clipPath><linearGradient id="driftGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" style="stop-color:var(--snow)"/><stop offset="60%" style="stop-color:var(--snow)"/><stop offset="100%" style="stop-color:var(--snow-shade)"/></linearGradient><radialGradient id="driftFireL" gradientUnits="userSpaceOnUse" cx="46" cy="117" r="24"><stop offset="0%" stop-color="#ff9446" stop-opacity=".95"/><stop offset="100%" stop-color="#ff9a4a" stop-opacity="0"/></radialGradient><radialGradient id="driftFireR" gradientUnits="userSpaceOnUse" cx="74" cy="117" r="24"><stop offset="0%" stop-color="#ff9446" stop-opacity=".95"/><stop offset="100%" stop-color="#ff9a4a" stop-opacity="0"/></radialGradient><linearGradient id="iceGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" style="stop-color:var(--ice)" stop-opacity=".95"/><stop offset="100%" style="stop-color:var(--ice)" stop-opacity=".45"/></linearGradient><g id="flake" stroke="var(--flake)" stroke-width=".42" stroke-linecap="round"><line x1="0" y1="-1.3" x2="0" y2="1.3"/><line x1="-1.13" y1="-.65" x2="1.13" y2=".65"/><line x1="-1.13" y1=".65" x2="1.13" y2="-.65"/></g><path id="spark" d="M0 -3 Q0.6 -0.6 3 0 Q0.6 0.6 0 3 Q-0.6 0.6 -3 0 Q-0.6 -0.6 0 -3Z"/><path id="flame" d="M0 0 C-6 0 -7.5 -5.5 -5 -10 C-3.2 -13 -1.5 -15.5 -.4 -20 C1.6 -16 3.6 -14 5 -10.5 C7.2 -6 6 0 0 0Z"/><radialGradient id="emberGrad"><stop offset="0%" stop-color="#ffd27a"/><stop offset="45%" stop-color="#f0612e" stop-opacity=".9"/><stop offset="100%" stop-color="#8a1f0f" stop-opacity="0"/></radialGradient><linearGradient id="logGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4a3328"/><stop offset="100%" stop-color="#1e1410"/></linearGradient><path id="arm" d="M0 0 C 6 -13, 21 -15, 29 -3" fill="none" stroke="var(--b-light)" stroke-width="5" stroke-linecap="round"/></defs><ellipse class="glow" cx="60" cy="50" rx="50" ry="30" fill="url(#glowGrad)"/><g class="flakes"><g class="fall" style="--o:0.0s"><g class="sway" style="--o:0.0s"><use href="#flake" transform="translate(15 6) scale(1.0)"/></g></g><g class="fall" style="--o:3.7s"><g class="sway" style="--o:3.7s"><circle cx="27" cy="2" r="0.75" fill="var(--flake)"/></g></g><g class="fall" style="--o:7.1s"><g class="sway" style="--o:7.1s"><use href="#flake" transform="translate(38 4) scale(0.8)"/></g></g><g class="fall" style="--o:1.8s"><g class="sway" style="--o:1.8s"><circle cx="82" cy="3" r="0.68" fill="var(--flake)"/></g></g><g class="fall" style="--o:5.4s"><g class="sway" style="--o:5.4s"><use href="#flake" transform="translate(93 5) scale(1.1)"/></g></g><g class="fall" style="--o:8.6s"><g class="sway" style="--o:8.6s"><circle cx="105" cy="2" r="0.75" fill="var(--flake)"/></g></g><g class="fall" style="--o:6.2s"><g class="sway" style="--o:6.2s"><circle cx="21" cy="0" r="0.60" fill="var(--flake)"/></g></g><g class="fall" style="--o:2.9s"><g class="sway" style="--o:2.9s"><use href="#flake" transform="translate(99 0) scale(0.75)"/></g></g><g class="fall" style="--o:4.6s"><g class="sway" style="--o:4.6s"><circle cx="64" cy="-2" r="0.60" fill="var(--flake)"/></g></g></g><g class="snow"><path d="M11 122 C 11.5 113.5, 17 108.6, 22.5 110.6 C 25.5 106.8, 32.5 107.6, 35.5 112.4 C 39.5 111.6, 44.5 114.6, 46 122 Z"
fill="url(#driftGrad)" stroke="var(--snow-shade)" stroke-width=".45"/><path class="firelight" d="M11 122 C 11.5 113.5, 17 108.6, 22.5 110.6 C 25.5 106.8, 32.5 107.6, 35.5 112.4 C 39.5 111.6, 44.5 114.6, 46 122 Z" fill="url(#driftFireL)"/><path d="M14 122 C 15.5 117.2, 21 115.4, 25.5 117 C 28.5 115.2, 34 115.8, 37 119 C 39.5 118.4, 42 119.6, 43 122 Z"
fill="url(#driftGrad)" stroke="var(--snow-shade)" stroke-width=".35"/><path class="firelight" d="M14 122 C 15.5 117.2, 21 115.4, 25.5 117 C 28.5 115.2, 34 115.8, 37 119 C 39.5 118.4, 42 119.6, 43 122 Z" fill="url(#driftFireL)"/><g fill="none" stroke="var(--snow-shade)" stroke-width=".4" stroke-linecap="round"><path d="M17 113.6 C 19.5 111.6, 22 111.4, 24 112.2"/> <path d="M27.5 110.6 C 30 109.6, 32.5 110.2, 34 111.6"/><path d="M19 119.6 C 21 118.4, 23.5 118.4, 25 119.2"/> <path d="M30 118.4 C 32 117.6, 34 117.9, 35.5 118.9"/></g><path d="M109 122 C 108.5 114.5, 103.5 109.2, 98 111 C 95 107.4, 88 108.4, 85 113 C 81 112.2, 76 115, 74.5 122 Z"
fill="url(#driftGrad)" stroke="var(--snow-shade)" stroke-width=".45"/><path class="firelight" d="M109 122 C 108.5 114.5, 103.5 109.2, 98 111 C 95 107.4, 88 108.4, 85 113 C 81 112.2, 76 115, 74.5 122 Z" fill="url(#driftFireR)"/><path d="M106 122 C 104.5 117.6, 99.5 115.8, 95 117.4 C 92 115.6, 86.5 116.2, 83.5 119.2 C 81 118.6, 78.5 119.8, 77.5 122 Z"
fill="url(#driftGrad)" stroke="var(--snow-shade)" stroke-width=".35"/><path class="firelight" d="M106 122 C 104.5 117.6, 99.5 115.8, 95 117.4 C 92 115.6, 86.5 116.2, 83.5 119.2 C 81 118.6, 78.5 119.8, 77.5 122 Z" fill="url(#driftFireR)"/><g fill="none" stroke="var(--snow-shade)" stroke-width=".4" stroke-linecap="round"><path d="M103.5 114 C 101 112, 98.5 111.8, 96.5 112.6"/> <path d="M92.5 111 C 90 110, 87.5 110.6, 86 112"/><path d="M101 119.8 C 99 118.6, 96.5 118.6, 95 119.4"/> <path d="M90 118.6 C 88 117.8, 86 118.1, 84.5 119.1"/></g><g fill="#ffffff"><circle cx="20" cy="112.2" r=".35"/> <circle cx="31" cy="109.4" r=".3"/> <circle cx="23.5" cy="117.6" r=".3"/><circle cx="100" cy="112.6" r=".35"/> <circle cx="89" cy="109.8" r=".3"/> <circle cx="96.5" cy="117.9" r=".3"/></g></g><g transform="translate(60 114)"><ellipse class="embers" cx="0" cy="0" rx="18" ry="4.5" fill="url(#emberGrad)"/><g transform="translate(-9 0) scale(.8 .85)"><use href="#flame" class="flame f2" fill="#d9442a" opacity=".9"/></g><g transform="translate(9 0) scale(.75 .8) rotate(4)"><use href="#flame" class="flame f3" fill="#d9442a" opacity=".9"/></g><g transform="scale(1.15 1.1)"><use href="#flame" class="flame f1" fill="#e2552b"/></g><g transform="translate(-5 0) scale(.75 .8) rotate(-6)"><use href="#flame" class="flame f4" fill="#f2843a"/></g><g transform="translate(5 0) scale(.8 .85) rotate(5)"><use href="#flame" class="flame f2" fill="#f2843a"/></g><g transform="scale(.9)"><use href="#flame" class="flame f3" fill="#f59a45"/></g><g transform="translate(-2.5 0) scale(.45 .5)"><use href="#flame" class="flame f1" fill="#ffc94d"/></g><g transform="translate(2.5 0) scale(.45 .55)"><use href="#flame" class="flame f4" fill="#ffc94d"/></g><g transform="scale(.6 .62)"><use href="#flame" class="flame f2" fill="#ffd970"/></g><g transform="scale(.32 .36)"><use href="#flame" class="flame f3" fill="#fff3cf"/></g><circle class="spark"    cx="-4" cy="-8" r=".8" fill="#ffb347"/><circle class="spark s2" cx="3"  cy="-9" r=".6" fill="#ffd27a"/><circle class="spark s3" cx="0"  cy="-7" r=".7" fill="#ff8c3a"/><g transform="rotate(9)"><rect x="-17" y="-1" width="34" height="5" rx="2.5" fill="url(#logGrad)"/><ellipse cx="16" cy="1.5" rx="1.6" ry="2.5" fill="#7a6a5e"/><ellipse cx="16" cy="1.5" rx=".8" ry="1.3" fill="#4a3a30"/><path class="crack" d="M-13 1.2 l3 .7 l2.5 -.9 l3.5 .6" fill="none" stroke="#ff7a2e" stroke-width=".7" stroke-linecap="round"/><path class="crack c2" d="M3 2.6 l3 -.6 l3 .5" fill="none" stroke="#ff9a3e" stroke-width=".6" stroke-linecap="round"/></g><g transform="rotate(-9)"><rect x="-17" y="-1" width="34" height="5" rx="2.5" fill="url(#logGrad)"/><ellipse cx="-16" cy="1.5" rx="1.6" ry="2.5" fill="#7a6a5e"/><ellipse cx="-16" cy="1.5" rx=".8" ry="1.3" fill="#4a3a30"/><path class="crack c2" d="M-8 2.4 l3 -.7 l3 .8 l3 -.5" fill="none" stroke="#ff7a2e" stroke-width=".7" stroke-linecap="round"/><path class="crack" d="M7 1.2 l3 .6 l3 -.4" fill="none" stroke="#ffb04a" stroke-width=".5" stroke-linecap="round"/></g><ellipse cx="0" cy="5" rx="16" ry="1.2" fill="#000" opacity=".18"/></g><g clip-path="url(#peekClip)"><g transform="translate(88 0)"><g class="claude"><g class="wand"><line x1="-11" y1="38.5" x2="-19" y2="32" stroke="#3b2f5c" stroke-width="1.6" stroke-linecap="round"/><g transform="translate(-20 31)"><use href="#spark" class="wandtip" fill="#ffd98a"/></g></g><circle class="zap" cx="-20" cy="31" r="1.4" fill="var(--magic)"/><g class="cmd-charge-wrap" transform="translate(-20 31)"><circle class="cmd-charge" r="3.2" fill="url(#quillGlow)"/><circle class="cmd-core" r=".9" fill="#fff4d6"/></g><g class="ingr"><g class="not-winter"><rect x="-15.2" y="34" width="2.4" height="3.4" rx=".8" fill="#f3e6c9"/><path d="M-18 34.4 C -18 30.6, -10 30.6, -10 34.4 Z" fill="#e0483c"/><circle cx="-15.8" cy="32.6" r=".55" fill="#fff"/><circle cx="-12.6" cy="33.1" r=".45" fill="#fff"/></g><g class="winter-only"><circle cx="-14" cy="33.6" r="2.6" fill="var(--snow)" stroke="var(--snow-shade)" stroke-width=".4"/><path d="M-15.8 34.6 A2.1 2.1 0 0 0 -12 35.3" fill="none" stroke="var(--snow-shade)" stroke-width=".5" stroke-linecap="round"/></g></g><g class="zzz" font-family="ui-rounded, system-ui, sans-serif" font-weight="700" fill="var(--magic)"><text class="zz"    x="8"  y="27" font-size="4">z</text><text class="zz z2" x="8"  y="27" font-size="3.4">z</text><text class="zz z3" x="8"  y="27" font-size="2.8">z</text></g><rect class="leg l1" x="-7.5" y="43.5" width="2.2" height="5" fill="#c4613f"/><rect class="leg l2" x="-3.3" y="43.5" width="2.2" height="5" fill="#c4613f"/><rect class="leg l3" x="1.1"  y="43.5" width="2.2" height="5" fill="#c4613f"/><rect class="leg l4" x="5.3"  y="43.5" width="2.2" height="5" fill="#c4613f"/><rect x="-12.5" y="36.5" width="4" height="4" fill="#d77757"/><rect x="8.5"   y="36.5" width="4" height="4" fill="#d77757"/><rect x="-9" y="32" width="18" height="12" fill="#d77757"/><g class="eyes"><rect x="-5.6" y="35" width="2.2" height="4" fill="#1d1712"/><rect x="1.6"  y="35" width="2.2" height="4" fill="#1d1712"/></g><g class="winter-only"><g class="scarf-end"><rect x="2.6" y="40.6" width="3.2" height="6.6" fill="var(--scarf)"/><rect x="2.6" y="42.6" width="3.2" height="1.1" fill="var(--scarf-stripe)"/><rect x="2.6" y="44.8" width="3.2" height="1.1" fill="var(--scarf-stripe)"/><path d="M2.8 47.2 v1.2 M4.2 47.2 v1.2 M5.6 47.2 v1.2" stroke="var(--scarf)" stroke-width=".55" stroke-linecap="round"/></g><rect x="-9.8" y="39.4" width="19.6" height="2.9" rx="1" fill="var(--scarf)"/><path d="M-7 39.4 v2.9 M-3 39.4 v2.9 M1 39.4 v2.9 M5 39.4 v2.9" stroke="var(--scarf-stripe)" stroke-width="1.1"/></g><g class="reading-scroll" transform="rotate(-3 0 42)"><g class="scroll-pull"><g class="unroll"><path d="M-8.6 39.4 H8.6 V46.6 C 5.6 47.4, 2.6 46.2, 0 47 C -3 47.7, -5.8 46.6, -8.6 47.1 Z" fill="var(--parch)" stroke="var(--parch-edge)" stroke-width=".35"/><g clip-path="url(#scrollClip)"><g class="scroll-text"><path d="M7.2 41.2 h-13.4M7.2 42.8 h-10.2M5.8 44.4 h-12M7.2 46.0 h-8.6M7.2 47.6 h-12.8M7.2 49.2 h-6.4M5.8 50.8 h-11.2M7.2 52.4 h-9.8M7.2 54.0 h-13.4M7.2 55.6 h-10.2M5.8 57.2 h-12M7.2 58.8 h-8.6M7.2 60.4 h-12.8M7.2 62.0 h-6.4M5.8 63.6 h-11.2M7.2 65.2 h-9.8" fill="none" stroke="var(--ink)" stroke-width=".55" stroke-linecap="round" opacity=".75"/></g><g class="edit-text" fill="none" stroke="var(--ink)" stroke-width=".55" stroke-linecap="round" opacity=".75"><path d="M7.2 41 h-10.2 M7.2 42.5 h-12"/><path class="pen-a" pathLength="1" stroke-dasharray="1 1" d="M7.2 44 h-10.2"/><path class="pen-b" pathLength="1" stroke-dasharray="1 1" d="M7.2 45.5 h-12"/></g></g></g><g class="unroll-end"><rect x="-9.2" y="46.4" width="18.4" height="2.2" rx="1.1" fill="var(--parch)" stroke="var(--parch-edge)" stroke-width=".35"/><path d="M-8.4 47.5 h16.8" stroke="var(--parch-edge)" stroke-width=".35" opacity=".7"/></g><rect x="-9.6" y="38.2" width="19.2" height="1.8" rx=".9" fill="var(--roller)"/><circle cx="-9.9" cy="39.1" r="1" fill="var(--roller-end)"/><circle cx="9.9" cy="39.1" r="1" fill="var(--roller-end)"/><rect x="-12.2" y="38.6" width="3.2" height="3.4" fill="#d77757"/><rect class="hold-r" x="9" y="38.6" width="3.2" height="3.4" fill="#d77757"/></g><g class="edit-wand" transform="translate(10.6 40.3)"><g class="wand-conduct"><line x1="0" y1="0" x2="4.4" y2="-5.2" stroke="#3b2f5c" stroke-width="1.2" stroke-linecap="round"/><g transform="translate(4.7 -5.5) scale(.7)"><use href="#spark" class="wandtip" fill="#ffd98a"/></g></g></g><g class="quill-in"><g class="quill-move"><ellipse class="quill-aura" cx="4.2" cy="-5.8" rx="4.4" ry="7.6" transform="rotate(32 4.2 -5.8)" fill="url(#quillGlow)"/><path d="M.2 -.4 L 6.6 -10.6" stroke="var(--fur-shade)" stroke-width=".4" stroke-linecap="round"/><path d="M1.6 -2.6 C 2.2 -6.4, 5 -10.4, 8.4 -11.6 C 8 -8.4, 5.6 -4.4, 2.4 -2.2 Z" fill="var(--fur)" stroke="var(--fur-shade)" stroke-width=".3"/><path d="M3 -4.8 l 1.2 .7 M4.1 -6.6 l 1.3 .7 M5.2 -8.4 l 1.2 .6" stroke="var(--fur-shade)" stroke-width=".25" stroke-linecap="round"/><path d="M0 0 L .9 -1.7 L 1.6 -1.2 Z" fill="#2a2230"/></g></g></g><g class="not-winter" transform="rotate(-10 0 32)"><path d="M-6 31.5 L 1 18 C 2.5 16, 5 16.5, 7 18.5 C 4.5 19, 3.5 21, 3.8 24 L 6 31.5 Z" fill="#5b4b91"/><rect x="-5.4" y="28.6" width="11" height="2.4" fill="#f4a259"/><ellipse cx="0" cy="31.8" rx="10" ry="2.2" fill="#4a3d78"/></g><g class="winter-only" transform="rotate(-6 0 32)"><path d="M-8.6 29.6 C -8.6 22.4, -3.4 17.6, 2.6 17.6 C 8.6 17.6, 13 21.4, 14.2 27.6 C 14.6 29.8, 13.2 31.2, 12 30.4 C 11.6 27.4, 10.2 25, 8 24.2 C 8.9 26, 9.3 27.8, 9 29.6 Z" fill="var(--hat)"/><path d="M3.4 18.2 C 8.4 19.4, 11.6 23, 12.6 28.4 C 11.8 25.4, 9.6 23.2, 7.6 22.8 C 6.4 21, 5 19.6, 3.4 18.2 Z" fill="var(--hat-shade)"/><path d="M8 24.2 C 8.9 26, 9.3 27.8, 9 29.6 L 7.4 29.6 C 7.6 27.6, 7.2 25.6, 6.6 24 Z" fill="var(--hat-shade)" opacity=".7"/><path d="M-6.4 27.6 C -6 23, -3 19.8, 1 19" fill="none" stroke="var(--hat-sheen)" stroke-width=".9" stroke-linecap="round" opacity=".75"/><rect x="-10.6" y="28.4" width="21.2" height="4.6" rx="2.3" fill="var(--fur)"/><g fill="var(--fur)"><circle cx="-9.2" cy="28.9" r="1.2"/> <circle cx="-6.8" cy="28.5" r="1.25"/> <circle cx="-4.3" cy="28.4" r="1.2"/><circle cx="-1.8" cy="28.3" r="1.3"/> <circle cx=".8" cy="28.4" r="1.2"/> <circle cx="3.3" cy="28.4" r="1.25"/><circle cx="5.8" cy="28.5" r="1.2"/> <circle cx="8.3" cy="28.8" r="1.2"/><circle cx="-8.6" cy="32.7" r="1.05"/> <circle cx="-5.8" cy="33" r="1.1"/> <circle cx="-2.9" cy="33.1" r="1.05"/><circle cx="0" cy="33.1" r="1.1"/> <circle cx="2.9" cy="33.1" r="1.05"/> <circle cx="5.8" cy="33" r="1.1"/> <circle cx="8.6" cy="32.7" r="1.05"/></g><g fill="none" stroke="var(--fur-shade)" stroke-width=".35" stroke-linecap="round"><path d="M-8 31.6 l .5 -1.2 M-5.4 32 l .4 -1.4 M-2.6 31.9 l .5 -1.3 M.4 32 l .3 -1.4 M3.2 31.9 l .5 -1.3 M6 31.8 l .4 -1.3 M8.6 31.4 l .3 -1.1"/></g><g class="pom-bob" style="--o:0s"><circle cx="13.4" cy="31.6" r="2.5" fill="var(--fur)"/><g fill="var(--fur)"><circle cx="11.3" cy="30.8" r=".8"/> <circle cx="12.6" cy="29.3" r=".8"/> <circle cx="14.6" cy="29.5" r=".8"/><circle cx="15.7" cy="31.3" r=".8"/> <circle cx="15" cy="33.3" r=".8"/> <circle cx="12.9" cy="34" r=".8"/> <circle cx="11.3" cy="32.8" r=".8"/></g><path d="M12.2 32.6 l .9 -.9 M13.6 33.2 l .5 -1.2 M14.6 32.1 l -.2 -1.1" stroke="var(--fur-shade)" stroke-width=".3" stroke-linecap="round"/><circle cx="12.6" cy="30.6" r=".7" fill="#ffffff" opacity=".7"/></g></g><g class="web-orb"><g class="orb-appear"><g class="orb-bob"><g transform="translate(21.4 41) scale(2) translate(0 -43.4)"><g class="orb-lift"><ellipse cx="0" cy="48.7" rx="4.6" ry="1.4" fill="url(#quillGlow)"/><ellipse cx="0" cy="48.5" rx="2.4" ry=".55" fill="var(--magic)" opacity=".35"/></g><circle class="orb-mote"    cx="-1.6" cy="49.6" r=".22" fill="var(--magic)"/><circle class="orb-mote m2" cx=".4"   cy="49.8" r=".18" fill="var(--magic)"/><circle class="orb-mote m3" cx="1.9"  cy="49.5" r=".2"  fill="var(--magic)"/><circle cx="0" cy="43.4" r="4.6" fill="url(#webOrbGrad)" stroke="var(--orb-edge)" stroke-width=".35"/><g clip-path="url(#orbClip)"><g class="orb-mist"><path d="M-4 44.6 C -2.4 41.6, .6 46.6, 3.6 42.6" fill="none" stroke="#fff" stroke-width=".7" stroke-linecap="round" opacity=".35"/></g><g class="orb-mist m2"><path d="M-3.4 41.6 C -1.6 43.8, 1.6 40.2, 3.4 42.8 M-2.6 46.2 C -1 45, 1.2 47.4, 2.8 45.6" fill="none" stroke="var(--orb-in)" stroke-width=".55" stroke-linecap="round" opacity=".7"/></g><circle class="orb-tint" cx="0" cy="43.4" r="4.7" fill="url(#orbGreen)"/><g class="orb-code" fill="none" stroke="var(--code)" stroke-width=".28" stroke-linecap="round"><g class="code-col c0"><path d="M-3.1 30.05 l.2 -.2 v1.1M-3.1 33.25 l.2 -.2 v1.1M-3.1 34.85 l.2 -.2 v1.1M-3.1 36.45 l.2 -.2 v1.1M-3.1 39.65 l.2 -.2 v1.1M-3.1 42.85 l.2 -.2 v1.1M-3.1 44.45 l.2 -.2 v1.1M-3.1 46.05 l.2 -.2 v1.1"/><path d="M-2.9 28.25 a.32 .55 0 1 0 .01 0M-2.9 31.45 a.32 .55 0 1 0 .01 0M-2.9 37.85 a.32 .55 0 1 0 .01 0M-2.9 41.05 a.32 .55 0 1 0 .01 0"/></g><g class="code-col c1"><path d="M-1.2 30.05 l.2 -.2 v1.1M-1.2 31.65 l.2 -.2 v1.1M-1.2 33.25 l.2 -.2 v1.1M-1.2 34.85 l.2 -.2 v1.1M-1.2 39.65 l.2 -.2 v1.1M-1.2 41.25 l.2 -.2 v1.1M-1.2 42.85 l.2 -.2 v1.1M-1.2 44.45 l.2 -.2 v1.1"/><path d="M-1.0 28.25 a.32 .55 0 1 0 .01 0M-1.0 36.25 a.32 .55 0 1 0 .01 0M-1.0 37.85 a.32 .55 0 1 0 .01 0M-1.0 45.85 a.32 .55 0 1 0 .01 0"/></g><g class="code-col c2"><path d="M0.8 30.05 l.2 -.2 v1.1M0.8 31.65 l.2 -.2 v1.1M0.8 33.25 l.2 -.2 v1.1M0.8 36.45 l.2 -.2 v1.1M0.8 39.65 l.2 -.2 v1.1M0.8 41.25 l.2 -.2 v1.1M0.8 42.85 l.2 -.2 v1.1M0.8 46.05 l.2 -.2 v1.1"/><path d="M1.0 28.25 a.32 .55 0 1 0 .01 0M1.0 34.65 a.32 .55 0 1 0 .01 0M1.0 37.85 a.32 .55 0 1 0 .01 0M1.0 44.25 a.32 .55 0 1 0 .01 0"/></g><g class="code-col c3"><path d="M2.7 28.45 l.2 -.2 v1.1M2.7 30.05 l.2 -.2 v1.1M2.7 31.65 l.2 -.2 v1.1M2.7 34.85 l.2 -.2 v1.1M2.7 36.45 l.2 -.2 v1.1M2.7 38.05 l.2 -.2 v1.1M2.7 39.65 l.2 -.2 v1.1M2.7 41.25 l.2 -.2 v1.1M2.7 44.45 l.2 -.2 v1.1M2.7 46.05 l.2 -.2 v1.1"/><path d="M2.9 33.05 a.32 .55 0 1 0 .01 0M2.9 42.65 a.32 .55 0 1 0 .01 0"/></g></g><g class="orb-bolt" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M-3.4 42.4 l1.1 .7 l.5 -1.1 l1.2 1 l.6 -.9 l1.4 .8" stroke="var(--code-glow)" stroke-width=".9" opacity=".45"/><path d="M-3.4 42.4 l1.1 .7 l.5 -1.1 l1.2 1 l.6 -.9 l1.4 .8" stroke="var(--spark-bolt)" stroke-width=".3"/></g><g class="orb-bolt b2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M-1.8 46.4 l.9 -.9 l.7 .6 l.8 -1.2 l.9 .5 l.8 -.9" stroke="var(--code-glow)" stroke-width=".9" opacity=".45"/><path d="M-1.8 46.4 l.9 -.9 l.7 .6 l.8 -1.2 l.9 .5 l.8 -.9" stroke="var(--spark-bolt)" stroke-width=".3"/></g><circle class="orb-speck"    cx="-1.6" cy="42.2" r=".35" fill="#fff"/><circle class="orb-speck s2" cx="1.8"  cy="44.6" r=".3"  fill="#fff"/><circle class="orb-speck s3" cx=".4"   cy="41"   r=".25" fill="#fff"/><circle class="orb-dim" cx="0" cy="43.4" r="4.7" fill="#241c3a"/></g><ellipse cx="-1.6" cy="41.4" rx="1.3" ry=".8" transform="rotate(-30 -1.6 41.4)" fill="#fff" opacity=".7"/></g></g></g><g transform="translate(10.6 40.3)"><g class="web-wand"><line x1="0" y1="0" x2="4.2" y2="3.4" stroke="#3b2f5c" stroke-width="1.2" stroke-linecap="round"/><g transform="translate(4.5 3.7) scale(.7)"><use href="#spark" class="wandtip" fill="#ffd98a"/></g></g></g></g></g></g></g><path d="M36 86 L44 86 L42.6 101 Q42.3 104 39.8 104 L38.4 104 Q35.8 104 35.7 101 Z" fill="url(#legGrad)" stroke="var(--pot-line)" stroke-width="1"/><path d="M76 86 L84 86 L84.3 101 Q84.2 104 81.6 104 L80.2 104 Q77.7 104 77.4 101 Z" fill="url(#legGrad)" stroke="var(--pot-line)" stroke-width="1"/><path class="firelight" d="M42.9 91 L42.3 101" stroke="#ff8a3d" stroke-width="1.1" stroke-linecap="round"/><path class="firelight" d="M77.1 91 L77.7 101" stroke="#ff8a3d" stroke-width="1.1" stroke-linecap="round"/><path d="M23 56 C 19 80, 34 99, 60 99 C 86 99, 101 80, 97 56 Z" fill="url(#potGrad)" stroke="var(--pot-line)" stroke-width="1.5"/><g clip-path="url(#potClip)"><rect x="18" y="50" width="84" height="52" fill="url(#potShade)"/><g fill="#000" opacity=".2"><ellipse cx="40" cy="80" rx="2.2" ry="1.4"/><ellipse cx="70" cy="86" rx="2.6" ry="1.6"/><ellipse cx="55" cy="92" rx="2" ry="1.2"/><ellipse cx="82" cy="76" rx="1.8" ry="1.2"/><ellipse cx="33" cy="74" rx="1.6" ry="1.1"/><ellipse cx="62" cy="79" rx="1.4" ry="1"/></g><g fill="#fff" opacity=".06"><ellipse cx="39.6" cy="79.3" rx="2" ry="1"/><ellipse cx="69.5" cy="85.2" rx="2.3" ry="1.1"/><ellipse cx="54.6" cy="91.4" rx="1.8" ry=".9"/><ellipse cx="81.6" cy="75.4" rx="1.6" ry=".8"/><ellipse cx="32.7" cy="73.4" rx="1.4" ry=".8"/><ellipse cx="61.6" cy="78.4" rx="1.2" ry=".7"/></g><g fill="#8a4a2a" opacity=".3"><ellipse cx="76" cy="82" rx="1.6" ry="1"/><ellipse cx="45" cy="88" rx="1.2" ry=".8"/><ellipse cx="87" cy="71" rx="1" ry=".7"/><ellipse cx="51" cy="76.5" rx=".8" ry=".6"/></g><ellipse class="underglow" cx="60" cy="101" rx="30" ry="12" fill="url(#underGlow)"/><path d="M21 66 C 40 74.5, 80 74.5, 99 66" fill="none" stroke="#141317" stroke-width="3.2"/><path d="M21 64.9 C 40 73.3, 80 73.3, 99 64.9" fill="none" stroke="#5a5962" stroke-width=".55" opacity=".7"/></g><use href="#rivet" x="28" y="68.6"/><use href="#rivet" x="38" y="70.9"/><use href="#rivet" x="49" y="72"/><use href="#rivet" x="60" y="72.4"/><use href="#rivet" x="71" y="72"/><use href="#rivet" x="82" y="70.9"/><use href="#rivet" x="92" y="68.6"/><path d="M30 64 C 29.5 74, 34 84, 43 90" fill="none" stroke="#c9c8d2" stroke-opacity=".2" stroke-width="2.6" stroke-linecap="round"/><path d="M30.4 66 C 30.2 74, 34 82, 41 87.5" fill="none" stroke="#e6e5ee" stroke-opacity=".3" stroke-width=".7" stroke-linecap="round"/><circle cx="18.6" cy="64" r="3.6" fill="none" stroke="var(--pot-line)" stroke-width="2.8"/><circle cx="18.6" cy="64" r="3.6" fill="none" stroke="#2c2b31" stroke-width="1.8"/><path d="M15.4 62.6 A3.6 3.6 0 0 1 19.6 60.5" fill="none" stroke="#8e8d97" stroke-width=".5"/><rect x="20.5" y="59.6" width="3.6" height="3.2" rx=".8" fill="#2c2b31" stroke="var(--pot-line)" stroke-width=".6"/><circle cx="101.4" cy="64" r="3.6" fill="none" stroke="var(--pot-line)" stroke-width="2.8"/><circle cx="101.4" cy="64" r="3.6" fill="none" stroke="#2c2b31" stroke-width="1.8"/><path d="M98.2 62.6 A3.6 3.6 0 0 1 102.4 60.5" fill="none" stroke="#8e8d97" stroke-width=".5"/><rect x="95.9" y="59.6" width="3.6" height="3.2" rx=".8" fill="#2c2b31" stroke="var(--pot-line)" stroke-width=".6"/><ellipse cx="60" cy="55" rx="38.5" ry="9.2" fill="url(#rimGrad)" stroke="var(--pot-line)" stroke-width="1.5"/><path d="M35 48 A38.5 9.2 0 0 1 85 48" fill="none" stroke="#7a7984" stroke-width=".5" opacity=".6"/><path d="M30 59.67 A36.5 8.2 0 0 0 75 62.47" fill="none" stroke="#9a99a3" stroke-width=".6" opacity=".55"/><ellipse cx="60" cy="55" rx="34.5" ry="7.2" fill="#0f0e11"/><g class="snow"><ellipse cx="60" cy="55.5" rx="36.6" ry="8.3" pathLength="100" fill="none" stroke="var(--snow-shade)"
stroke-width="3.1" stroke-linecap="round" stroke-dasharray="13 6 9 8 16 5 7 9 12 4 6 5"/><ellipse cx="60" cy="55" rx="36.6" ry="8.2" pathLength="100" fill="none" stroke="var(--snow)"
stroke-width="2.7" stroke-linecap="round" stroke-dasharray="13 6 9 8 16 5 7 9 12 4 6 5"/><g fill="var(--snow-shade)"><ellipse cx="94.2" cy="57.9" rx="3.46" ry="2.10"/> <ellipse cx="96.3" cy="56.0" rx="2.06" ry="1.25"/> <ellipse cx="89.1" cy="60.0" rx="2.39" ry="1.45"/> <ellipse cx="64.5" cy="63.1" rx="2.80" ry="1.70"/><ellipse cx="56.8" cy="63.2" rx="1.65" ry="1.00"/> <ellipse cx="26.7" cy="58.4" rx="3.46" ry="2.10"/> <ellipse cx="32.7" cy="60.5" rx="2.06" ry="1.25"/> <ellipse cx="23.5" cy="55.6" rx="2.39" ry="1.45"/><ellipse cx="30.6" cy="50.1" rx="2.80" ry="1.70"/> <ellipse cx="34.5" cy="49.1" rx="1.65" ry="1.00"/> <ellipse cx="67.8" cy="47.0" rx="3.46" ry="2.10"/> <ellipse cx="59.5" cy="46.8" rx="2.06" ry="1.25"/><ellipse cx="76.8" cy="47.7" rx="2.39" ry="1.45"/> <ellipse cx="91.7" cy="50.9" rx="2.80" ry="1.70"/> <ellipse cx="94.0" cy="51.9" rx="1.65" ry="1.00"/></g><g fill="var(--snow)"><ellipse cx="94.2" cy="57.0" rx="3.26" ry="1.93"/> <ellipse cx="96.3" cy="55.4" rx="1.94" ry="1.15"/> <ellipse cx="89.1" cy="59.3" rx="2.25" ry="1.33"/> <ellipse cx="64.5" cy="62.4" rx="2.63" ry="1.56"/><ellipse cx="56.8" cy="62.7" rx="1.55" ry="0.92"/> <ellipse cx="26.7" cy="57.5" rx="3.26" ry="1.93"/> <ellipse cx="32.7" cy="59.9" rx="1.94" ry="1.15"/> <ellipse cx="23.5" cy="55.0" rx="2.25" ry="1.33"/><ellipse cx="30.6" cy="49.4" rx="2.63" ry="1.56"/> <ellipse cx="34.5" cy="48.7" rx="1.55" ry="0.92"/> <ellipse cx="67.8" cy="46.0" rx="3.26" ry="1.93"/> <ellipse cx="59.5" cy="46.2" rx="1.94" ry="1.15"/><ellipse cx="76.8" cy="47.1" rx="2.25" ry="1.33"/> <ellipse cx="91.7" cy="50.1" rx="2.63" ry="1.56"/> <ellipse cx="94.0" cy="51.5" rx="1.55" ry="0.92"/></g><g fill="#ffffff" opacity=".85"><ellipse cx="93.1" cy="56.0" rx="1.47" ry="0.63"/> <ellipse cx="63.6" cy="61.5" rx="1.19" ry="0.51"/> <ellipse cx="25.6" cy="56.4" rx="1.47" ry="0.63"/> <ellipse cx="29.7" cy="48.5" rx="1.19" ry="0.51"/><ellipse cx="66.7" cy="45.0" rx="1.47" ry="0.63"/> <ellipse cx="90.9" cy="49.3" rx="1.19" ry="0.51"/></g><path d="M15.3 62.5 A3.6 3.6 0 0 1 21.9 62.5" fill="none" stroke="var(--snow)" stroke-width="2.2" stroke-linecap="round"/><path d="M98.1 62.5 A3.6 3.6 0 0 1 104.7 62.5" fill="none" stroke="var(--snow)" stroke-width="2.2" stroke-linecap="round"/><g fill="url(#iceGrad)" stroke="var(--snow-shade)" stroke-width=".22" stroke-linejoin="round"><path d="M15.5 67.0 L 17.2 67.0 C 17.1 70.3, 16.6 73.7, 16.3 76.5 C 16.0 73.7, 15.6 70.3, 15.5 67.0 Z"/><path d="M17.2 67.6 L 19.5 67.6 C 19.4 73.5, 18.8 79.5, 18.4 84.6 C 18.0 79.5, 17.4 73.5, 17.2 67.6 Z"/><path d="M19.6 67.2 L 21.2 67.2 C 21.1 69.7, 20.7 72.1, 20.4 74.2 C 20.1 72.1, 19.7 69.7, 19.6 67.2 Z"/><path d="M98.8 67.2 L 100.4 67.2 C 100.3 70.0, 99.9 72.8, 99.6 75.2 C 99.3 72.8, 98.9 70.0, 98.8 67.2 Z"/><path d="M100.4 67.6 L 102.8 67.6 C 102.7 73.9, 102.0 80.2, 101.6 85.6 C 101.2 80.2, 100.5 73.9, 100.4 67.6 Z"/><path d="M102.7 67.0 L 104.3 67.0 C 104.2 70.7, 103.8 74.3, 103.5 77.5 C 103.2 74.3, 102.8 70.7, 102.7 67.0 Z"/></g><g stroke="#ffffff" stroke-width=".35" stroke-linecap="round" opacity=".9"><path d="M15.9 67.6 L 16.2 73.8"/> <path d="M17.9 68.2 L 18.2 79.8"/> <path d="M20.0 67.8 L 20.3 72.2"/> <path d="M100.0 67.8 L 99.7 73.0"/> <path d="M102.1 68.2 L 101.8 80.6"/> <path d="M103.9 67.6 L 103.6 74.6"/></g><g class="firelight" stroke="#ffb066" stroke-width=".45" stroke-linecap="round"><path d="M16.7 69.4 L 16.4 75.1"/> <path d="M19.0 71.8 L 18.6 82.0"/> <path d="M20.8 69.0 L 20.5 73.2"/> <path d="M99.2 69.2 L 99.5 74.0"/> <path d="M101.0 72.1 L 101.4 82.9"/> <path d="M103.1 69.6 L 103.4 75.9"/></g><g transform="translate(18.4 84.0) scale(.45)"><use href="#spark" class="glint" style="--o:0s" fill="#ffd9a0"/></g><g transform="translate(101.6 85.0) scale(.45)"><use href="#spark" class="glint" style="--o:2.5s" fill="#ffd9a0"/></g></g><ellipse cx="60" cy="55.3" rx="34" ry="6.9" fill="none" stroke="var(--b-glow)" stroke-width=".5" opacity=".35"/><g clip-path="url(#liquidClip)"><rect x="20" y="45" width="80" height="20" fill="url(#liquidGrad)"/><g transform="translate(60 55.5) scale(1 .21)"><g class="swirl"><use href="#arm"/><use href="#arm" transform="rotate(180)"/><use href="#arm" transform="rotate(90) scale(.6)" opacity=".6"/><use href="#arm" transform="rotate(270) scale(.6)" opacity=".6"/><circle r="16" fill="none" stroke="var(--b-light)" stroke-width="3" stroke-dasharray="10 8" opacity=".7"/></g></g><ellipse class="glow" cx="56" cy="54.5" rx="20" ry="4" fill="url(#surfaceGlow)"/><g class="drift"><circle class="pop"    cx="46" cy="56" r="1.6" fill="none" stroke="var(--b-foam)" stroke-width=".8"/><circle class="pop d1" cx="72" cy="54" r="1.4" fill="none" stroke="var(--b-foam)" stroke-width=".8"/><circle class="pop d2" cx="63" cy="58" r="1.2" fill="none" stroke="var(--b-foam)" stroke-width=".8"/><circle class="pop d3" cx="38" cy="54.5" r="1.1" fill="none" stroke="var(--b-foam)" stroke-width=".7"/><circle class="pop d4" cx="80" cy="56.5" r="1.3" fill="none" stroke="var(--b-foam)" stroke-width=".7"/><circle class="pop d5" cx="55" cy="52.5" r="1"   fill="none" stroke="var(--b-foam)" stroke-width=".7"/><g class="bulge"><circle cx="52" cy="57.5" r="2" fill="var(--b-bubble)" stroke="var(--b-foam)" stroke-width=".5"/><circle cx="51.3" cy="56.8" r=".55" fill="#fff4dc"/></g><g class="bulge b2"><circle cx="75" cy="55" r="1.6" fill="var(--b-bubble)" stroke="var(--b-foam)" stroke-width=".5"/><circle cx="74.4" cy="54.4" r=".45" fill="#fff4dc"/></g><g class="bulge b3"><circle cx="41" cy="56.2" r="1.4" fill="var(--b-bubble)" stroke="var(--b-foam)" stroke-width=".5"/><circle cx="40.5" cy="55.7" r=".4" fill="#fff4dc"/></g></g></g><ellipse class="orbit" cx="60" cy="56" rx="45" ry="12" fill="none" stroke="var(--magic)"
stroke-width=".9" stroke-dasharray="0.1 4.9" stroke-linecap="round" opacity=".7"/><g fill="none" stroke="var(--steam)" stroke-width="1.5" stroke-linecap="round"><path class="wisp" style="--o:40.0s" d="M47 50.5 c -2.00 -3.50, 2.00 -6.00, 0 -9.50 c -2.00 -3.50, 2.00 -6.00, 0 -9.50"/><path class="wisp" style="--o:36.9s" d="M76 50.9 c 1.70 -2.98, -1.70 -5.10, 0 -8.07 c 1.70 -2.98, -1.70 -5.10, 0 -8.07"/><path class="wisp" style="--o:32.7s" d="M36 51.3 c -1.90 -3.32, 1.90 -5.70, 0 -9.03 c -1.90 -3.32, 1.90 -5.70, 0 -9.03"/><path class="wisp" style="--o:30.0s" d="M64 50.5 c 2.20 -3.85, -2.20 -6.60, 0 -10.45 c 2.20 -3.85, -2.20 -6.60, 0 -10.45"/><path class="wisp" style="--o:26.4s" d="M84 50.9 c -1.60 -2.80, 1.60 -4.80, 0 -7.60 c -1.60 -2.80, 1.60 -4.80, 0 -7.60"/><path class="wisp" style="--o:22.0s" d="M53 51.3 c 2.00 -3.50, -2.00 -6.00, 0 -9.50 c 2.00 -3.50, -2.00 -6.00, 0 -9.50"/><path class="wisp" style="--o:19.1s" d="M41 50.5 c -1.80 -3.15, 1.80 -5.40, 0 -8.55 c -1.80 -3.15, 1.80 -5.40, 0 -8.55"/><path class="wisp" style="--o:15.8s" d="M71 50.9 c 2.10 -3.68, -2.10 -6.30, 0 -9.97 c 2.10 -3.68, -2.10 -6.30, 0 -9.97"/><path class="wisp" style="--o:11.8s" d="M58 51.3 c -1.70 -2.98, 1.70 -5.10, 0 -8.07 c -1.70 -2.98, 1.70 -5.10, 0 -8.07"/><path class="wisp" style="--o:9.0s" d="M80 50.5 c 1.90 -3.32, -1.90 -5.70, 0 -9.03 c 1.90 -3.32, -1.90 -5.70, 0 -9.03"/><path class="wisp" style="--o:5.2s" d="M44 50.9 c -2.20 -3.85, 2.20 -6.60, 0 -10.45 c -2.20 -3.85, 2.20 -6.60, 0 -10.45"/><path class="wisp" style="--o:2.6s" d="M68 51.3 c 1.80 -3.15, -1.80 -5.40, 0 -8.55 c 1.80 -3.15, -1.80 -5.40, 0 -8.55"/></g><g class="ladle-x"><g class="ladle-y"><circle class="aura" cx="48" cy="22" r="6" fill="var(--magic)"/><line x1="60" y1="55" x2="48" y2="22" stroke="#7a4b2f" stroke-width="4" stroke-linecap="round"/><line x1="59" y1="52" x2="48.6" y2="23.5" stroke="#b47a50" stroke-width="1.3" stroke-linecap="round"/><circle cx="48" cy="22" r="2.8" fill="#8f5a38"/><ellipse cx="60" cy="55.6" rx="5.5" ry="1.8" fill="var(--b-bubble)" stroke="var(--b-foam)" stroke-width=".8"/></g></g><g transform="translate(35 17)"><use href="#spark" class="tw" fill="var(--magic)"/></g><g transform="translate(57 12)"><use href="#spark" class="tw d1" fill="var(--magic)"/></g><g transform="translate(39 30)"><use href="#spark" class="tw d2" fill="#ffd98a"/></g><g transform="translate(63 24)"><use href="#spark" class="tw d3" fill="var(--magic)"/></g><circle class="rise"    cx="47" cy="50" r="1.8" fill="var(--b-light)"/><circle class="rise d2" cx="70" cy="50" r="1.4" fill="var(--b-light)"/><circle class="rise d4" cx="58" cy="50" r="1.1" fill="var(--b-light)"/><text class="rise glyph d1" x="66" y="50">&lt;/&gt;</text><text class="rise glyph d3" x="40" y="50">{ }</text><text class="rise glyph d4" x="72" y="48">01</text><g class="toss"><g class="not-winter"><rect x="72.8" y="34" width="2.4" height="3.4" rx=".8" fill="#f3e6c9"/><path d="M70 34.4 C 70 30.6, 78 30.6, 78 34.4 Z" fill="#e0483c"/><circle cx="72.2" cy="32.6" r=".55" fill="#fff"/><circle cx="75.4" cy="33.1" r=".45" fill="#fff"/></g><g class="winter-only"><circle cx="74" cy="33.6" r="2.6" fill="var(--snow)" stroke="var(--snow-shade)" stroke-width=".4"/><path d="M72.2 34.6 A2.1 2.1 0 0 0 76 35.3" fill="none" stroke="var(--snow-shade)" stroke-width=".5" stroke-linecap="round"/></g></g><ellipse class="splash" cx="63" cy="55.5" rx="3" ry="1" fill="none" stroke="var(--b-foam)" stroke-width=".8"/><circle class="drop"    cx="62" cy="54.5" r=".8" fill="var(--b-light)"/><circle class="drop d2" cx="64" cy="54.5" r=".7" fill="var(--b-light)"/><g class="winter-only" fill="var(--steam)"><circle class="hiss"    cx="63" cy="52" r="2.4"/><circle class="hiss h2" cx="60.6" cy="51" r="1.8"/><circle class="hiss h3" cx="65.4" cy="50.6" r="1.6"/></g><g class="cmd-fx"><g transform="translate(68 31)"><g class="cmd-spark s0"><use href="#spark" transform="scale(.55)" fill="#ffd98a"/></g></g><g transform="translate(68 31)"><g class="cmd-spark s1"><use href="#spark" transform="scale(.42)" fill="var(--magic)"/></g></g><g transform="translate(68 31)"><g class="cmd-spark s2"><use href="#spark" transform="scale(.55)" fill="#ffd98a"/></g></g><g transform="translate(68 31)"><g class="cmd-spark s3"><use href="#spark" transform="scale(.42)" fill="var(--magic)"/></g></g><g transform="translate(68 31)"><g class="cmd-spark s4"><use href="#spark" transform="scale(.55)" fill="#ffd98a"/></g></g><ellipse class="cmd-glow" cx="58" cy="55.9" rx="9" ry="2.6" fill="url(#quillGlow)"/><ellipse class="cmd-ripple" cx="58" cy="55.9" rx="3" ry=".9" fill="none" stroke="var(--b-foam)" stroke-width=".6"/><ellipse class="cmd-ripple r2" cx="58" cy="55.9" rx="3" ry=".9" fill="none" stroke="var(--b-foam)" stroke-width=".5"/><circle class="cmd-bubble"    cx="52.6" cy="56.2" r=".9"  fill="none" stroke="var(--b-foam)" stroke-width=".55"/><circle class="cmd-bubble b2" cx="60.6" cy="57"   r="1.1" fill="none" stroke="var(--b-foam)" stroke-width=".55"/><circle class="cmd-bubble b3" cx="64.2" cy="55.5" r=".8"  fill="none" stroke="var(--b-foam)" stroke-width=".55"/></g></svg>`

// Picks the right look: "resting" when Claude is done, the brew color, what the critter is
// doing (v1.2: reading, editing, running a command, searching the web), and (in December)
// the winter look: snow on the rim and a few flakes drifting down.
//
// Every change hands the panel a fresh copy of the drawing, which would restart every
// animation. So each copy is told what time it is, and the critter's 30-second routine,
// the 2-second stir and whatever the critter is busy with carry on exactly where they were.
function drawing(isWorking: boolean, brew: Brew, doing: Activity, width: number): string {
  const isDecember = new Date().getMonth() === 11 // months count from 0, so 11 = December
  const busy = isWorking && doing.act !== 'none'
  const classes = [
    isWorking ? '' : 'resting',
    brew === 'orange' ? '' : 'brew-' + brew,
    isDecember ? 'winter' : '',
    busy ? 'act-' + doing.act : '',
    busy && doing.isLeaving ? 'act-out' : '',
  ]
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
  const now = Date.now()
  const critter = (now + doing.routineOffset) % 30000 // where we are in the critter's routine
  const stir = now % 2000 // where we are in one stir around the pot
  const snow = now % 40000 // the 40s clock: steam (all year) + winter snowflakes, scarf, pom-pom, icicle glints
  const sync =
    '.claude,.eyes,.zap,.wand,.ingr,.toss,.splash,.drop,.hiss{animation-delay:-' + critter + 'ms}' +
    '.swirl,.ladle-x{animation-delay:-' + stir + 'ms}' +
    '.ladle-y{animation-delay:-' + (stir + 500) + 'ms}' +
    'svg{--sync:-' + snow + 'ms;--act:-' + Math.max(0, now - doing.since) + 'ms}'
  const svg = BASE_SVG.replace('</svg>', '<style>' + sync + '</style></svg>').replace(
    'width="360" height="425"',
    'width="' + width + '" height="' + Math.round(width * ASPECT) + '"',
  )
  return classes ? svg.replace('<svg ', '<svg class="' + classes + '" ') : svg
}

// The drawing's shape (425 tall for every 360 wide) and its largest size.
const ASPECT = 425 / 360
const MAX_WIDTH = 360
// The panel reports its height in rows of text, not pixels. This is about one row's height
// in the desktop app (a slight underestimate, so the cauldron always fits).
const ROW_PX = 18
// How wide the cauldron can be so its whole height fits in a panel `rows` tall.
// The panel already shrinks it to fit the width, so only the height needs working out.
function fitWidth(rows: number): number {
  if (!(rows >= 4)) return MAX_WIDTH // not measured yet: draw full size
  const fits = Math.floor(((rows - 1) * ROW_PX) / ASPECT) // one row spare for breathing room
  return Math.max(80, Math.min(MAX_WIDTH, fits))
}

const PANE = 'claudron'
// true while Claude is working on a reply
const working = atom({ plugin: 'claudron', key: 'working' } as const, false, { shape: 'working-1' })
// false after `/claudron off` (lasts for this session only; every new session starts on)
const enabled = atom({ plugin: 'claudron', key: 'enabled' } as const, true, { shape: 'enabled-1' })
// the brew's color: orange = working, purple = nearly done, green = finished, red = something failed
const brew = atom({ plugin: 'claudron', key: 'brew' } as const, 'orange' as Brew, { shape: 'brew-1' })

// v1.2: what the critter is doing. `since` is when it started (so redraws carry on smoothly),
// `isLeaving` is the short hop back down behind the rim, and `routineOffset` restarts the usual
// 30-second routine from a ducked-down moment afterwards, so the critter never just vanishes.
const activity = atom(
  { plugin: 'claudron', key: 'activity' } as const,
  { act: 'none', since: 0, isLeaving: false, routineOffset: 0 } as Activity,
  { shape: 'activity-1' },
)

// Which pose goes with which of Claude's tools (only the tool's name is ever looked at)
function poseFor(tool: string): Act | undefined {
  if (/^(Read|Grep|Glob|LS|NotebookRead)$/.test(tool)) return 'read'
  if (/^(Edit|MultiEdit|Write|NotebookEdit)$/.test(tool)) return 'edit'
  if (/^(Bash|BashOutput|KillShell|PowerShell)$/.test(tool)) return 'cmd'
  if (/^(WebSearch|WebFetch)$/.test(tool) || /Browser|chrome/i.test(tool)) return 'web'
  return undefined // any other tool: the critter keeps doing what it's doing
}

// The calm-pace rules: each pose shows for at least MIN_SHOW, the critter goes back to its
// usual routine after IDLE with no tools, and the hop back down takes LEAVE_MS.
const MIN_SHOW = 4000
const IDLE = 6000
const LEAVE_MS = 700
// the moment in the routine where the critter is ducked down, just before it pops up again
const ROUTINE_DUCKED = 27300

// Quick copies, so the timers below can decide without reading state. (Times come from
// $.clock.now(), the same clock as Date.now() in the app, and one a test can move.)
let doing: Activity = { act: 'none', since: 0, isLeaving: false, routineOffset: 0 }
let pending: Act | undefined
let switchTimer: { cancel: () => void } | undefined
let idleTimer: { cancel: () => void } | undefined
let leaveTimer: { cancel: () => void } | undefined

async function show($: EngineInterface, next: Activity) {
  doing = next
  await update($, activity, () => next)
}

// Switch to a pose. Reading and editing share the scroll, so switching between those two
// carries straight on with the scroll already open. Any other switch first hops back down
// behind the rim (putting the old prop away), then pops up with the new one.
async function startPose($: EngineInterface, act: Act) {
  const now = await $.clock.now()
  const sharesScroll = (doing.act === 'read' || doing.act === 'edit') && (act === 'read' || act === 'edit')
  if (doing.act !== 'none' && !doing.isLeaving && !sharesScroll) return leavePose($, act)
  leaveTimer?.cancel()
  pending = undefined
  const since = sharesScroll && !doing.isLeaving ? now - 2600 : now
  await show($, { act, since, isLeaving: false, routineOffset: doing.routineOffset })
}

// Hop back down behind the rim. Then pop up with the `then` pose, if one is waiting, or else
// pick up the usual routine from a ducked-down moment.
async function leavePose($: EngineInterface, then?: Act) {
  pending = then
  if (doing.act === 'none') return
  if (doing.isLeaving) return // already on its way down; the timer below picks up `pending`
  await show($, { ...doing, isLeaving: true })
  leaveTimer?.cancel()
  leaveTimer = $.clock.after(LEAVE_MS, () => void afterLeaving($))
}

async function afterLeaving($: EngineInterface) {
  const now = await $.clock.now()
  if (pending !== undefined) {
    const act = pending
    pending = undefined
    await show($, { act, since: now, isLeaving: false, routineOffset: doing.routineOffset })
    return
  }
  const routineOffset = (((ROUTINE_DUCKED - now) % 30000) + 30000) % 30000
  await show($, { act: 'none', since: now, isLeaving: false, routineOffset })
}

// Put everything back to the usual routine at once (a new reply, or Claude is done).
async function resetPose($: EngineInterface) {
  switchTimer?.cancel()
  idleTimer?.cancel()
  leaveTimer?.cancel()
  pending = undefined
  if (doing.act !== 'none') await show($, { act: 'none', since: await $.clock.now(), isLeaving: false, routineOffset: doing.routineOffset })
}

// Claude is about to use a tool: switch to its pose (or queue it, if the current pose
// hasn't had its minimum time yet), and restart the countdown back to the routine.
async function noticeTool($: EngineInterface, tool: string) {
  const now = await $.clock.now()
  idleTimer?.cancel()
  // (each new tool cancels this countdown and starts a fresh one, so if it runs out, nothing
  // happened for IDLE)
  idleTimer = $.clock.after(IDLE, () => void leavePose($, undefined))
  const act = poseFor(tool)
  if (act === undefined) return
  if (act === doing.act && !doing.isLeaving) {
    pending = undefined
    return
  }
  // on its way down already: come back up with this pose once the hop is done
  if (doing.isLeaving) {
    pending = act
    return
  }
  const shownFor = now - doing.since
  if (doing.act === 'none' || shownFor >= MIN_SHOW) return startPose($, act)
  pending = act
  switchTimer?.cancel()
  switchTimer = $.clock.after(MIN_SHOW - shownFor, () => {
    if (pending !== undefined) void startPose($, pending)
  })
}

// How much text Claude writes in one go (with no tool call) before we call it "nearly done"
const LONG_ANSWER = 500
// The Claude desktop app's "wrap up" step, which comes right before Claude's final message
const isWrapUp = (tool: string) => /wrap_up$/.test(tool)

// a quick copy of the color so we don't have to look it up for every word Claude streams
let current: Brew = 'orange'
async function paint($: EngineInterface, color: Brew) {
  if (current === color) return
  current = color
  await update($, brew, () => color)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    current = await read($, brew)
    doing = await read($, activity)
    await $.command.register({
      name: 'claudron',
      description: 'Turn the Claudron panel on or off for this session',
      argumentHint: '[on|off]',
    })
    if (await read($, enabled)) void $.ui.open({ id: PANE, title: 'Claudron' })
    return next(e)
  })

  on('command.run', { command: 'claudron' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()
    const turnOn = arg === 'on' || (arg === '' && !(await read($, enabled)))
    if (turnOn || arg === '') {
      if (turnOn) await update($, enabled, () => true)
      await $.ui.open({ id: PANE, title: 'Claudron' })
      return { text: 'The Claudron is bubbling in its panel. (/claudron off to put it away)' }
    }
    if (arg === 'off') {
      await update($, enabled, () => false)
      await $.ui.close({ id: PANE })
      return { text: 'The Claudron is off for this session. (/claudron on to bring it back)' }
    }
    return { text: 'Use /claudron on or /claudron off.' }
  })

  // Claude starts a reply: orange brew, stirring (helper agents are ignored)
  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      await update($, working, () => true)
      await paint($, 'orange')
      await resetPose($)
    }
    return next(e)
  })

  // Watch Claude's reply as it streams, to spot the final answer
  on('turn.step', async function* ($, e, next) {
    if (e.agentId !== undefined) return yield* next(e)
    const stream = next(e)
    let textSoFar = 0
    let sawTool = false
    for await (const chunk of stream) {
      if (chunk.kind === 'tool') {
        sawTool = true
        if (isWrapUp(chunk.name)) await paint($, 'purple')       // wrapping up → nearly done
        else if (current === 'purple') await paint($, 'orange')  // false alarm: back to work
      } else if (chunk.kind === 'text' && !sawTool) {
        textSoFar += chunk.text.length
        if (textSoFar > LONG_ANSWER && current !== 'purple') await paint($, 'purple')
      }
      yield chunk
    }
    return await stream.result
  })

  // v1.2: the critter reacts to the tool Claude is about to use.
  // A tool failed → red. The next tool that works → back to orange.
  on('tool.call', async ($, e, next) => {
    if (e.agentId === undefined && !isWrapUp(String(e.tool))) await noticeTool($, String(e.tool))
    const result = await next(e)
    if (e.agentId === undefined && !isWrapUp(String(e.tool))) {
      if (result.deny !== undefined || result.isError) await paint($, 'red')
      else if (current === 'red') await paint($, 'orange')
    }
    return result
  }).catch(($, e, next) => next(e)) // safety net: if anything above breaks, the tool call carries on untouched

  // Claude finished: green if all went well, red if it ended in an error or was stopped
  on('turn.complete', async ($, e, next) => {
    const done = await next(e)
    if (e.agentId === undefined) {
      await resetPose($)
      await update($, working, () => false)
      await paint($, e.reason === 'answer' ? 'green' : 'red')
    }
    return done
  })

  // The panel: just the drawing (a purely visual experience: no text, no buttons)
  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const isWorking = await read($, working)
    const color = await read($, brew)
    const now = await read($, activity)
    const status = isWorking ? (color === 'purple' ? 'almost ready' : 'brewing') : color === 'red' ? 'something went wrong' : 'ready'
    if (e.surface === 'terminal') {
      const { Text } = $.ui.resolve(e)
      return <Text>{'Claudron: ' + status}</Text>
    }
    // Drawn as a picture (not an interactive frame): the panel sizes a picture to fill its
    // width (up to the drawing's own 360px), and the animations still play. The interactive
    // frame stayed at a small default size, and nothing in the Claudron needs clicks or hover.
    // The panel only fits pictures to its width, so the drawing is also made small enough
    // to fit the panel's height (it's asked again whenever the panel is resized).
    const { Box, Svg } = $.ui.resolve(e)
    return (
      <Box flexDirection="column" alignItems="center">
        <Svg
          source={drawing(isWorking, color, now, fitWidth(e.props.scroll.bodyRows))}
          alt={'A bubbling cauldron: Claude is ' + status}
        />
      </Box>
    )
  })
}
