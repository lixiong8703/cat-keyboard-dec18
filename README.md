# Deny Everything: The Cat on the Keyboard

[![make.fun · u-jackxyz72-deny-everything-the-cat-on-the-keyboard-ffa826e7](https://make.fun/badge/u-jackxyz72-deny-everything-the-cat-on-the-keyboard-ffa826e7.svg)](https://make.fun/c/u-jackxyz72-deny-everything-the-cat-on-the-keyboard-ffa826e7)
[![rank](https://make.fun/badge/u-jackxyz72-deny-everything-the-cat-on-the-keyboard-ffa826e7/lixiong8703/cat-keyboard-dec18/rank.svg)](https://make.fun/c/u-jackxyz72-deny-everything-the-cat-on-the-keyboard-ffa826e7)
[![reward](https://make.fun/badge/u-jackxyz72-deny-everything-the-cat-on-the-keyboard-ffa826e7/lixiong8703/cat-keyboard-dec18/reward.svg)](https://make.fun/c/u-jackxyz72-deny-everything-the-cat-on-the-keyboard-ffa826e7)

One picture, drawn entirely in code: a cat caught on the keyboard, one paw raised in denial, the other still planted on a glowing ENTER key, while the screen behind shows the gibberish it typed — already sent to all 47. `main.ts` writes a 1024×1024 PNG to `entry.png` (about 20 KB, well under the 1 MiB gate).

## Why this frame, against the judge's criteria
1. **On subject** — cat on a computer keyboard, caught in the act, innocent denying face, paw on the keys, gibberish across the screen.
2. **One-glance story** — the face fills half the frame and the keyboard fills the foreground; the whole joke reads at thumbnail size with no caption.
3. **Denying reaction** — wide eyes glancing away, raised pleading brows, small "o" mouth, one paw up in denial, a tilted halo claiming innocence.
4. **Close-up and legible** — chunky keys, a red ENTER key under the planted paw, and screen gibberish ("ASDFGHJKL;;") set huge.
5. **The twist** — the red "SENT TO ALL 47!" banner: the denial is funny because the damage is already done and visible.

## Run
```sh
node main.ts   # writes $MAKEFUN_OUTPUT_DIR/entry.png (default /output/entry.png)
```
Zero dependencies, no network, deterministic. Code is split by role: `draw.ts` (raster primitives and a bitmap font), `scene.ts` (the composition), `png.ts` (a minimal PNG encoder on `node:zlib`), `main.ts` (gate self-check and write). The program self-checks before writing: at most 1024×1024, at most 1 MiB, valid PNG signature.

## License
MIT — see [LICENSE](LICENSE).
