# Tower Defence

Ohjelmistotuotannon kurssiprojektin aloituspohja. Peli käyttää TypeScriptiä, HTML:ää ja CSS:ää. Vite tarjoaa paikallisen kehityspalvelimen ja tuotantokoontiversion.

## Käynnistäminen

Asenna riippuvuudet kerran komennolla `npm install` ja käynnistä kehityspalvelin komennolla `npm run dev`. Avaa terminaalin ilmoittama osoite selaimessa. Tuotantoversion voi koota komennolla `npm run build`.

## Pelaaminen

1. Valitse aloitusvalikosta **Kiemurteleva rata** tai **Pitkä rata** ja paina **Aloita peli**.
2. Valitse **Perustorni** ja klikkaa kentästä ruutua polun vierestä. Torni maksaa 50 kolikkoa.
3. Paina **Aloita aalto**. Tornit ampuvat automaattisesti kantamalleen tulevia vihollisia.
4. Vihollistyyppejä ovat nopea kiitäjä, tavallinen vakooja ja hidas panssaroitu vihollinen. Niillä on eri määrä kestävyyttä ja eri palkkiot.
5. Aallon torjumisesta saa 20 bonuskolikkoa.
6. Jos 10 vihollista pääsee maaliin, peli päättyy. **Aloita alusta** nollaa pelin. **Vaihda karttaa** vie takaisin karttavalintaan.

## Projektin rakenne

- `index.html` – sivun rakenne
- `src/main.ts` – sovelluksen aloituspiste
- `src/game.ts` – pelisilmukka, piirtäminen ja käyttöliittymän tapahtumat
- `src/types.ts` – tornien, vihollisten ja ammusten TypeScript-tyypit
- `src/style.css` – ulkoasu ja responsiivisuus
- `package.json` – kehityskomennot ja riippuvuudet

## Kehitysohjeet

Tehtävienhallinta, haarojen nimeäminen, commit-viestit ja PR-käytännöt on kuvattu tiedostossa [CONTRIBUTING.md](CONTRIBUTING.md).

## Jatkokehitys ryhmälle

- Uudet tornityypit, päivitykset ja tasapainotus
- Erilaiset viholliset ja kentät
- Äänet, aloitusruutu ja ennätysten tallennus
- Käyttöliittymän ja saavutettavuuden parantaminen
- Git-haarat, tehtävien jako ja sovitut koodikatselmoinnit

## Tekniikkavalinta

TypeScript, CSS ja HTML ovat hyvä aloitusvalinta pieneen selainpeliin. Vite tarjoaa nopean kehityspalvelimen ja yksinkertaisen koontiprosessin. TypeScriptin tyypit helpottavat pelin rakenteen ylläpitoa ryhmätyössä. Canvas soveltuu kentän ja pelihahmojen piirtämiseen, ja käyttöliittymä tehdään tavallisilla HTML-elementeillä.
