const fi = {
  copy: {
    language: 'Kieli', project: 'Ohjelmistotuotannon projekti',
    intro: 'Valitse puolustettava kartta ja valmistaudu vihollisaaltoihin.',
    chooseMap: 'Valitse kartta', mapOptions: 'Karttavalinnat',
    mapHelp: 'Valitse kartta nähdäksesi sen tiedot.', play: 'Aloita peli',
    wave: 'Aalto', changeMap: 'Vaihda karttaa', board: 'Tower Defence -pelikenttä',
    defence: 'Puolustus', buildable: 'Rakennettavat tornit',
    placementHelp: 'Valitse rakennettava puolustus tai paina kentällä olevaa tornia tai ansaa.',
    specialHelp: 'Valitse yksi erikoiskyky. Valinta on pysyvä tälle tornille.',
    sell: 'Myy', startWave: 'Aloita aalto', reset: 'Aloita alusta',
    music: 'Taustamusiikki', mute: 'Mykistä musiikki', nextTrack: 'Seuraava kappale',
    objective: 'Pelin tavoite',
    livesRule: 'Estä vihollisia pääsemästä reitin loppuun. Jokainen läpi päässyt vähentää elämiä yhdellä.',
    coinsRule: 'Saat kolikoita torjutuista vihollisista ja läpäistyistä aalloista. Jos yksikään vihollinen ei pääse läpi, saat 10 lisäkolikkoa.',
    trapRule: 'Ansa nappaa yhden kohdalleen tulevan vihollisen ja latautuu 5 sekuntia. Bossille ansa tekee 4 vahinkoa.',
    enemies: 'Viholliset', enemyGuide: 'Alla näkyvät perusarvot. Nopeus ja kestävyys kasvavat aaltojen edetessä.',
    credit: 'Prototyyppi · HTML, CSS ja TypeScript',
  },
  maps: {
    detour: { name: 'Kiemurteleva rata', difficulty: 'Normaali' },
    'server-hall': { name: 'Pitkä rata', difficulty: 'Helppo' },
    shortcut: { name: 'Oikopolku', difficulty: 'Vaikea' },
    switchback: { name: 'Siksakrata', difficulty: 'Normaali' },
  },
  towers: {
    basic: { name: 'Perustorni', role: 'Yleistorni' },
    long: { name: 'Kaukotorni', role: 'Hakeutuvat ammukset' },
    short: { name: 'Lähitorni', role: 'Suuri vahinko' },
    trap: { name: 'Ansa', role: 'Vain radalle' },
  },
  stats: {
    rangeLevel: { name: 'Kantama', effect: '+25' },
    damageLevel: { name: 'Vahinko', effect: '+1' },
    rechargeLevel: { name: 'Latausaika', effect: '−1 s' },
    fireRateLevel: { name: 'Laukaisuväli', effect: '−15 % perusvälistä' },
  },
  specials: {
    pierce: { name: 'Läpäisy', effect: 'osuu myös yhteen takana olevaan viholliseen' },
    poison: { name: 'Myrkky', effect: '1 vahinko/s, 3 s' },
  },
  enemies: {
    runner: { name: 'Kiitäjä', info: 'Liikkuu nopeasti ja kestää vähän osumia.' },
    agent: { name: 'Vakooja', info: 'Tavallinen vihollinen.' },
    armored: { name: 'Panssaroitu', info: 'Liikkuu hitaasti ja kestää monta osumaa.' },
    regenerator: { name: 'Parantuja', info: 'Aallosta 2 alkaen. Palauttaa 0,6 kestävyyttä sekunnissa, kun myrkky ei vaikuta.' },
    splitter: { name: 'Jakautuja', info: 'Aallosta 4 alkaen. Jakautuu tuhoutuessaan kahdeksi sirpaleeksi.' },
    fragment: { name: 'Sirpale', info: 'Syntyy jakautujasta. Liikkuu nopeasti ja kestää vähän osumia.' },
    boss: { name: 'Bossi', info: 'Joka viidennen aallon lopussa. Ansa tekee 4 vahinkoa. Tuhoutuessaan vapauttaa kuusi vihollista.' },
  },
  coins: (value: number) => value === 1 ? '1 kolikko' : `${value} kolikkoa`,
  level: (value: number, max: number) => `Taso ${value}/${max}`,
  max: 'maksimi', selected: 'Valittu', locked: 'Lukittu',
  idle: 'Rakenna puolustuksesi ja aloita aalto.', gameOver: 'Peli päättyi',
  gameOverHelp: 'Peli päättyi. Aloita alusta ja yritä uudelleen.',
  waveRunning: 'Aalto käynnissä…',
  waveProgress: (wave: number, resolved: number, total: number) => `Aalto ${wave} · ${resolved}/${total} vihollista käsitelty`,
  waveStarted: (wave: number, boss: boolean) => boss ? `Aalto ${wave} · Bossi saapuu viimeisenä!` : `Aalto ${wave} lähestyy!`,
  waveReward: (wave: number, coins: number, bonus: number) => `Aalto ${wave} päättyi. Palkkio: ${coins} kolikkoa${bonus ? ` + ${bonus} kolikkoa täydestä torjunnasta` : ''}.`,
  mapPreview: (name: string) => `Kartan ${name} reitti`,
  mapSelected: (name: string) => `Kartta ${name} valittu. Rakenna puolustuksesi ja aloita aalto.`,
  placeTrap: 'Aseta ansa vapaaseen ruutuun radalla.',
  placeTower: (name: string) => `Rakenna ${name.toLowerCase()} vapaaseen ruutuun radan ulkopuolelle.`,
  trapOnly: 'Ansan voi asettaa vain radalle.', towerOffPath: 'Tornia ei voi rakentaa polun päälle.',
  tooPoor: 'Kolikot eivät riitä.',
  built: (name: string) => `${name} rakennettu!`,
  upgraded: (name: string, level: number) => `${name} parannettu tasolle ${level}.`,
  unlocked: (name: string) => `${name} avattu.`,
  sold: (refund: number) => `Puolustus myyty. Sait ${refund} kolikkoa.`,
  trapStats: (seconds: number) => `Latausaika ${seconds} s`,
  towerStats: (range: number, damage: number, interval: number) => `Kantama ${range} · Vahinko ${damage.toLocaleString('fi-FI')} · Laukaisuväli ${interval.toLocaleString('fi-FI', { maximumFractionDigits: 2 })} s`,
  enemyStats: (health: number, speed: number, coins: number) => `Kestävyys ${health} · Nopeus ${speed} · ${coins} kolikkoa`,
};

