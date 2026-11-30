<p align="center"><img src="assets/banner.png" alt="Claudron: a cozy little cauldron that brews while Claude works" width="100%"></p>

<p align="center"><img src="assets/claudron.gif" alt="The Claudron brewing in light and dark mode: orange while working, purple when almost done, green when done, red when something went wrong" width="600"></p>

# 🧪 Claudron

**A cozy little cauldron that brews while Claude works.**

Claudron is a small, just-for-fun mod for the **Claude desktop app**. It adds a side panel with a
bubbling wrought-iron cauldron over a crackling fire. While Claude works on your request, a tiny
blocky Claude critter in a witch's hat stirs the brew with magic, and the brew changes color to
show how things are going.

It's purely visual: nothing to click, nothing to manage. It just brews.

> ❄️ **New in 1.1: the Cozy Winter Update!** All through December the cauldron gets snowed in.
> See *The Cozy Winter Update* below for what's new.

<p align="center"><img src="assets/panel.png" alt="Illustration of the Claudron panel beside a chat in the Claude desktop app" width="700"></p>

## 🎨 What the brew colors mean

<p align="center"><img src="assets/brew-colors.png" alt="Brew color guide: orange = working, purple = almost done, green = done, red = something went wrong" width="700"></p>

| Brew | Meaning |
|---|---|
| 🟠 **Orange** | Claude is working: reading, thinking, running tools |
| 🟣 **Purple** (glowing) | Almost done: Claude is writing its final answer |
| 🟢 **Green** | Done! The cauldron rests until your next message |
| 🔴 **Red** | Something went wrong (a command failed, or the reply was stopped) |

A single hiccup (like one failed command) flashes red and goes back to orange once things work
again. If the whole reply ends badly, the brew stays red while it rests.

## 🧙 The critter

The little Claude critter has a 30-second routine while Claude works:

1. **Peek and zap:** pops up behind the rim, leans in to look, and zaps the ladle with its wand.
2. **Add an ingredient:** holds up a red mushroom, tosses it in (splash!), and does a happy hop.
3. **Rim stroll:** hops along the back of the rim, peers into the brew, and hops back.

When Claude is done, the critter sits on the rim and **dozes**, with little *z*'s floating up. 💤

Wisps of steam rise off the warm brew now and then, popping up in different spots around the pot.

## ❄️ The Cozy Winter Update (December)

<p align="center"><img src="assets/claudron-winter.gif" alt="The snowy Claudron in light and dark mode: snow on the rim, icicles on the handles, snow drifts by the fire, and the critter in a Santa beanie tossing a snowball" width="600"></p>

Every December, the Claudron dresses up for winter, all by itself (and goes back to normal in
January):

- **Snow** heaped on the rim and the handles, with flakes drifting down
- **Long icicles** on the ring handles that glint in the firelight
- **Snow drifts** by the fire, glowing orange on the side facing the flames
- The critter swaps its witch hat for a **red Santa beanie** with a pom-pom, and wears a
  **knitted scarf**
- Instead of a mushroom, it tosses a **snowball** into the brew, which hisses up a puff of steam

### Also new in 1.1

- **Steam** curls now rise off the brew all year round
- The cauldron now **fits short panels** too: it shrinks to fit the panel's height, not just its width
- Tossed ingredients fly on a quicker, more natural arc
- The floating `{ }` `01` `</>` symbols are **easier to see** in light mode
- Smoother magic sparkles around the ladle (they used to streak in from the corner)

## 📦 Install

Claudron is a plugin in its own little plugin marketplace (this repository).

**In the Claude desktop app:** click **+** next to the message box → **Plugins** →
**Add marketplace**, enter `Komobi-Wave/claudron`, then **Add plugin** → **claudron**.

**Or in a Claude Code terminal session**, type at the prompt:

```
/plugin install claudron --marketplace Komobi-Wave/claudron
```

(answer `y` to add the marketplace, then pick a scope: the first, "user", is right for most people)

**Or from a shell:**

```bash
claude plugin install claudron --marketplace Komobi-Wave/claudron
```

Then start a new session. The **Claudron** panel opens by itself.

> **Note:** Claudron only works in the **Claude desktop app**, where mods can draw panels.
> In a plain terminal there's nowhere to draw the cauldron.

## 🪄 Commands

| Command | What it does |
|---|---|
| `/claudron off` | Puts the cauldron away for this session |
| `/claudron on` | Brings it back (just `/claudron` works too) |

Every new session starts with the cauldron on.

## 👀 Try it in your browser

Want to see it before installing? Download this repository and open **`preview/index.html`** in any
browser. Buttons let you switch light/dark mode and the brew colors, and **Winter** shows the
December look any time of year.

## 🔒 Privacy

Claudron doesn't collect, save or send anything anywhere. It notices *when* Claude starts working,
uses a tool, and finishes, and it counts how much text Claude has written so far (that's how it
knows Claude is almost done), so it knows which color to brew. It never keeps any of that text.

## 🌙 Maybe someday

Ideas that were built and tried, but are on hold because the panel is small:

- **Finish rewards:** a little potion, spell star or scroll rising out of the cauldron (with a
  chime) when a task is done.
- **A cat by the fire:** a black cat by day and a ginger tabby by night, napping, stretching and
  watching the flames.
- **A witch's study:** a cozy room behind the cauldron, half spellbook library, half server room.

You can peek at the rewards and the room in `preview/index.html` (the Reward and Room buttons).

## 💛 About

Claudron is a small fan-made project by a beginner coder, built together with Claude.
It isn't made by or affiliated with Anthropic.

Released under the [MIT License](LICENSE).
