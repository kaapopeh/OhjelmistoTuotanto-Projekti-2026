# Tower Defence

A browser game built for a software engineering course with TypeScript, HTML, CSS, and Canvas. Vite provides the development server and production build.

## Getting started

Run `npm install` once, then start the game with `npm run dev` and open the URL shown in your terminal. Use `npm run build` to create a production build and `npm run preview` to preview it locally.

## How to play

1. Choose **Winding Path**, **Long Route**, **Shortcut**, or **Switchback**, then select **Start game**. Use **Suomi** or **English** in the top corner to change the language. The game remembers your choice in the browser.
2. Build a **Basic Tower** (50 coins), **Long-Range Tower** (60), or **Short-Range Tower** (100) on an empty tile outside the path. Long-range projectiles can acquire a new target once if their original target is lost. Short-range towers deal more damage up close. **Traps** cost 75 coins and go on the path.
3. Select **Start wave**. The progress bar counts enemies that have been defeated or have reached the goal. The next wave becomes available once all enemies are resolved.
4. Defeated enemies earn coins according to their type. Open **Enemies** to see base stats, rewards, and abilities. The Regenerator appears from wave 2, and the Splitter appears from wave 4.
5. The first completed wave pays 15 coins. The reward increases by 2 coins per wave up to 25, with 10 extra coins if no enemy reaches the goal.
6. You lose a life whenever an enemy reaches the goal. The game ends after ten enemies get through. **Restart** starts over, and **Change map** returns to the map menu.

The **Boss** arrives last in every fifth wave. It has 30 base health, takes 4 damage from traps, and releases six enemies at its current position when defeated.

Click a built tower or trap to see upgrades and the sale refund. Selling returns half the original price, rounded down. Firing towers can upgrade range, damage, and shot interval twice each. They can also pick either Piercing or Poison. Trap upgrades shorten recharge time.

Music starts when you select **Start game**. Use the sidebar to mute it or skip to the next track. The three tracks loop as a playlist and were converted to Ogg from the supplied files `07_hotelcalifornia.mid`, `17_Foggy_Mountain_Breakdown.mid`, and `12_Dueling_Banjos.mid`.

## Project structure

- `index.html`: page structure
- `src/main.ts`: application entry point
- `src/game.ts`: game loop, Canvas rendering, and controls
- `src/types.ts`: TypeScript types for towers, enemies, and projectiles
- `src/translations.ts`: Finnish and English UI text and language settings
- `src/music.ts`: background music and playback controls
- `src/style.css`: page styles and responsive layout
- `package.json`: development commands and dependencies

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for issue management, branch naming, commit messages, and pull requests.

## Ideas for further development

- New tower types, upgrades, and balancing
- More enemies and maps
- Sound effects and high scores
- UI and accessibility improvements