export type Translation = typeof fi;
const en: Translation = {
  copy: {
    language: 'Language', project: 'Software engineering project',
    intro: 'Choose a map to defend and prepare for enemy waves.',
    chooseMap: 'Choose a map', mapOptions: 'Map options',
    mapHelp: 'Choose a map to see its difficulty.', play: 'Start game',
    wave: 'Wave', changeMap: 'Change map', board: 'Tower Defence game board',
    defence: 'Defence', buildable: 'Buildable defences',
    placementHelp: 'Choose a defence to build or select a tower or trap on the board.',
    specialHelp: 'Choose one special ability. The choice is permanent for this tower.',
    sell: 'Sell', startWave: 'Start wave', reset: 'Restart',
    music: 'Background music', mute: 'Mute music', nextTrack: 'Next track',
    objective: 'Objective',
    livesRule: 'Stop enemies before they reach the end of the path. Each enemy that gets through costs one life.',
    coinsRule: 'Earn coins by defeating enemies and surviving waves. If no enemy gets through, you earn 10 extra coins.',
    trapRule: 'A trap catches one enemy and recharges in 5 seconds. Traps deal 4 damage to the Boss.',
    enemies: 'Enemies', enemyGuide: 'These are the base stats. Speed and health increase as waves progress.',
    credit: 'Prototype · HTML, CSS and TypeScript',
  },
  maps: {
    detour: { name: 'Winding Path', difficulty: 'Normal' },
    'server-hall': { name: 'Long Route', difficulty: 'Easy' },
    shortcut: { name: 'Shortcut', difficulty: 'Hard' },
    switchback: { name: 'Switchback', difficulty: 'Normal' },
  },
  towers: {
    basic: { name: 'Basic Tower', role: 'All-rounder' },
    long: { name: 'Long-Range Tower', role: 'Homing shots' },
    short: { name: 'Short-Range Tower', role: 'High damage' },
    trap: { name: 'Trap', role: 'Path only' },
  },
  stats: {
    rangeLevel: { name: 'Range', effect: '+25' },
    damageLevel: { name: 'Damage', effect: '+1' },
    rechargeLevel: { name: 'Recharge time', effect: '−1 s' },
    fireRateLevel: { name: 'Shot interval', effect: '−15% of base interval' },
  },
  specials: {
    pierce: { name: 'Piercing', effect: 'hits one extra enemy behind the target' },
    poison: { name: 'Poison', effect: '1 damage/s for 3 s' },
  },
  enemies: {
    runner: { name: 'Runner', info: 'Fast but easily defeated.' },
    agent: { name: 'Agent', info: 'A standard enemy.' },
    armored: { name: 'Armoured Enemy', info: 'Slow but can take several hits.' },
    regenerator: { name: 'Regenerator', info: 'Appears from wave 2. Recovers 0.6 health per second while not poisoned.' },
    splitter: { name: 'Splitter', info: 'Appears from wave 4. Splits into two fragments when defeated.' },
    fragment: { name: 'Fragment', info: 'Spawns from a Splitter. Fast with low health.' },
    boss: { name: 'Boss', info: 'Appears at the end of every fifth wave. Takes 4 damage from traps and releases six enemies when defeated.' },
  },
  coins: (value) => `${value} ${value === 1 ? 'coin' : 'coins'}`,
  level: (value, max) => `Level ${value}/${max}`,
  max: 'max', selected: 'Selected', locked: 'Locked',
  idle: 'Build your defences and start a wave.', gameOver: 'Game over',
  gameOverHelp: 'Game over. Restart to try again.',
  waveRunning: 'Wave in progress…',
  waveProgress: (wave, resolved, total) => `Wave ${wave} · ${resolved}/${total} enemies resolved`,
  waveStarted: (wave, boss) => boss ? `Wave ${wave} · The Boss arrives last!` : `Wave ${wave} incoming!`,
  waveReward: (wave, coins, bonus) => `Wave ${wave} complete. Reward: ${coins} coins${bonus ? ` + ${bonus} coins for a perfect defence` : ''}.`,
  mapPreview: (name) => `${name} route`,
  mapSelected: (name) => `${name} selected. Build your defences and start a wave.`,
  placeTrap: 'Place the trap on an empty path tile.',
  placeTower: (name) => `Build the ${name} on an empty tile outside the path.`,
  trapOnly: 'Traps can only be placed on the path.', towerOffPath: 'Towers cannot be built on the path.',
  tooPoor: 'Not enough coins.',
  built: (name) => `${name} built!`,
  upgraded: (name, level) => `${name} upgraded to level ${level}.`,
  unlocked: (name) => `${name} unlocked.`,
  sold: (refund) => `Defence sold for ${refund} coins.`,
  trapStats: (seconds) => `Recharge time ${seconds} s`,
  towerStats: (range, damage, interval) => `Range ${range} · Damage ${damage} · Shot interval ${interval.toLocaleString('en-GB', { maximumFractionDigits: 2 })} s`,
  enemyStats: (health, speed, coins) => `Health ${health} · Speed ${speed} · ${coins} coins`,
};

const translations = { fi, en };
type Language = keyof typeof translations;
type CopyKey = keyof Translation['copy'];
const storageKey = 'tower-defence-language';
export let t = fi;

export function setupLanguage(refresh: () => void): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-language]');
  function applyLanguage(language: Language): void {
    t = translations[language];
    document.documentElement.lang = language;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.language === language));
    }
    for (const element of document.querySelectorAll<HTMLElement>('[data-i18n]')) {
      element.textContent = t.copy[element.dataset.i18n as CopyKey];
    }
    for (const element of document.querySelectorAll<HTMLElement>('[data-i18n-label]')) {
      element.setAttribute('aria-label', t.copy[element.dataset.i18nLabel as CopyKey]);
    }
    refresh();
  }

  let language: Language = 'fi';
  try {
    if (localStorage.getItem(storageKey) === 'en') language = 'en';
  } catch {
    // Language switching still works when storage is disabled.
  }
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const selected = button.dataset.language;
      if (selected !== 'fi' && selected !== 'en') return;
      applyLanguage(selected);
      try {
        localStorage.setItem(storageKey, selected);
      } catch {
        // The current selection remains active for this page.
      }
    });
  }
  applyLanguage(language);
}
