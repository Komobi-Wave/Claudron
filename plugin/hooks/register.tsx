import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Brew } from '../types'

// The cauldron drawing, copied from Claudron/index.html by build_mod.pl.
// Don't edit it here: edit index.html and run the build script again.
const BASE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="425" viewBox="10 6 100 118" role="img" aria-label="A cauldron being stirred: Claude is working">
    <style>
:root {
    --bg: #faf7f2;
    --text: #3a3330;
    --muted: #8a7f78;
    --pot-line: #1c1a20;   /* outline around the pot */
    --magic: #8b6cf0;      /* sparkles + orbit ring */
    --glyph: #a3461a;      /* floating code symbols (deeper so they read on the cream page) */
    --glyph-halo: #fff7ec; /* thin outline so the symbols also read over the dark rim */
    /* winter (December): snow on the rim + falling flakes */
    --snow: #ffffff; --snow-shade: #c3d1e3; --flake: #8fa8c8; --ice: #e4f1ff;
    --steam: #ffffff; --scarf: #2f7f62; --scarf-stripe: #f6ecd6;
    --hat: #9b1c2c; --hat-shade: #6c1220; --hat-sheen: #c8404e; --fur: #ece6dc; --fur-shade: #b9ad9f;
    --card: #ffffff;
    --card-line: #ebe4dc;
    /* the witch's study background (daytime) */
    --wall: #efe4d3; --stone: #e2d3bd; --floor: #c99f73; --floor-line: #b08659;
    --wood: #9b6b43; --wood-dark: #7a5032; --frame: #8a5d3b;
    --sky-top: #9fd0ff; --sky-bottom: #fde7c4;
    /* the cat: black by day */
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
      --card: #23202b; --card-line: #34303e;
      --wall: #26222f; --stone: #2f2a3a; --floor: #3b2f2b; --floor-line: #2b2220;
      --wood: #5c3f2c; --wood-dark: #43301f; --frame: #4d3626;
      --sky-top: #141a3a; --sky-bottom: #3b3a6e;
      /* the cat: ginger by night */
      --cat-fur: #e2884a; --cat-shade: #b25e2a; --cat-light: #f7c08a; --cat-stripe: #c0602a;
      --cat-muzzle: #fbe3c6; --cat-paw: #fbe3c6; --cat-line: #7a3e1c; --cat-eye: #8fd16a;
      --cat-detail: #6b3415; --cat-whisker: #fff4e2; --cat-nose: #e88aa8; --cat-ear: #f2a4a0;
    }
    :root:not([data-theme="light"]) .sun { display: none; }
    :root:not([data-theme="light"]) .moon { display: inline; }
  }

  /* Every moving part has a class; the @keyframes below say how it moves. */

  /* ---- Brew colors: the mod adds one of these classes to the svg ---- */
  svg {            /* orange: working (the default) */
    --b-top: #f7a85c; --b-bottom: #dc7442; --b-light: #ffd08f;
    --b-foam: #ffe0a8; --b-bubble: #f8b46c; --b-glow: #ffb46b;
  }
  svg.brew-purple { /* nearly done: purple, glowing brighter */
    --b-top: #b48cff; --b-bottom: #6a3fd0; --b-light: #e4d4ff;
    --b-foam: #f3ebff; --b-bubble: #c6a8ff; --b-glow: #b083ff;
  }
  svg.brew-green {  /* finished */
    --b-top: #86de8e; --b-bottom: #2e9e5b; --b-light: #cbf5c6;
    --b-foam: #e8ffe2; --b-bubble: #a0e8a6; --b-glow: #8ce592;
  }
  svg.brew-red {    /* something failed */
    --b-top: #f2665a; --b-bottom: #b0261e; --b-light: #ffb4a8;
    --b-foam: #ffd8d0; --b-bubble: #f58a7e; --b-glow: #ff6b5a;
  }
  .b-top    { stop-color: var(--b-top); }
  .b-bottom { stop-color: var(--b-bottom); }
  .b-glow   { stop-color: var(--b-glow); }
  .b-foam   { stop-color: var(--b-foam); }
  /* purple glows stronger and faster; red bubbles a bit more urgently */
  .brew-purple .glow { animation: glowstrong 1.3s ease-in-out infinite; }
  @keyframes glowstrong { 0%, 100% { opacity: .75; } 50% { opacity: 1; filter: brightness(1.25); } }
  .brew-red .bulge { animation-duration: 1.7s; }
  .brew-red .pop   { animation-duration: 1.6s; }

  /* ---- the witch's study background ---- */
  .no-scene .scene { display: none; }
  .moon { display: none; }                 /* light mode shows the sun; dark mode the moon */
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

  /* soft glow behind the pot */
  .glow { animation: glow 3s ease-in-out infinite; }
  @keyframes glow { 0%, 100% { opacity: .55; } 50% { opacity: 1; } }

  /* flames flicker by stretching and leaning from their base, each at its own pace */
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
  /* ember bed and log cracks glow brighter and dimmer */
  .embers, .underglow, .firelight { animation: glow 1.8s ease-in-out infinite; }
  .crack { animation: ember 1.6s ease-in-out infinite; }
  .crack.c2 { animation-delay: -.8s; }
  @keyframes ember { 0%, 100% { opacity: .35; } 50% { opacity: 1; } }
  /* sparks drift up from the fire and fade out */
  .spark { animation: sparkup 1.7s ease-out infinite; opacity: 0; }
  .spark.s2 { animation-delay: .6s; } .spark.s3 { animation-delay: 1.1s; }
  @keyframes sparkup {
    0%   { transform: translate(0, 0); opacity: 0; }
    15%  { opacity: 1; }
    100% { transform: translate(3px, -14px); opacity: 0; }
  }

  /* the swirl inside the liquid spins round and round */
  .swirl { animation: spin 2s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* the ladle: side-to-side + up-and-down, offset by a quarter turn = a circle */
  .ladle-x { animation: lx 1s ease-in-out infinite alternate; transform-origin: 60px 56px; }
  .ladle-y { animation: ly 1s ease-in-out infinite alternate; animation-delay: -.5s; }
  @keyframes lx { from { transform: translateX(-13px) rotate(-7deg); } to { transform: translateX(13px) rotate(7deg); } }
  /* up/down runs "back then front" so the circle goes clockwise, same as the swirl */
  @keyframes ly { from { transform: translateY(2.6px); } to { transform: translateY(-2.6px); } }

  /* sparkles twinkle gently in place around the top of the ladle (they used to ride on the
     ladle and swing with every stir, which looked jittery) */
  .tw { transform-box: fill-box; transform-origin: center; animation: twinkle 3.2s ease-in-out infinite; }
  .tw.d1 { animation-delay: -.8s; } .tw.d2 { animation-delay: -1.6s; } .tw.d3 { animation-delay: -2.4s; }
  @keyframes twinkle {
    0%, 100% { transform: scale(0) rotate(0deg); opacity: 0; }
    50%      { transform: scale(1) rotate(45deg); opacity: 1; }
  }
  .aura { transform-box: fill-box; transform-origin: center; animation: aura 3s ease-in-out infinite; }
  @keyframes aura { 0%, 100% { transform: scale(.7); opacity: .15; } 50% { transform: scale(1.15); opacity: .4; } }

  /* dotted orbit ring slides around the pot */
  .orbit { animation: orbit 3s linear infinite; }
  @keyframes orbit { to { stroke-dashoffset: -30; } }

  /* bubbles popping on the surface */
  .pop { transform-box: fill-box; transform-origin: center; animation: pop 2.4s ease-out infinite; opacity: 0; }
  .pop.d1 { animation-delay: .8s; } .pop.d2 { animation-delay: 1.6s; }
  .pop.d3 { animation-delay: .4s; } .pop.d4 { animation-delay: 1.2s; } .pop.d5 { animation-delay: 2s; }
  /* round bubbles swell, wobble, then burst */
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
  /* the surface bubbles slowly drift with the current */
  .drift { animation: drift 5s ease-in-out infinite alternate; }
  @keyframes drift { from { transform: translateX(-1.5px); } to { transform: translateX(1.5px); } }
  @keyframes pop {
    0%   { transform: scale(0); opacity: 0; }
    30%  { transform: scale(1); opacity: 1; }
    45%  { transform: scale(1.5); opacity: 0; }
    100% { opacity: 0; }
  }

  /* bubbles + code symbols rising out of the pot */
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

  /* ---- Winter (December): snow on the rim and handles, a few flakes drifting down ----
     The mod adds class "winter" to the drawing during December. All flakes share one
     40-second clock (--sync, set by the mod) so a redraw never makes them jump. */
  .snow, .flakes, .winter-only { display: none; }
  .winter .snow, .winter .flakes, .winter .winter-only { display: inline; }
  .winter .not-winter { display: none; }
  /* the scarf's loose end flutters a little */
  .scarf-end { transform-box: fill-box; transform-origin: 50% 0%; animation: flutter 2s ease-in-out infinite alternate; }
  @keyframes flutter { from { transform: rotate(-6deg); } to { transform: rotate(9deg); } }
  /* steam curls: each puff rises and fades over 6 seconds of a 40-second loop; --o is
     40s minus the moment in the loop it starts (all year, not just in December) */
  .wisp { animation: wisp 40s ease-out infinite; opacity: 0; }
  @keyframes wisp {
    0%           { transform: translateY(4px);  opacity: 0; }
    3.5%         { opacity: .5; }
    15%, 100%    { transform: translateY(-10px); opacity: 0; }
  }
  /* a firelit glint winks at the tip of the longest icicles now and then */
  .glint { transform-box: fill-box; transform-origin: center; animation: glint 5s ease-in-out infinite; opacity: 0; }
  @keyframes glint { 0%, 70%, 100% { transform: scale(0); opacity: 0; } 80% { transform: scale(1) rotate(45deg); opacity: 1; } 90% { transform: scale(.2); opacity: 0; } }
  /* the Santa beanie's pom-pom bobs gently */
  .pom-bob { animation: pombob 2s ease-in-out infinite alternate; }
  @keyframes pombob { from { transform: translateY(0); } to { transform: translateY(.7px); } }
  /* the snowball hisses as it lands: a puff of steam (timed with the critter's toss) */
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

  /* ---- The Claude critter: a 30-second routine in three acts ----
     act 1 (0-19%):   pops up, leans in to look, zaps the ladle with its wand, ducks down
     act 2 (35-53%):  pops up holding a mushroom, tosses it in (splash!), happy hops, ducks
     act 3 (66-91%):  hops along the back of the rim, peers into the brew, hops back, ducks */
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
    41%        { transform: translate(0, 0) rotate(8deg); }     /* wind up... */
    42.5%      { transform: translate(0, 0) rotate(-12deg); }   /* ...toss! */
    44%        { transform: translate(0, 0) rotate(0deg); }
    45.5%      { transform: translate(0, -3px) rotate(0deg); }  /* happy hops */
    46.5%      { transform: translate(0, 0) rotate(0deg); }
    48%        { transform: translate(0, -3px) rotate(0deg); }
    49%        { transform: translate(0, 0) rotate(0deg); }
    53%, 66%   { transform: translate(0, 42px) rotate(0deg); }
    68.6%      { transform: translate(0, -3px) rotate(0deg); }
    69.6%      { transform: translate(0, 0) rotate(0deg); }
    71%        { transform: translate(-2.5px, -2.5px) rotate(0deg); }  /* hop, hop, hop along the rim */
    72.2%      { transform: translate(-5px, -.7px) rotate(0deg); }
    73.4%      { transform: translate(-7.5px, -3.2px) rotate(0deg); }
    74.6%      { transform: translate(-10px, -1.3px) rotate(0deg); }
    75.8%      { transform: translate(-12.5px, -3.8px) rotate(0deg); }
    77%        { transform: translate(-15px, -2px) rotate(0deg); }
    79%, 82%   { transform: translate(-15px, -2px) rotate(-10deg); }  /* peers into the brew */
    83%        { transform: translate(-15px, -2px) rotate(0deg); }
    84.2%      { transform: translate(-11px, -3.5px) rotate(0deg); }  /* hops back */
    85.4%      { transform: translate(-7px, -1px) rotate(0deg); }
    86.6%      { transform: translate(-3px, -2.5px) rotate(0deg); }
    87.8%      { transform: translate(0, 0) rotate(0deg); }
    91%, 100%  { transform: translate(0, 42px) rotate(0deg); }
  }
  /* little feet tap while it watches */
  .leg { animation: tap .5s steps(1) infinite; }
  .leg.l2, .leg.l4 { animation-delay: -.25s; }
  @keyframes tap { 0% { transform: translateY(0); } 50% { transform: translateY(-1px); } }
  .eyes { transform-box: fill-box; transform-origin: center; animation: eyeblink 30s infinite; }
  @keyframes eyeblink {
    0%, 6.7%, 7.3%, 12.7%, 13.3%, 44.7%, 45.3%, 79.7%, 80.3%, 100% { transform: scaleY(1); }
    7%, 13%, 45%, 80% { transform: scaleY(.1); }
  }
  /* act 1: the wand's spark zips over to the ladle */
  .zap { animation: zap 30s ease-in infinite; opacity: 0; }
  @keyframes zap {
    0%, 9.9%   { transform: translate(0, 0); opacity: 0; }
    10%        { transform: translate(0, 0); opacity: 1; }
    12%        { transform: translate(-20px, -9px); opacity: 0; }
    12.1%, 100% { opacity: 0; }
  }
  .wandtip { transform-box: fill-box; transform-origin: center; animation: twinkle 1.2s ease-in-out infinite; }
  /* act 2: the wand is put away while it holds the mushroom, which then flies into the pot */
  .wand { animation: wandshow 30s steps(1) infinite; }
  @keyframes wandshow { 0% { opacity: 1; } 35.5% { opacity: 0; } 49% { opacity: 1; } }
  .ingr { animation: ingrshow 30s steps(1) infinite; opacity: 0; }
  @keyframes ingrshow { 0% { opacity: 0; } 35.5% { opacity: 1; } 42.5% { opacity: 0; } }
  /* Anything the critter throws goes inside .toss: it flies on a real arc (a parabola: it
     slows as it rises and speeds up as it falls) in about half a second, tumbling as it goes.
     The splash, drops and steam puff below are timed to the moment it lands (44.3%). */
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
  /* resting: the critter dozes on the rim with little z's floating up */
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

  /* ---- The black cat: a 40-second routine ----
     curled up asleep on the left (0-34%) → stretch + yawn (34-41%) → walk right (41-51%)
     → sits watching the fire, tail swishing, yawns (51-80%) → stretch (80-86%) → walks back (86-98%) */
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
  /* asleep: slow breathing, an occasional ear twitch */
  .cat-breathe { transform-box: fill-box; transform-origin: 50% 100%; animation: breathe 3.4s ease-in-out infinite; }
  @keyframes breathe { 0%, 100% { transform: scale(1, 1); } 50% { transform: scale(1.02, 1.07); } }
  .cat-ear { transform-box: fill-box; transform-origin: 50% 100%; animation: eartwitch 40s infinite; }
  @keyframes eartwitch { 0%, 11%, 12.4%, 24%, 25.4%, 100% { transform: rotate(0deg); } 11.6%, 24.6% { transform: rotate(-25deg); } 12%, 25% { transform: rotate(10deg); } }
  /* walking: legs swing, body bobs, tail sways */
  .cat-leg { transform-box: fill-box; transform-origin: 50% 0%; animation: catstep .45s ease-in-out infinite alternate; }
  .cat-leg.lb { animation-delay: -.45s; }
  @keyframes catstep { from { transform: rotate(-16deg); } to { transform: rotate(16deg); } }
  .cat-bob { animation: catbob .225s ease-in-out infinite alternate; }
  @keyframes catbob { from { transform: translateY(0); } to { transform: translateY(-.5px); } }
  .cat-tail { transform-box: fill-box; transform-origin: 100% 100%; animation: tailswish 2.2s ease-in-out infinite alternate; }
  .cat-tail.up { transform-origin: 100% 100%; animation-duration: 1.4s; }
  @keyframes tailswish { from { transform: rotate(-10deg); } to { transform: rotate(12deg); } }
  /* sitting: blinks and a big yawn; the stretch has its own yawn */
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

  /* "Ready" mode (class="resting" on the svg): no stirring or magic, but the brew
     still turns slowly, the odd bubble pops, and the fire keeps burning */
  .resting .leg, .resting .eyes { animation-play-state: paused; }
  /* the ladle rests leaning to the left, out of the reward's way */
  .resting .ladle-x { animation: none; transform: translateX(-13px) rotate(-7deg); }
  .resting .ladle-y { animation: none; }
  .resting .tw, .resting .aura, .resting .rise, .resting .zap, .resting .wandtip, .resting .orbit,
  .resting .wand, .resting .ingr, .resting .toss, .resting .splash, .resting .drop { animation: none; opacity: 0; }
  .resting .claude { animation: doze 3.4s ease-in-out infinite; }      /* sits on the rim, dozing */
  .resting .eyes { animation: none; transform: scaleY(.15); }          /* eyes closed */
  .resting .swirl { animation-duration: 16s; }
  .resting .pop   { animation-duration: 5s; }
  .resting .bulge { animation-duration: 6s; }
  .resting .bulge.b2, .resting .pop.d1, .resting .pop.d3, .resting .pop.d5 { animation: none; opacity: 0; }

  /* ---- Finish rewards: svg class "show-potion" / "show-spell" / "show-scroll" / "show-heart" / "show-fizzle" ---- */
  .reward, .reward-burst-wrap { display: none; }
  .show-potion .reward-potion, .show-spell .reward-spell, .show-scroll .reward-scroll,
  .show-heart .reward-heart, .show-fizzle .reward-fizzle { display: inline; }
  .show-potion .reward-burst-wrap, .show-spell .reward-burst-wrap, .show-scroll .reward-burst-wrap,
  .show-heart .reward-burst-wrap { display: inline; }
  /* rises out of the brew with a little bounce, then hovers and bobs */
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
  /* sparkle burst: a ring and six sparkles fly outward and fade */
  .reward-ring { transform-box: fill-box; transform-origin: center; animation: ring 1s ease-out both; }
  @keyframes ring { 0% { transform: scale(.3); opacity: 1; } 100% { transform: scale(5); opacity: 0; } }
  .burst { transform-box: fill-box; transform-origin: center; animation: burst 1.1s ease-out both; }
  @keyframes burst {
    0%   { transform: translate(0, 0) scale(.3); opacity: 1; }
    100% { transform: translate(var(--dx), var(--dy)) scale(1.1) rotate(90deg); opacity: 0; }
  }
  .bs1 { --dx: -14px; --dy: -10px; } .bs2 { --dx: 14px;  --dy: -12px; } .bs3 { --dx: -6px; --dy: -18px; }
  .bs4 { --dx: 8px;   --dy: -19px; } .bs5 { --dx: -17px; --dy: -2px; }  .bs6 { --dx: 17px; --dy: -3px; }
  /* fizzle puffs drift up, grow and fade, then stay gone */
  .puff { transform-box: fill-box; transform-origin: center; animation: puff 2.2s ease-out both; }
  .puff.p2 { animation-delay: .25s; } .puff.p3 { animation-delay: .5s; }
  @keyframes puff {
    0%   { transform: translateY(0) scale(.3); opacity: 0; }
    20%  { opacity: .8; }
    100% { transform: translateY(-26px) scale(2.2); opacity: 0; }
  }

  /* hover over a reward: it wiggles and brightens ("pop me!") */
  .reward-rise:hover .reward-bob { animation: wiggle .45s ease-in-out infinite; filter: brightness(1.15); }
  @keyframes wiggle { 0%, 100% { transform: rotate(-9deg) scale(1.05); } 50% { transform: rotate(9deg) scale(1.05); } }
  /* popped: the reward swells, then bursts into a ring of sparkles */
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

  /* Steam, scarf, pom-pom and icicle glints share one 40-second clock (--sync, set by the mod;
     each of their durations divides into 40s) so a redraw never makes anything jump; --o
     staggers them. This rule must come after their own animation rules, or those reset it. */
  .scarf-end, .wisp, .glint, .pom-bob {
    animation-delay: calc(var(--sync, 0ms) - var(--o, 0s)); }

  /* People who turn on "reduce motion" in their system settings get a calmer version */
  @media (prefers-reduced-motion: reduce) {
    .rise, .pop, .zap, .tw, .fall, .wisp, .hiss, .glint { animation: none; opacity: 0; }
    .pom-bob { animation: none; }
    .scarf-end { animation: none; }
    .swirl { animation-duration: 8s; }
    .ladle-x, .ladle-y { animation-duration: 4s; }
  }

