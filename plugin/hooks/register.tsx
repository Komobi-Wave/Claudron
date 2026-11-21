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
    --glyph: #c4622f;      /* floating code symbols */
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
      --pot-line: #6e6680; --magic: #b9a6ff; --glyph: #ffb27a;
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

  /* sparkles twinkle */
  .tw { transform-box: fill-box; transform-origin: center; animation: twinkle 1.6s ease-in-out infinite; }
  .tw.d1 { animation-delay: -.5s; } .tw.d2 { animation-delay: -1s; } .tw.d3 { animation-delay: -1.3s; }
  @keyframes twinkle {
    0%, 100% { transform: scale(0) rotate(0deg); opacity: 0; }
    50%      { transform: scale(1) rotate(45deg); opacity: 1; }
  }
  .aura { transform-box: fill-box; transform-origin: center; animation: aura 2s ease-in-out infinite; }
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
  .glyph { font: 700 6px ui-monospace, Menlo, monospace; fill: var(--glyph); }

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
  .toss { animation: toss 30s linear infinite; opacity: 0; }
  @keyframes toss {
    0%, 42.4%  { transform: translate(0, 0); opacity: 0; }
    42.5%      { transform: translate(0, 0); opacity: 1; }
    44%        { transform: translate(-5px, -6px); opacity: 1; }
    46%        { transform: translate(-11px, 19px); opacity: 1; }
    46.1%, 100% { transform: translate(-11px, 19px); opacity: 0; }
  }
  .splash { transform-box: fill-box; transform-origin: center; animation: splash 30s ease-out infinite; opacity: 0; }
  @keyframes splash {
    0%, 46%  { transform: scale(.2); opacity: 0; }
    46.3%    { transform: scale(.4); opacity: 1; }
    51%      { transform: scale(2.4); opacity: 0; }
    100%     { opacity: 0; }
  }
  .drop { animation: drop 30s ease-out infinite; opacity: 0; }
  .drop.d2 { animation-name: drop2; }
  @keyframes drop  { 0%, 46% { transform: translate(0, 0); opacity: 0; } 46.3% { opacity: 1; } 48.5% { transform: translate(-2px, -6px); opacity: 1; } 50%, 100% { transform: translate(-3px, -2px); opacity: 0; } }
  @keyframes drop2 { 0%, 46% { transform: translate(0, 0); opacity: 0; } 46.3% { opacity: 1; } 48.5% { transform: translate(2px, -5px); opacity: 1; } 50%, 100% { transform: translate(3px, -1px); opacity: 0; } }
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

  /* People who turn on "reduce motion" in their system settings get a calmer version */
  @media (prefers-reduced-motion: reduce) {
    .rise, .pop, .zap, .tw { animation: none; opacity: 0; }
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
            <use href="#spark" class="wandtip" x="-20" y="31" fill="#ffd98a"/>
          </g>
          <circle class="zap" cx="-20" cy="31" r="1.4" fill="var(--magic)"/>
          <!-- act 2: a little red mushroom, held up before it's tossed in -->
          <g class="ingr">
            <rect x="-15.2" y="34" width="2.4" height="3.4" rx=".8" fill="#f3e6c9"/>
            <path d="M-18 34.4 C -18 30.6, -10 30.6, -10 34.4 Z" fill="#e0483c"/>
            <circle cx="-15.8" cy="32.6" r=".55" fill="#fff"/><circle cx="-12.6" cy="33.1" r=".45" fill="#fff"/>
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
          <!-- tiny tilted witch hat -->
          <g transform="rotate(-10 0 32)">
            <path d="M-6 31.5 L 1 18 C 2.5 16, 5 16.5, 7 18.5 C 4.5 19, 3.5 21, 3.8 24 L 6 31.5 Z" fill="#5b4b91"/>
            <rect x="-5.4" y="28.6" width="11" height="2.4" fill="#f4a259"/>
            <ellipse cx="0" cy="31.8" rx="10" ry="2.2" fill="#4a3d78"/>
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

    <!-- 7. the stirring ladle (moves in a circle) -->
    <g class="ladle-x">
      <g class="ladle-y">
        <circle class="aura" cx="48" cy="22" r="6" fill="var(--magic)"/>
        <line x1="60" y1="55" x2="48" y2="22" stroke="#7a4b2f" stroke-width="4" stroke-linecap="round"/>
        <line x1="59" y1="52" x2="48.6" y2="23.5" stroke="#b47a50" stroke-width="1.3" stroke-linecap="round"/>
        <circle cx="48" cy="22" r="2.8" fill="#8f5a38"/>
        <!-- ripple ring where the ladle dips into the liquid -->
        <ellipse cx="60" cy="55.6" rx="5.5" ry="1.8" fill="var(--b-bubble)" stroke="var(--b-foam)" stroke-width=".8"/>
        <!-- magic sparkles around the handle -->
        <use href="#spark" class="tw"    x="42" y="17" fill="var(--magic)"/>
        <use href="#spark" class="tw d1" x="54" y="15" fill="var(--magic)"/>
        <use href="#spark" class="tw d2" x="43" y="29" fill="#ffd98a"/>
        <use href="#spark" class="tw d3" x="56" y="34" fill="var(--magic)"/>
      </g>
    </g>

    <!-- 8. bubbles + little code symbols drifting up -->
    <circle class="rise"    cx="47" cy="50" r="1.8" fill="var(--b-light)"/>
    <circle class="rise d2" cx="70" cy="50" r="1.4" fill="var(--b-light)"/>
    <circle class="rise d4" cx="58" cy="50" r="1.1" fill="var(--b-light)"/>
    <text class="rise glyph d1" x="66" y="50">&lt;/&gt;</text>
    <text class="rise glyph d3" x="40" y="50">{ }</text>
    <text class="rise glyph d4" x="72" y="48">01</text>

    <!-- 8b. act 2: the tossed mushroom flies into the pot and splashes -->
    <g class="toss">
      <rect x="72.8" y="34" width="2.4" height="3.4" rx=".8" fill="#f3e6c9"/>
      <path d="M70 34.4 C 70 30.6, 78 30.6, 78 34.4 Z" fill="#e0483c"/>
      <circle cx="72.2" cy="32.6" r=".55" fill="#fff"/><circle cx="75.4" cy="33.1" r=".45" fill="#fff"/>
    </g>
    <ellipse class="splash" cx="63" cy="55.5" rx="3" ry="1" fill="none" stroke="var(--b-foam)" stroke-width=".8"/>
    <circle class="drop"    cx="62" cy="54.5" r=".8" fill="var(--b-light)"/>
    <circle class="drop d2" cx="64" cy="54.5" r=".7" fill="var(--b-light)"/>
  </svg>`

// Picks the right look: "resting" when Claude is done, plus the brew color.
//
// Every change hands the panel a fresh copy of the drawing, which would restart every
// animation. So each copy is told what time it is, and the critter's 30-second routine
// and the 2-second stir carry on exactly where they were.
function drawing(isWorking: boolean, brew: Brew): string {
  const classes = [isWorking ? '' : 'resting', brew === 'orange' ? '' : 'brew-' + brew].join(' ').trim()
  const now = Date.now()
  const critter = now % 30000 // where we are in the critter's routine
  const stir = now % 2000 // where we are in one stir around the pot
  const sync =
    '.claude,.eyes,.zap,.wand,.ingr,.toss,.splash,.drop{animation-delay:-' + critter + 'ms}' +
    '.swirl,.ladle-x{animation-delay:-' + stir + 'ms}' +
    '.ladle-y{animation-delay:-' + (stir + 500) + 'ms}'
  const svg = BASE_SVG.replace('</svg>', '<style>' + sync + '</style></svg>')
  return classes ? svg.replace('<svg ', '<svg class="' + classes + '" ') : svg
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
    const { Box, Svg } = $.ui.resolve(e)
    return (
      <Box flexDirection="column" alignItems="center">
        <Svg source={drawing(isWorking, color)} alt={'A bubbling cauldron: Claude is ' + status} />
      </Box>
    )
  })
}
