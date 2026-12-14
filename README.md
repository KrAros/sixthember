# The Sixth Ember

**English** · [Italiano](README.it.md)

A damage calculator for **Pokémon Champions**, VGC doubles, level 50, SP system.

**[Open the calculator](https://sixthember.com/)**

![The Sixth Ember](public/og-image.png)

## What it does

Built for doubles from the start: instead of one result at a time, it shows the
**matrix** of every attacker against every defender, both ways, with weather,
field, screens and priority already applied.

- Champions damage formula with **SP** instead of EVs
- Cumulative KO chance, end-of-turn damage included
- Showdown import and export, share links that carry teams **and** field
- Competitive sets, your own custom sets, a team library stored in your browser
- English and Italian interface

## Accuracy

The engine is tested against the
[NCP VGC Damage Calculator](https://github.com/nerd-of-now/NCP-VGC-Damage-Calculator),
run as a reference. What it does not model is marked in the app instead of being
silently calculated wrong: 1 ability and 27 items are flagged as not calculated.

## Feedback

Found a wrong number or have an idea?
[Open an issue](https://github.com/KrAros/sixthember/issues/new/choose).
Code contributions are not accepted.

## Privacy

Visits are counted anonymously with Cloudflare Web Analytics, without cookies.

## Licence

**All rights reserved.** The source is visible but not open source: see
[LICENSE](LICENSE) for the terms and for third-party material.

---

Fan-made project. Not affiliated with Nintendo, Game Freak or The Pokémon
Company. Pokémon and all related names and images are trademarks of their
respective owners. Pokémon and item icons are loaded at runtime from third-party
servers and are not part of this repository.