</style>
    <defs>
      <radialGradient id="glowGrad">
        <stop offset="0%" class="b-glow" stop-opacity=".75"/>
        <stop offset="100%" class="b-glow" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="liquidGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" class="b-top"/>
        <stop offset="100%" class="b-bottom"/>
      </linearGradient>
      <radialGradient id="surfaceGlow">
        <stop offset="0%" class="b-foam" stop-opacity=".9"/>
        <stop offset="100%" class="b-foam" stop-opacity="0"/>
      </radialGradient>
      <!-- wrought iron: cool grey sheen on the left, near-black on the right -->
      <linearGradient id="potGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#2a2a30"/>
        <stop offset="18%" stop-color="#4c4c56"/>
        <stop offset="38%" stop-color="#2d2c32"/>
        <stop offset="70%" stop-color="#17161a"/>
        <stop offset="90%" stop-color="#232227"/>
        <stop offset="100%" stop-color="#2f2e34"/>
      </linearGradient>
      <!-- darkens the lower half of the pot -->
      <linearGradient id="potShade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#000" stop-opacity="0"/>
        <stop offset="55%" stop-color="#000" stop-opacity=".12"/>
        <stop offset="100%" stop-color="#000" stop-opacity=".45"/>
      </linearGradient>
      <linearGradient id="rimGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#5c5b65"/>
        <stop offset="45%" stop-color="#2b2a30"/>
        <stop offset="100%" stop-color="#151417"/>
      </linearGradient>
      <linearGradient id="legGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#46454e"/>
        <stop offset="100%" stop-color="#18171b"/>
      </linearGradient>
      <!-- warm firelight on the pot's underside -->
      <radialGradient id="underGlow">
        <stop offset="0%" stop-color="#ff9a45" stop-opacity=".8"/>
        <stop offset="50%" stop-color="#ff6a25" stop-opacity=".35"/>
        <stop offset="100%" stop-color="#ff6a25" stop-opacity="0"/>
      </radialGradient>
      <clipPath id="potClip"><path d="M23 56 C 19 80, 34 99, 60 99 C 86 99, 101 80, 97 56 Z"/></clipPath>
      <!-- one iron rivet -->
      <g id="rivet">
        <circle r="1.05" fill="#302f36" stroke="#0e0d10" stroke-width=".3"/>
        <circle cx="-.3" cy="-.35" r=".38" fill="#9a99a3"/>
      </g>
      <!-- the liquid only shows inside the pot's opening -->
      <clipPath id="liquidClip"><ellipse cx="60" cy="55.5" rx="33" ry="6.5"/></clipPath>
      <!-- Claude is only visible above the rim line -->
      <clipPath id="peekClip"><rect x="0" y="0" width="120" height="54"/></clipPath>
      <!-- winter: snow drifts are bright on top, blue-shadowed underneath -->
      <linearGradient id="driftGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" style="stop-color:var(--snow)"/>
        <stop offset="60%" style="stop-color:var(--snow)"/>
        <stop offset="100%" style="stop-color:var(--snow-shade)"/>
      </linearGradient>
      <!-- winter: orange firelight on the sides of the drifts that face the fire -->
      <radialGradient id="driftFireL" gradientUnits="userSpaceOnUse" cx="46" cy="117" r="24">
        <stop offset="0%" stop-color="#ff9446" stop-opacity=".95"/>
        <stop offset="100%" stop-color="#ff9a4a" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="driftFireR" gradientUnits="userSpaceOnUse" cx="74" cy="117" r="24">
        <stop offset="0%" stop-color="#ff9446" stop-opacity=".95"/>
        <stop offset="100%" stop-color="#ff9a4a" stop-opacity="0"/>
      </radialGradient>
      <!-- winter: icicles are solid ice at the top, clearer toward the tip -->
      <linearGradient id="iceGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" style="stop-color:var(--ice)" stop-opacity=".95"/>
        <stop offset="100%" style="stop-color:var(--ice)" stop-opacity=".45"/>
      </linearGradient>
      <!-- a little six-armed snowflake (winter) -->
      <g id="flake" stroke="var(--flake)" stroke-width=".42" stroke-linecap="round">
        <line x1="0" y1="-1.3" x2="0" y2="1.3"/>
        <line x1="-1.13" y1="-.65" x2="1.13" y2=".65"/>
        <line x1="-1.13" y1=".65" x2="1.13" y2="-.65"/>
      </g>
      <!-- a 4-pointed sparkle we reuse in several places -->
      <path id="spark" d="M0 -3 Q0.6 -0.6 3 0 Q0.6 0.6 0 3 Q-0.6 0.6 -3 0 Q-0.6 -0.6 0 -3Z"/>
      <!-- fire pieces -->
      <path id="flame" d="M0 0 C-6 0 -7.5 -5.5 -5 -10 C-3.2 -13 -1.5 -15.5 -.4 -20 C1.6 -16 3.6 -14 5 -10.5 C7.2 -6 6 0 0 0Z"/>
      <radialGradient id="emberGrad">
        <stop offset="0%" stop-color="#ffd27a"/>
        <stop offset="45%" stop-color="#f0612e" stop-opacity=".9"/>
        <stop offset="100%" stop-color="#8a1f0f" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="logGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#4a3328"/>
        <stop offset="100%" stop-color="#1e1410"/>
      </linearGradient>
      <!-- one arm of the swirl (copied and rotated below) -->
      <path id="arm" d="M0 0 C 6 -13, 21 -15, 29 -3" fill="none" stroke="var(--b-light)" stroke-width="5" stroke-linecap="round"/>
    </defs>

    <!-- 1. soft glow -->
    <ellipse class="glow" cx="60" cy="50" rx="50" ry="30" fill="url(#glowGrad)"/>

    <!-- 1b. winter: a few snowflakes drifting down (only in December, svg class "winter") -->
    <g class="flakes">
      <g class="fall" style="--o:0.0s"><g class="sway" style="--o:0.0s"><use href="#flake" transform="translate(15 6) scale(1.0)"/></g></g>
      <g class="fall" style="--o:3.7s"><g class="sway" style="--o:3.7s"><circle cx="27" cy="2" r="0.75" fill="var(--flake)"/></g></g>
      <g class="fall" style="--o:7.1s"><g class="sway" style="--o:7.1s"><use href="#flake" transform="translate(38 4) scale(0.8)"/></g></g>
      <g class="fall" style="--o:1.8s"><g class="sway" style="--o:1.8s"><circle cx="82" cy="3" r="0.68" fill="var(--flake)"/></g></g>
      <g class="fall" style="--o:5.4s"><g class="sway" style="--o:5.4s"><use href="#flake" transform="translate(93 5) scale(1.1)"/></g></g>
      <g class="fall" style="--o:8.6s"><g class="sway" style="--o:8.6s"><circle cx="105" cy="2" r="0.75" fill="var(--flake)"/></g></g>
      <g class="fall" style="--o:6.2s"><g class="sway" style="--o:6.2s"><circle cx="21" cy="0" r="0.60" fill="var(--flake)"/></g></g>
      <g class="fall" style="--o:2.9s"><g class="sway" style="--o:2.9s"><use href="#flake" transform="translate(99 0) scale(0.75)"/></g></g>
      <g class="fall" style="--o:4.6s"><g class="sway" style="--o:4.6s"><circle cx="64" cy="-2" r="0.60" fill="var(--flake)"/></g></g>
    </g>

    <!-- 1c. winter: deep snow drifts either side of the fire (drawn behind the logs),
         warmed orange on the sides facing the flames -->
    <g class="snow">
      <!-- left drift: a tall back mound, a lower front mound -->
      <path d="M11 122 C 11.5 113.5, 17 108.6, 22.5 110.6 C 25.5 106.8, 32.5 107.6, 35.5 112.4 C 39.5 111.6, 44.5 114.6, 46 122 Z"
            fill="url(#driftGrad)" stroke="var(--snow-shade)" stroke-width=".45"/>
      <path class="firelight" d="M11 122 C 11.5 113.5, 17 108.6, 22.5 110.6 C 25.5 106.8, 32.5 107.6, 35.5 112.4 C 39.5 111.6, 44.5 114.6, 46 122 Z" fill="url(#driftFireL)"/>
      <path d="M14 122 C 15.5 117.2, 21 115.4, 25.5 117 C 28.5 115.2, 34 115.8, 37 119 C 39.5 118.4, 42 119.6, 43 122 Z"
            fill="url(#driftGrad)" stroke="var(--snow-shade)" stroke-width=".35"/>
      <path class="firelight" d="M14 122 C 15.5 117.2, 21 115.4, 25.5 117 C 28.5 115.2, 34 115.8, 37 119 C 39.5 118.4, 42 119.6, 43 122 Z" fill="url(#driftFireL)"/>
      <!-- wind-carved ridges and soft shadows -->
      <g fill="none" stroke="var(--snow-shade)" stroke-width=".4" stroke-linecap="round">
        <path d="M17 113.6 C 19.5 111.6, 22 111.4, 24 112.2"/> <path d="M27.5 110.6 C 30 109.6, 32.5 110.2, 34 111.6"/>
        <path d="M19 119.6 C 21 118.4, 23.5 118.4, 25 119.2"/> <path d="M30 118.4 C 32 117.6, 34 117.9, 35.5 118.9"/>
      </g>
      <!-- right drift (a mirror image, shaped a little differently) -->
      <path d="M109 122 C 108.5 114.5, 103.5 109.2, 98 111 C 95 107.4, 88 108.4, 85 113 C 81 112.2, 76 115, 74.5 122 Z"
            fill="url(#driftGrad)" stroke="var(--snow-shade)" stroke-width=".45"/>
      <path class="firelight" d="M109 122 C 108.5 114.5, 103.5 109.2, 98 111 C 95 107.4, 88 108.4, 85 113 C 81 112.2, 76 115, 74.5 122 Z" fill="url(#driftFireR)"/>
      <path d="M106 122 C 104.5 117.6, 99.5 115.8, 95 117.4 C 92 115.6, 86.5 116.2, 83.5 119.2 C 81 118.6, 78.5 119.8, 77.5 122 Z"
            fill="url(#driftGrad)" stroke="var(--snow-shade)" stroke-width=".35"/>
      <path class="firelight" d="M106 122 C 104.5 117.6, 99.5 115.8, 95 117.4 C 92 115.6, 86.5 116.2, 83.5 119.2 C 81 118.6, 78.5 119.8, 77.5 122 Z" fill="url(#driftFireR)"/>
      <g fill="none" stroke="var(--snow-shade)" stroke-width=".4" stroke-linecap="round">
        <path d="M103.5 114 C 101 112, 98.5 111.8, 96.5 112.6"/> <path d="M92.5 111 C 90 110, 87.5 110.6, 86 112"/>
        <path d="M101 119.8 C 99 118.6, 96.5 118.6, 95 119.4"/> <path d="M90 118.6 C 88 117.8, 86 118.1, 84.5 119.1"/>
      </g>
      <!-- tiny glints of ice crystals on the snow -->
      <g fill="#ffffff">
        <circle cx="20" cy="112.2" r=".35"/> <circle cx="31" cy="109.4" r=".3"/> <circle cx="23.5" cy="117.6" r=".3"/>
        <circle cx="100" cy="112.6" r=".35"/> <circle cx="89" cy="109.8" r=".3"/> <circle cx="96.5" cy="117.9" r=".3"/>
      </g>
    </g>

    <!-- 2. fire: glowing ember bed, layered flames, rising sparks, charred logs -->
    <g transform="translate(60 114)">
      <ellipse class="embers" cx="0" cy="0" rx="18" ry="4.5" fill="url(#emberGrad)"/>
      <!-- outer flames: deep red-orange -->
      <g transform="translate(-9 0) scale(.8 .85)"><use href="#flame" class="flame f2" fill="#d9442a" opacity=".9"/></g>
      <g transform="translate(9 0) scale(.75 .8) rotate(4)"><use href="#flame" class="flame f3" fill="#d9442a" opacity=".9"/></g>
      <g transform="scale(1.15 1.1)"><use href="#flame" class="flame f1" fill="#e2552b"/></g>
      <!-- middle flames: orange -->
      <g transform="translate(-5 0) scale(.75 .8) rotate(-6)"><use href="#flame" class="flame f4" fill="#f2843a"/></g>
      <g transform="translate(5 0) scale(.8 .85) rotate(5)"><use href="#flame" class="flame f2" fill="#f2843a"/></g>
      <g transform="scale(.9)"><use href="#flame" class="flame f3" fill="#f59a45"/></g>
      <!-- inner flames: yellow, then a bright core -->
      <g transform="translate(-2.5 0) scale(.45 .5)"><use href="#flame" class="flame f1" fill="#ffc94d"/></g>
      <g transform="translate(2.5 0) scale(.45 .55)"><use href="#flame" class="flame f4" fill="#ffc94d"/></g>
      <g transform="scale(.6 .62)"><use href="#flame" class="flame f2" fill="#ffd970"/></g>
      <g transform="scale(.32 .36)"><use href="#flame" class="flame f3" fill="#fff3cf"/></g>
      <!-- sparks drifting up -->
      <circle class="spark"    cx="-4" cy="-8" r=".8" fill="#ffb347"/>
      <circle class="spark s2" cx="3"  cy="-9" r=".6" fill="#ffd27a"/>
      <circle class="spark s3" cx="0"  cy="-7" r=".7" fill="#ff8c3a"/>
      <!-- charred logs: dark wood, ash-grey ends, glowing cracks -->
      <g transform="rotate(9)">
        <rect x="-17" y="-1" width="34" height="5" rx="2.5" fill="url(#logGrad)"/>
        <ellipse cx="16" cy="1.5" rx="1.6" ry="2.5" fill="#7a6a5e"/>
        <ellipse cx="16" cy="1.5" rx=".8" ry="1.3" fill="#4a3a30"/>
        <path class="crack" d="M-13 1.2 l3 .7 l2.5 -.9 l3.5 .6" fill="none" stroke="#ff7a2e" stroke-width=".7" stroke-linecap="round"/>
        <path class="crack c2" d="M3 2.6 l3 -.6 l3 .5" fill="none" stroke="#ff9a3e" stroke-width=".6" stroke-linecap="round"/>
      </g>
      <g transform="rotate(-9)">
        <rect x="-17" y="-1" width="34" height="5" rx="2.5" fill="url(#logGrad)"/>
        <ellipse cx="-16" cy="1.5" rx="1.6" ry="2.5" fill="#7a6a5e"/>
        <ellipse cx="-16" cy="1.5" rx=".8" ry="1.3" fill="#4a3a30"/>
        <path class="crack c2" d="M-8 2.4 l3 -.7 l3 .8 l3 -.5" fill="none" stroke="#ff7a2e" stroke-width=".7" stroke-linecap="round"/>
        <path class="crack" d="M7 1.2 l3 .6 l3 -.4" fill="none" stroke="#ffb04a" stroke-width=".5" stroke-linecap="round"/>
      </g>
      <!-- soot / ash smudge -->
      <ellipse cx="0" cy="5" rx="16" ry="1.2" fill="#000" opacity=".18"/>
    </g>

    <!-- 3. Claude: a blocky little orange critter that climbs up onto the rim to check the brew -->
    <g clip-path="url(#peekClip)">
      <g transform="translate(88 0)">
        <g class="claude">
          <!-- wand (held in the left arm) + its spark -->
          <g class="wand">
            <line x1="-11" y1="38.5" x2="-19" y2="32" stroke="#3b2f5c" stroke-width="1.6" stroke-linecap="round"/>
            <g transform="translate(-20 31)"><use href="#spark" class="wandtip" fill="#ffd98a"/></g>
          </g>
          <circle class="zap" cx="-20" cy="31" r="1.4" fill="var(--magic)"/>
          <!-- act 2: a little red mushroom, held up before it's tossed in -->
          <g class="ingr">
            <g class="not-winter">
              <rect x="-15.2" y="34" width="2.4" height="3.4" rx=".8" fill="#f3e6c9"/>
              <path d="M-18 34.4 C -18 30.6, -10 30.6, -10 34.4 Z" fill="#e0483c"/>
              <circle cx="-15.8" cy="32.6" r=".55" fill="#fff"/><circle cx="-12.6" cy="33.1" r=".45" fill="#fff"/>
            </g>
            <!-- December: a snowball instead -->
            <g class="winter-only">
              <circle cx="-14" cy="33.6" r="2.6" fill="var(--snow)" stroke="var(--snow-shade)" stroke-width=".4"/>
              <path d="M-15.8 34.6 A2.1 2.1 0 0 0 -12 35.3" fill="none" stroke="var(--snow-shade)" stroke-width=".5" stroke-linecap="round"/>
            </g>
          </g>
          <!-- resting: sleepy z's -->
          <g class="zzz" font-family="ui-rounded, system-ui, sans-serif" font-weight="700" fill="var(--magic)">
            <text class="zz"    x="8"  y="27" font-size="4">z</text>
            <text class="zz z2" x="8"  y="27" font-size="3.4">z</text>
            <text class="zz z3" x="8"  y="27" font-size="2.8">z</text>
          </g>
          <!-- four little legs -->
          <rect class="leg l1" x="-7.5" y="43.5" width="2.2" height="5" fill="#c4613f"/>
          <rect class="leg l2" x="-3.3" y="43.5" width="2.2" height="5" fill="#c4613f"/>
          <rect class="leg l3" x="1.1"  y="43.5" width="2.2" height="5" fill="#c4613f"/>
          <rect class="leg l4" x="5.3"  y="43.5" width="2.2" height="5" fill="#c4613f"/>
          <!-- stubby arms -->
          <rect x="-12.5" y="36.5" width="4" height="4" fill="#d77757"/>
          <rect x="8.5"   y="36.5" width="4" height="4" fill="#d77757"/>
          <!-- body -->
          <rect x="-9" y="32" width="18" height="12" fill="#d77757"/>
          <!-- eyes (shifted left: looking at the pot) -->
          <g class="eyes">
            <rect x="-5.6" y="35" width="2.2" height="4" fill="#1d1712"/>
            <rect x="1.6"  y="35" width="2.2" height="4" fill="#1d1712"/>
          </g>
          <!-- December: a cozy knitted scarf, one end hanging down and fluttering -->
          <g class="winter-only">
            <g class="scarf-end">
              <rect x="2.6" y="40.6" width="3.2" height="6.6" fill="var(--scarf)"/>
              <rect x="2.6" y="42.6" width="3.2" height="1.1" fill="var(--scarf-stripe)"/>
              <rect x="2.6" y="44.8" width="3.2" height="1.1" fill="var(--scarf-stripe)"/>
              <path d="M2.8 47.2 v1.2 M4.2 47.2 v1.2 M5.6 47.2 v1.2" stroke="var(--scarf)" stroke-width=".55" stroke-linecap="round"/>
            </g>
            <rect x="-9.8" y="39.4" width="19.6" height="2.9" rx="1" fill="var(--scarf)"/>
            <path d="M-7 39.4 v2.9 M-3 39.4 v2.9 M1 39.4 v2.9 M5 39.4 v2.9" stroke="var(--scarf-stripe)" stroke-width="1.1"/>
          </g>
          <!-- tiny tilted witch hat (the rest of the year) -->
          <g class="not-winter" transform="rotate(-10 0 32)">
            <path d="M-6 31.5 L 1 18 C 2.5 16, 5 16.5, 7 18.5 C 4.5 19, 3.5 21, 3.8 24 L 6 31.5 Z" fill="#5b4b91"/>
            <rect x="-5.4" y="28.6" width="11" height="2.4" fill="#f4a259"/>
            <ellipse cx="0" cy="31.8" rx="10" ry="2.2" fill="#4a3d78"/>
          </g>
          <!-- December: a red velvet Santa beanie, its floppy tip and pom-pom hanging off the back -->
          <g class="winter-only" transform="rotate(-6 0 32)">
            <!-- the velvet cap, flopping over to the right -->
            <path d="M-8.6 29.6 C -8.6 22.4, -3.4 17.6, 2.6 17.6 C 8.6 17.6, 13 21.4, 14.2 27.6 C 14.6 29.8, 13.2 31.2, 12 30.4 C 11.6 27.4, 10.2 25, 8 24.2 C 8.9 26, 9.3 27.8, 9 29.6 Z" fill="var(--hat)"/>
            <!-- soft shading in the folds, and a sheen on the velvet -->
            <path d="M3.4 18.2 C 8.4 19.4, 11.6 23, 12.6 28.4 C 11.8 25.4, 9.6 23.2, 7.6 22.8 C 6.4 21, 5 19.6, 3.4 18.2 Z" fill="var(--hat-shade)"/>
            <path d="M8 24.2 C 8.9 26, 9.3 27.8, 9 29.6 L 7.4 29.6 C 7.6 27.6, 7.2 25.6, 6.6 24 Z" fill="var(--hat-shade)" opacity=".7"/>
            <path d="M-6.4 27.6 C -6 23, -3 19.8, 1 19" fill="none" stroke="var(--hat-sheen)" stroke-width=".9" stroke-linecap="round" opacity=".75"/>
            <!-- the fluffy fur cuff: a band with tufted edges -->
            <rect x="-10.6" y="28.4" width="21.2" height="4.6" rx="2.3" fill="var(--fur)"/>
            <g fill="var(--fur)">
              <circle cx="-9.2" cy="28.9" r="1.2"/> <circle cx="-6.8" cy="28.5" r="1.25"/> <circle cx="-4.3" cy="28.4" r="1.2"/>
              <circle cx="-1.8" cy="28.3" r="1.3"/> <circle cx=".8" cy="28.4" r="1.2"/> <circle cx="3.3" cy="28.4" r="1.25"/>
              <circle cx="5.8" cy="28.5" r="1.2"/> <circle cx="8.3" cy="28.8" r="1.2"/>
              <circle cx="-8.6" cy="32.7" r="1.05"/> <circle cx="-5.8" cy="33" r="1.1"/> <circle cx="-2.9" cy="33.1" r="1.05"/>
              <circle cx="0" cy="33.1" r="1.1"/> <circle cx="2.9" cy="33.1" r="1.05"/> <circle cx="5.8" cy="33" r="1.1"/> <circle cx="8.6" cy="32.7" r="1.05"/>
            </g>
            <g fill="none" stroke="var(--fur-shade)" stroke-width=".35" stroke-linecap="round">
              <path d="M-8 31.6 l .5 -1.2 M-5.4 32 l .4 -1.4 M-2.6 31.9 l .5 -1.3 M.4 32 l .3 -1.4 M3.2 31.9 l .5 -1.3 M6 31.8 l .4 -1.3 M8.6 31.4 l .3 -1.1"/>
            </g>
            <!-- the pom-pom, bobbing gently -->
            <g class="pom-bob" style="--o:0s">
              <circle cx="13.4" cy="31.6" r="2.5" fill="var(--fur)"/>
              <g fill="var(--fur)">
                <circle cx="11.3" cy="30.8" r=".8"/> <circle cx="12.6" cy="29.3" r=".8"/> <circle cx="14.6" cy="29.5" r=".8"/>
                <circle cx="15.7" cy="31.3" r=".8"/> <circle cx="15" cy="33.3" r=".8"/> <circle cx="12.9" cy="34" r=".8"/> <circle cx="11.3" cy="32.8" r=".8"/>
              </g>
              <path d="M12.2 32.6 l .9 -.9 M13.6 33.2 l .5 -1.2 M14.6 32.1 l -.2 -1.1" stroke="var(--fur-shade)" stroke-width=".3" stroke-linecap="round"/>
              <circle cx="12.6" cy="30.6" r=".7" fill="#ffffff" opacity=".7"/>
            </g>
          </g>
        </g>
      </g>
    </g>

    <!-- 4. wrought-iron pot -->
    <!-- tapered iron feet, lit orange on the side facing the fire -->
    <path d="M36 86 L44 86 L42.6 101 Q42.3 104 39.8 104 L38.4 104 Q35.8 104 35.7 101 Z" fill="url(#legGrad)" stroke="var(--pot-line)" stroke-width="1"/>
    <path d="M76 86 L84 86 L84.3 101 Q84.2 104 81.6 104 L80.2 104 Q77.7 104 77.4 101 Z" fill="url(#legGrad)" stroke="var(--pot-line)" stroke-width="1"/>
    <path class="firelight" d="M42.9 91 L42.3 101" stroke="#ff8a3d" stroke-width="1.1" stroke-linecap="round"/>
    <path class="firelight" d="M77.1 91 L77.7 101" stroke="#ff8a3d" stroke-width="1.1" stroke-linecap="round"/>
    <!-- body -->
    <path d="M23 56 C 19 80, 34 99, 60 99 C 86 99, 101 80, 97 56 Z" fill="url(#potGrad)" stroke="var(--pot-line)" stroke-width="1.5"/>
    <g clip-path="url(#potClip)">
      <rect x="18" y="50" width="84" height="52" fill="url(#potShade)"/>
      <!-- hammered dents: a dark dip with a faint lit edge above it -->
      <g fill="#000" opacity=".2">
        <ellipse cx="40" cy="80" rx="2.2" ry="1.4"/><ellipse cx="70" cy="86" rx="2.6" ry="1.6"/>
        <ellipse cx="55" cy="92" rx="2" ry="1.2"/><ellipse cx="82" cy="76" rx="1.8" ry="1.2"/>
        <ellipse cx="33" cy="74" rx="1.6" ry="1.1"/><ellipse cx="62" cy="79" rx="1.4" ry="1"/>
      </g>
      <g fill="#fff" opacity=".06">
        <ellipse cx="39.6" cy="79.3" rx="2" ry="1"/><ellipse cx="69.5" cy="85.2" rx="2.3" ry="1.1"/>
        <ellipse cx="54.6" cy="91.4" rx="1.8" ry=".9"/><ellipse cx="81.6" cy="75.4" rx="1.6" ry=".8"/>
        <ellipse cx="32.7" cy="73.4" rx="1.4" ry=".8"/><ellipse cx="61.6" cy="78.4" rx="1.2" ry=".7"/>
      </g>
      <!-- a few specks of rust -->
      <g fill="#8a4a2a" opacity=".3">
        <ellipse cx="76" cy="82" rx="1.6" ry="1"/><ellipse cx="45" cy="88" rx="1.2" ry=".8"/>
        <ellipse cx="87" cy="71" rx="1" ry=".7"/><ellipse cx="51" cy="76.5" rx=".8" ry=".6"/>
      </g>
      <!-- glow from the fire on the underside -->
      <ellipse class="underglow" cx="60" cy="101" rx="30" ry="12" fill="url(#underGlow)"/>
      <!-- iron band around the belly -->
      <path d="M21 66 C 40 74.5, 80 74.5, 99 66" fill="none" stroke="#141317" stroke-width="3.2"/>
      <path d="M21 64.9 C 40 73.3, 80 73.3, 99 64.9" fill="none" stroke="#5a5962" stroke-width=".55" opacity=".7"/>
    </g>
    <!-- rivets on the band -->
    <use href="#rivet" x="28" y="68.6"/><use href="#rivet" x="38" y="70.9"/>
    <use href="#rivet" x="49" y="72"/><use href="#rivet" x="60" y="72.4"/>
    <use href="#rivet" x="71" y="72"/><use href="#rivet" x="82" y="70.9"/>
    <use href="#rivet" x="92" y="68.6"/>
    <!-- metal sheen down the left side -->
    <path d="M30 64 C 29.5 74, 34 84, 43 90" fill="none" stroke="#c9c8d2" stroke-opacity=".2" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M30.4 66 C 30.2 74, 34 82, 41 87.5" fill="none" stroke="#e6e5ee" stroke-opacity=".3" stroke-width=".7" stroke-linecap="round"/>
    <!-- ring handles on each side -->
    <circle cx="18.6" cy="64" r="3.6" fill="none" stroke="var(--pot-line)" stroke-width="2.8"/>
    <circle cx="18.6" cy="64" r="3.6" fill="none" stroke="#2c2b31" stroke-width="1.8"/>
    <path d="M15.4 62.6 A3.6 3.6 0 0 1 19.6 60.5" fill="none" stroke="#8e8d97" stroke-width=".5"/>
    <rect x="20.5" y="59.6" width="3.6" height="3.2" rx=".8" fill="#2c2b31" stroke="var(--pot-line)" stroke-width=".6"/>
    <circle cx="101.4" cy="64" r="3.6" fill="none" stroke="var(--pot-line)" stroke-width="2.8"/>
    <circle cx="101.4" cy="64" r="3.6" fill="none" stroke="#2c2b31" stroke-width="1.8"/>
    <path d="M98.2 62.6 A3.6 3.6 0 0 1 102.4 60.5" fill="none" stroke="#8e8d97" stroke-width=".5"/>
    <rect x="95.9" y="59.6" width="3.6" height="3.2" rx=".8" fill="#2c2b31" stroke="var(--pot-line)" stroke-width=".6"/>
    <!-- thick rolled rim with highlights -->
    <ellipse cx="60" cy="55" rx="38.5" ry="9.2" fill="url(#rimGrad)" stroke="var(--pot-line)" stroke-width="1.5"/>
    <path d="M35 48 A38.5 9.2 0 0 1 85 48" fill="none" stroke="#7a7984" stroke-width=".5" opacity=".6"/>
    <path d="M30 59.67 A36.5 8.2 0 0 0 75 62.47" fill="none" stroke="#9a99a3" stroke-width=".6" opacity=".55"/>
    <ellipse cx="60" cy="55" rx="34.5" ry="7.2" fill="#0f0e11"/>
    <!-- 4b. winter: a dusting of snow on the rim and the handles (only in December) -->
    <g class="snow">
      <!-- soft blue shadow under the snow, then the snow itself, in patches around the rim -->
      <ellipse cx="60" cy="55.5" rx="36.6" ry="8.3" pathLength="100" fill="none" stroke="var(--snow-shade)"
               stroke-width="3.1" stroke-linecap="round" stroke-dasharray="13 6 9 8 16 5 7 9 12 4 6 5"/>
      <ellipse cx="60" cy="55" rx="36.6" ry="8.2" pathLength="100" fill="none" stroke="var(--snow)"
               stroke-width="2.7" stroke-linecap="round" stroke-dasharray="13 6 9 8 16 5 7 9 12 4 6 5"/>
      <!-- heaps of snow piled up in each patch: a blue shadow, the snow, a bright top -->
      <g fill="var(--snow-shade)">
        <ellipse cx="94.2" cy="57.9" rx="3.46" ry="2.10"/> <ellipse cx="96.3" cy="56.0" rx="2.06" ry="1.25"/> <ellipse cx="89.1" cy="60.0" rx="2.39" ry="1.45"/> <ellipse cx="64.5" cy="63.1" rx="2.80" ry="1.70"/>
        <ellipse cx="56.8" cy="63.2" rx="1.65" ry="1.00"/> <ellipse cx="26.7" cy="58.4" rx="3.46" ry="2.10"/> <ellipse cx="32.7" cy="60.5" rx="2.06" ry="1.25"/> <ellipse cx="23.5" cy="55.6" rx="2.39" ry="1.45"/>
        <ellipse cx="30.6" cy="50.1" rx="2.80" ry="1.70"/> <ellipse cx="34.5" cy="49.1" rx="1.65" ry="1.00"/> <ellipse cx="67.8" cy="47.0" rx="3.46" ry="2.10"/> <ellipse cx="59.5" cy="46.8" rx="2.06" ry="1.25"/>
        <ellipse cx="76.8" cy="47.7" rx="2.39" ry="1.45"/> <ellipse cx="91.7" cy="50.9" rx="2.80" ry="1.70"/> <ellipse cx="94.0" cy="51.9" rx="1.65" ry="1.00"/>
      </g>
      <g fill="var(--snow)">
        <ellipse cx="94.2" cy="57.0" rx="3.26" ry="1.93"/> <ellipse cx="96.3" cy="55.4" rx="1.94" ry="1.15"/> <ellipse cx="89.1" cy="59.3" rx="2.25" ry="1.33"/> <ellipse cx="64.5" cy="62.4" rx="2.63" ry="1.56"/>
        <ellipse cx="56.8" cy="62.7" rx="1.55" ry="0.92"/> <ellipse cx="26.7" cy="57.5" rx="3.26" ry="1.93"/> <ellipse cx="32.7" cy="59.9" rx="1.94" ry="1.15"/> <ellipse cx="23.5" cy="55.0" rx="2.25" ry="1.33"/>
        <ellipse cx="30.6" cy="49.4" rx="2.63" ry="1.56"/> <ellipse cx="34.5" cy="48.7" rx="1.55" ry="0.92"/> <ellipse cx="67.8" cy="46.0" rx="3.26" ry="1.93"/> <ellipse cx="59.5" cy="46.2" rx="1.94" ry="1.15"/>
        <ellipse cx="76.8" cy="47.1" rx="2.25" ry="1.33"/> <ellipse cx="91.7" cy="50.1" rx="2.63" ry="1.56"/> <ellipse cx="94.0" cy="51.5" rx="1.55" ry="0.92"/>
      </g>
      <g fill="#ffffff" opacity=".85">
        <ellipse cx="93.1" cy="56.0" rx="1.47" ry="0.63"/> <ellipse cx="63.6" cy="61.5" rx="1.19" ry="0.51"/> <ellipse cx="25.6" cy="56.4" rx="1.47" ry="0.63"/> <ellipse cx="29.7" cy="48.5" rx="1.19" ry="0.51"/>
        <ellipse cx="66.7" cy="45.0" rx="1.47" ry="0.63"/> <ellipse cx="90.9" cy="49.3" rx="1.19" ry="0.51"/>
      </g>
      <!-- snow caps on the ring handles -->
      <path d="M15.3 62.5 A3.6 3.6 0 0 1 21.9 62.5" fill="none" stroke="var(--snow)" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M98.1 62.5 A3.6 3.6 0 0 1 104.7 62.5" fill="none" stroke="var(--snow)" stroke-width="2.2" stroke-linecap="round"/>
      <!-- long icicles hanging from the ring handles, glinting in the firelight -->
      <g fill="url(#iceGrad)" stroke="var(--snow-shade)" stroke-width=".22" stroke-linejoin="round">
        <path d="M15.5 67.0 L 17.2 67.0 C 17.1 70.3, 16.6 73.7, 16.3 76.5 C 16.0 73.7, 15.6 70.3, 15.5 67.0 Z"/>
        <path d="M17.2 67.6 L 19.5 67.6 C 19.4 73.5, 18.8 79.5, 18.4 84.6 C 18.0 79.5, 17.4 73.5, 17.2 67.6 Z"/>
        <path d="M19.6 67.2 L 21.2 67.2 C 21.1 69.7, 20.7 72.1, 20.4 74.2 C 20.1 72.1, 19.7 69.7, 19.6 67.2 Z"/>
        <path d="M98.8 67.2 L 100.4 67.2 C 100.3 70.0, 99.9 72.8, 99.6 75.2 C 99.3 72.8, 98.9 70.0, 98.8 67.2 Z"/>
        <path d="M100.4 67.6 L 102.8 67.6 C 102.7 73.9, 102.0 80.2, 101.6 85.6 C 101.2 80.2, 100.5 73.9, 100.4 67.6 Z"/>
        <path d="M102.7 67.0 L 104.3 67.0 C 104.2 70.7, 103.8 74.3, 103.5 77.5 C 103.2 74.3, 102.8 70.7, 102.7 67.0 Z"/>
      </g>
      <g stroke="#ffffff" stroke-width=".35" stroke-linecap="round" opacity=".9">
        <path d="M15.9 67.6 L 16.2 73.8"/> <path d="M17.9 68.2 L 18.2 79.8"/> <path d="M20.0 67.8 L 20.3 72.2"/> <path d="M100.0 67.8 L 99.7 73.0"/> <path d="M102.1 68.2 L 101.8 80.6"/> <path d="M103.9 67.6 L 103.6 74.6"/>
      </g>
      <g class="firelight" stroke="#ffb066" stroke-width=".45" stroke-linecap="round">
        <path d="M16.7 69.4 L 16.4 75.1"/> <path d="M19.0 71.8 L 18.6 82.0"/> <path d="M20.8 69.0 L 20.5 73.2"/> <path d="M99.2 69.2 L 99.5 74.0"/> <path d="M101.0 72.1 L 101.4 82.9"/> <path d="M103.1 69.6 L 103.4 75.9"/>
      </g>
      <g transform="translate(18.4 84.0) scale(.45)"><use href="#spark" class="glint" style="--o:0s" fill="#ffd9a0"/></g>
      <g transform="translate(101.6 85.0) scale(.45)"><use href="#spark" class="glint" style="--o:2.5s" fill="#ffd9a0"/></g>
    </g>
    <!-- inner lip catching the brew's glow -->
    <ellipse cx="60" cy="55.3" rx="34" ry="6.9" fill="none" stroke="var(--b-glow)" stroke-width=".5" opacity=".35"/>

    <!-- 5. orange liquid with a spinning swirl -->
    <g clip-path="url(#liquidClip)">
      <rect x="20" y="45" width="80" height="20" fill="url(#liquidGrad)"/>
      <g transform="translate(60 55.5) scale(1 .21)">
        <g class="swirl">
          <use href="#arm"/>
          <use href="#arm" transform="rotate(180)"/>
          <use href="#arm" transform="rotate(90) scale(.6)" opacity=".6"/>
          <use href="#arm" transform="rotate(270) scale(.6)" opacity=".6"/>
          <circle r="16" fill="none" stroke="var(--b-light)" stroke-width="3" stroke-dasharray="10 8" opacity=".7"/>
        </g>
      </g>
      <ellipse class="glow" cx="56" cy="54.5" rx="20" ry="4" fill="url(#surfaceGlow)"/>
      <g class="drift">
        <circle class="pop"    cx="46" cy="56" r="1.6" fill="none" stroke="var(--b-foam)" stroke-width=".8"/>
        <circle class="pop d1" cx="72" cy="54" r="1.4" fill="none" stroke="var(--b-foam)" stroke-width=".8"/>
        <circle class="pop d2" cx="63" cy="58" r="1.2" fill="none" stroke="var(--b-foam)" stroke-width=".8"/>
        <circle class="pop d3" cx="38" cy="54.5" r="1.1" fill="none" stroke="var(--b-foam)" stroke-width=".7"/>
        <circle class="pop d4" cx="80" cy="56.5" r="1.3" fill="none" stroke="var(--b-foam)" stroke-width=".7"/>
        <circle class="pop d5" cx="55" cy="52.5" r="1"   fill="none" stroke="var(--b-foam)" stroke-width=".7"/>
        <!-- round bubbles that swell up and burst -->
        <g class="bulge">
          <circle cx="52" cy="57.5" r="2" fill="var(--b-bubble)" stroke="var(--b-foam)" stroke-width=".5"/>
          <circle cx="51.3" cy="56.8" r=".55" fill="#fff4dc"/>
        </g>
        <g class="bulge b2">
          <circle cx="75" cy="55" r="1.6" fill="var(--b-bubble)" stroke="var(--b-foam)" stroke-width=".5"/>
          <circle cx="74.4" cy="54.4" r=".45" fill="#fff4dc"/>
        </g>
        <g class="bulge b3">
          <circle cx="41" cy="56.2" r="1.4" fill="var(--b-bubble)" stroke="var(--b-foam)" stroke-width=".5"/>
          <circle cx="40.5" cy="55.7" r=".4" fill="#fff4dc"/>
        </g>
      </g>
    </g>

    <!-- 6. dotted magic ring orbiting the pot -->
    <ellipse class="orbit" cx="60" cy="56" rx="45" ry="12" fill="none" stroke="var(--magic)"
             stroke-width=".9" stroke-dasharray="0.1 4.9" stroke-linecap="round" opacity=".7"/>

    <!-- 6b. soft curls of steam rising off the brew: one or two at a time, each popping up
         somewhere new (a 40-second schedule that feels random) -->
    <g fill="none" stroke="var(--steam)" stroke-width="1.5" stroke-linecap="round">
      <path class="wisp" style="--o:40.0s" d="M47 50.5 c -2.00 -3.50, 2.00 -6.00, 0 -9.50 c -2.00 -3.50, 2.00 -6.00, 0 -9.50"/>
      <path class="wisp" style="--o:36.9s" d="M76 50.9 c 1.70 -2.98, -1.70 -5.10, 0 -8.07 c 1.70 -2.98, -1.70 -5.10, 0 -8.07"/>
      <path class="wisp" style="--o:32.7s" d="M36 51.3 c -1.90 -3.32, 1.90 -5.70, 0 -9.03 c -1.90 -3.32, 1.90 -5.70, 0 -9.03"/>
      <path class="wisp" style="--o:30.0s" d="M64 50.5 c 2.20 -3.85, -2.20 -6.60, 0 -10.45 c 2.20 -3.85, -2.20 -6.60, 0 -10.45"/>
      <path class="wisp" style="--o:26.4s" d="M84 50.9 c -1.60 -2.80, 1.60 -4.80, 0 -7.60 c -1.60 -2.80, 1.60 -4.80, 0 -7.60"/>
      <path class="wisp" style="--o:22.0s" d="M53 51.3 c 2.00 -3.50, -2.00 -6.00, 0 -9.50 c 2.00 -3.50, -2.00 -6.00, 0 -9.50"/>
      <path class="wisp" style="--o:19.1s" d="M41 50.5 c -1.80 -3.15, 1.80 -5.40, 0 -8.55 c -1.80 -3.15, 1.80 -5.40, 0 -8.55"/>
      <path class="wisp" style="--o:15.8s" d="M71 50.9 c 2.10 -3.68, -2.10 -6.30, 0 -9.97 c 2.10 -3.68, -2.10 -6.30, 0 -9.97"/>
      <path class="wisp" style="--o:11.8s" d="M58 51.3 c -1.70 -2.98, 1.70 -5.10, 0 -8.07 c -1.70 -2.98, 1.70 -5.10, 0 -8.07"/>
      <path class="wisp" style="--o:9.0s" d="M80 50.5 c 1.90 -3.32, -1.90 -5.70, 0 -9.03 c 1.90 -3.32, -1.90 -5.70, 0 -9.03"/>
      <path class="wisp" style="--o:5.2s" d="M44 50.9 c -2.20 -3.85, 2.20 -6.60, 0 -10.45 c -2.20 -3.85, 2.20 -6.60, 0 -10.45"/>
      <path class="wisp" style="--o:2.6s" d="M68 51.3 c 1.80 -3.15, -1.80 -5.40, 0 -8.55 c 1.80 -3.15, -1.80 -5.40, 0 -8.55"/>
    </g>

    <!-- 7. the stirring ladle (moves in a circle) -->
    <g class="ladle-x">
      <g class="ladle-y">
        <circle class="aura" cx="48" cy="22" r="6" fill="var(--magic)"/>
        <line x1="60" y1="55" x2="48" y2="22" stroke="#7a4b2f" stroke-width="4" stroke-linecap="round"/>
        <line x1="59" y1="52" x2="48.6" y2="23.5" stroke="#b47a50" stroke-width="1.3" stroke-linecap="round"/>
        <circle cx="48" cy="22" r="2.8" fill="#8f5a38"/>
        <!-- ripple ring where the ladle dips into the liquid -->
        <ellipse cx="60" cy="55.6" rx="5.5" ry="1.8" fill="var(--b-bubble)" stroke="var(--b-foam)" stroke-width=".8"/>
      </g>
    </g>
    <!-- magic sparkles twinkling around the top of the ladle (they stay put while it stirs).
         Each is placed by its own <g>, so the twinkle grows it in place instead of flinging it -->
    <g transform="translate(35 17)"><use href="#spark" class="tw" fill="var(--magic)"/></g>
    <g transform="translate(57 12)"><use href="#spark" class="tw d1" fill="var(--magic)"/></g>
    <g transform="translate(39 30)"><use href="#spark" class="tw d2" fill="#ffd98a"/></g>
    <g transform="translate(63 24)"><use href="#spark" class="tw d3" fill="var(--magic)"/></g>

    <!-- 8. bubbles + little code symbols drifting up -->
    <circle class="rise"    cx="47" cy="50" r="1.8" fill="var(--b-light)"/>
    <circle class="rise d2" cx="70" cy="50" r="1.4" fill="var(--b-light)"/>
    <circle class="rise d4" cx="58" cy="50" r="1.1" fill="var(--b-light)"/>
    <text class="rise glyph d1" x="66" y="50">&lt;/&gt;</text>
    <text class="rise glyph d3" x="40" y="50">{ }</text>
    <text class="rise glyph d4" x="72" y="48">01</text>

    <!-- 8b. act 2: the tossed mushroom flies into the pot and splashes -->
    <g class="toss">
      <g class="not-winter">
        <rect x="72.8" y="34" width="2.4" height="3.4" rx=".8" fill="#f3e6c9"/>
        <path d="M70 34.4 C 70 30.6, 78 30.6, 78 34.4 Z" fill="#e0483c"/>
        <circle cx="72.2" cy="32.6" r=".55" fill="#fff"/><circle cx="75.4" cy="33.1" r=".45" fill="#fff"/>
      </g>
      <g class="winter-only">
        <circle cx="74" cy="33.6" r="2.6" fill="var(--snow)" stroke="var(--snow-shade)" stroke-width=".4"/>
        <path d="M72.2 34.6 A2.1 2.1 0 0 0 76 35.3" fill="none" stroke="var(--snow-shade)" stroke-width=".5" stroke-linecap="round"/>
      </g>
    </g>
    <ellipse class="splash" cx="63" cy="55.5" rx="3" ry="1" fill="none" stroke="var(--b-foam)" stroke-width=".8"/>
    <circle class="drop"    cx="62" cy="54.5" r=".8" fill="var(--b-light)"/>
    <circle class="drop d2" cx="64" cy="54.5" r=".7" fill="var(--b-light)"/>
    <g class="winter-only" fill="var(--steam)">
      <circle class="hiss"    cx="63" cy="52" r="2.4"/>
      <circle class="hiss h2" cx="60.6" cy="51" r="1.8"/>
      <circle class="hiss h3" cx="65.4" cy="50.6" r="1.6"/>
    </g>
  </svg>`

// Picks the right look: "resting" when Claude is done, the brew color, and (in December)
// the winter look: snow on the rim and a few flakes drifting down.
//
// Every change hands the panel a fresh copy of the drawing, which would restart every
// animation. So each copy is told what time it is, and the critter's 30-second routine
// and the 2-second stir carry on exactly where they were.
function drawing(isWorking: boolean, brew: Brew, width: number): string {
  const isDecember = new Date().getMonth() === 11 // months count from 0, so 11 = December
  const classes = [isWorking ? '' : 'resting', brew === 'orange' ? '' : 'brew-' + brew, isDecember ? 'winter' : '']
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
  const now = Date.now()
  const critter = now % 30000 // where we are in the critter's routine
  const stir = now % 2000 // where we are in one stir around the pot
  const snow = now % 40000 // the 40s clock: steam (all year) + winter snowflakes, scarf, pom-pom, icicle glints
  const sync =
    '.claude,.eyes,.zap,.wand,.ingr,.toss,.splash,.drop,.hiss{animation-delay:-' + critter + 'ms}' +
    '.swirl,.ladle-x{animation-delay:-' + stir + 'ms}' +
    '.ladle-y{animation-delay:-' + (stir + 500) + 'ms}' +
    'svg{--sync:-' + snow + 'ms}'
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

  // A tool failed → red. The next tool that works → back to orange.
  on('tool.call', async ($, e, next) => {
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
      await update($, working, () => false)
      await paint($, e.reason === 'answer' ? 'green' : 'red')
    }
    return done
  })

  // The panel: just the drawing (a purely visual experience: no text, no buttons)
  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const isWorking = await read($, working)
    const color = await read($, brew)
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
          source={drawing(isWorking, color, fitWidth(e.props.scroll.bodyRows))}
          alt={'A bubbling cauldron: Claude is ' + status}
        />
      </Box>
    )
  })
}
