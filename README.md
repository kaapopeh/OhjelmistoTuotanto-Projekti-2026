# Tower Defence

Ohjelmistotuotannon kurssiprojektin aloituspohja. Peli käyttää TypeScriptiä, HTML:ää ja CSS:ää. Vite tarjoaa paikallisen kehityspalvelimen ja tuotantokoontiversion.

## Käynnistäminen

Asenna riippuvuudet kerran komennolla `npm install` ja käynnistä kehityspalvelin komennolla `npm run dev`. Avaa terminaalin ilmoittama osoite selaimessa. Tuotantoversion voi koota komennolla `npm run build`.

## Pelaaminen

1. Valitse aloitusvalikosta **Kiemurteleva rata**, **Pitkä rata**, **Oikopolku** tai **Siksakrata** ja paina **Aloita peli**.
2. Sijoita **Perustorni** (50 kolikkoa), **Kaukotorni** (60) tai **Lähitorni** (100) vapaaseen ruutuun radan ulkopuolelle. Kaukotorni voi vaihtaa ammuksen kohdetta lennosta kerran, jos alkuperäinen kohde poistuu. Lähitorni tekee enemmän vahinkoa lyhyellä kantamalla. **Ansa** maksaa 75 kolikkoa ja käy vain radalle.
3. Paina **Aloita aalto**. Etenemispalkki näyttää, montako vihollista on torjuttu tai päässyt maaliin. Seuraavan aallon voi aloittaa, kun kaikki ovat poistuneet kentältä.
4. Vihollisesta saatava palkkio riippuu sen tyypistä. Maaliin päässeestä vihollisesta ei saa kolikoita. **Viholliset**-valikosta näet kaikkien tyyppien perusarvot ja kyvyt. Parantuja tulee mukaan aallossa 2 ja Jakautuja aallossa 4.
5. Ensimmäisen aallon läpäisystä saa 15 kolikkoa. Palkkio kasvaa 2 kolikolla joka aallolla enintään 25 kolikkoon. Aallosta ilman läpipääsyjä saa 10 lisäkolikkoa.
6. Jos 10 vihollista pääsee maaliin, peli päättyy. **Aloita alusta** nollaa pelin. **Vaihda karttaa** vie takaisin karttavalintaan.

Joka viidennen aallon viimeinen vihollinen on **Bossi**. Sen peruskestävyys on 30 ja ansa tekee sille 4 vahinkoa. Bossi vapauttaa tuhoutuessaan kuusi vihollista, jotka jatkavat samasta kohdasta rataa.

Klikkaa kentälle rakennettua tornia tai ansaa nähdäksesi sen parannukset ja myyntihyvityksen. Myynnistä saa puolet alkuperäisestä ostohinnasta alaspäin pyöristettynä. Ampuvien tornien kantamaa, vahinkoa ja laukaisunopeutta voi parantaa kaksi kertaa, ja tornille voi valita joko läpäisyn tai myrkyn. Ansan parannukset lyhentävät latausaikaa.

Taustamusiikki alkaa, kun painat **Aloita peli**. Sivupaneelista voi mykistää musiikin tai vaihtaa kappaleen. Kappaleet soivat vuorotellen. Ne on muunnettu käyttäjän toimittamista MIDI-tiedostoista Ogg-muotoon: `07_hotelcalifornia.mid`, `17_Foggy_Mountain_Breakdown.mid` ja `12_Dueling_Banjos.mid`.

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
