# Kehitysohjeet

Ryhmän yhteiset säännöt tehtävienhallintaan sekä Gitin ja GitHubin käyttöön. Tavoitteena on, että kaikki työ näkyy taulussa, `main` pysyy aina toimivana ja jokainen muutos käy läpi koodikatselmoinnin.

## Työnkulku lyhyesti

1. Valitse taulusta tehtävä sarakkeesta *To do*, merkitse se itsellesi ja siirrä *In progress*.
2. Luo haara: `feature/12-sniper-tower`.
3. Avaa valmiista työstä PR, jonka kuvauksessa on `Closes #12`, ja siirrä kortti *In review*.
4. Kun PR on hyväksytty ja mergetty, issue sulkeutuu ja kortti siirtyy automaattisesti *Done*.

## Tehtävienhallinta

Projektin tehtävät hallitaan GitHub Issuesilla ja repoon linkitetyllä GitHub Projects -taululla.

### Issuet

- Yksi tehtävä on yksi issue. Sopiva koko on 1–3 päivän työ, joka mahtuu yhteen haaraan ja PR:ään. Isot kokonaisuudet pilkotaan *sub-issueiksi*.
- Kirjaa bugit ja ideat issueiksi heti, jotta mikään ei jää keskustelujen varaan.
- Issue luodaan pohjasta: *Ominaisuus*, *Bugi* tai *Muu tehtävä*. Otsikko kirjoitetaan englanniksi ja kertoo, mitä tehdään, esim. *Add sniper tower*.
- Jokaisessa issuessa on **hyväksymiskriteerit**, eli lista ehdoista, joiden täyttyessä tehtävä on valmis.
- Tehtävää koskevat päätökset kirjataan issuen kommentteihin, vaikka niistä olisi sovittu muualla.

### Labelit

Jokaisella issuella on täsmälleen yksi tyyppilabel. Tyypit vastaavat haaratyyppejä.

| Label | Käyttötarkoitus | Haara |
| --- | --- | --- |
| `feature` | Uusi ominaisuus | `feature/` |
| `bug` | Virhe | `fix/` |
| `refactor` | Koodin rakenteen parannus | `refactor/` |
| `docs` | Dokumentaatio | `docs/` |
| `test` | Testit | `test/` |
| `chore` | Riippuvuudet, konfiguraatio ja ylläpito | `chore/` |

Lisäksi käytössä ovat seuraavat labelit:

- `priority: high` merkitsee kiireellisen tehtävän, joka tehdään ensin.
- `good first issue` merkitsee helpon aloitustehtävän.
- `discussion` merkitsee asian, josta sovitaan ryhmän kanssa ennen toteutusta.

### Vastuuhenkilö

- Kun aloitat tehtävän, merkitse se itsellesi (*Assignees*). Älä aloita tehtävää, jolla on jo tekijä.
- Jos jätät tehtävän kesken, poista merkintä ja kirjoita issueen, mihin jäit.

### Projects-taulu

Taulun sarakkeet kuvaavat tehtävän tilaa:

| Tila | Tarkoitus | Siirto |
| --- | --- | --- |
| *Backlog* | Kirjattu, ei vielä valittu tehtäväksi | automaattinen, kun issue luodaan |
| *To do* | Sovittu tehtäväksi seuraavaksi | ryhmä yhdessä |
| *In progress* | Työn alla | tekijä, kun haara luodaan |
| *In review* | PR avattu ja odottaa katselmointia | tekijä, kun PR avataan |
| *Done* | Mergetty `main`-haaraan | automaattinen |

Issue suljetaan vasta, kun muutos on `main`-haarassa. Jos tehtävää ei tehdä, issue suljetaan valinnalla *Close as not planned* ja kommentissa kerrotaan syy.

## Perusperiaatteet

- `main`-haaraan ei pushata suoraan. Kaikki muutokset tulevat Pull Requestin (PR) kautta.
- Jokainen tehtävä tehdään omassa haarassaan, joka luodaan ajantasaisesta `main`-haarasta.
- Yksi haara ja yksi PR käsittelee yhden asian. Pienet PR:t on helpompi katselmoida.
- Commit-viestit, haarojen nimet ja PR-otsikot kirjoitetaan englanniksi.

## Haarat

Haaran nimi muodostetaan tyypistä ja lyhyestä kuvauksesta: `<tyyppi>/<kuvaus>`. Käytä pieniä kirjaimia ja erota sanat väliviivalla. Jos tehtävällä on GitHub-issue, lisää sen numero alkuun.

| Tyyppi | Käyttötarkoitus | Esimerkki |
| --- | --- | --- |
| `feature/` | Uusi ominaisuus | `feature/12-sniper-tower` |
| `fix/` | Bugikorjaus | `fix/enemy-path-offset` |
| `refactor/` | Koodin rakenteen parannus ilman toiminnallista muutosta | `refactor/split-game-loop` |
| `docs/` | Dokumentaatio, kuten README | `docs/git-guidelines` |
| `test/` | Testien lisääminen tai korjaaminen | `test/tower-targeting` |
| `chore/` | Riippuvuudet, konfiguraatio ja muu ylläpito | `chore/update-vite` |

```sh
git switch main
git pull
git switch -c feature/sniper-tower
```

Pidä haara ajan tasalla, jos `main` on muuttunut työn aikana: `git pull origin main`. Konfliktit ratkaisee haaran tekijä ennen mergeä.

## Commit-viestit

- Otsikkorivi on lyhyt (enintään noin 50–72 merkkiä) ja kirjoitetaan käskymuodossa: *Add*, *Fix*, *Remove*, ei *Added* tai *Fixes*.
- Otsikko alkaa isolla kirjaimella eikä pääty pisteeseen.
- Tarvittaessa otsikon jälkeen tyhjä rivi ja lyhyt selitys siitä, **miksi** muutos tehtiin.
- Commitoi pieninä, loogisina kokonaisuuksina. Vältä viestejä kuten `fix`, `wip` tai `asdf`.

```text
Add sniper tower with long range

Sniper tower costs 120 coins and fires slowly but deals
high damage. Gives players an option against tough enemies.
```

## Pull Requestit

Kun tehtävä on valmis, pushaa haara ja avaa PR `main`-haaraan.

**PR:n tiedot**

- **Otsikko:** lyhyt kuvaus muutoksesta, samaan tapaan kuin commit-viesti.
- **Kuvaus:** mitä muutettiin ja miksi.
- **Testaus:** miten muutos on testattu, esimerkiksi mitä pelissä kokeiltiin.
- **Kuvakaappaus** tai lyhyt video, jos muutos näkyy käyttöliittymässä.
- **Issue-linkitys:** `Closes #12` sulkee issuen automaattisesti mergen yhteydessä.

Repossa on PR-pohja (`.github/pull_request_template.md`), joka täyttää rungon valmiiksi.

**Ennen PR:n avaamista**

- `npm run build` menee läpi ilman virheitä.
- Peli käynnistyy ja muutos toimii selaimessa (`npm run dev`).
- Ylimääräiset `console.log`-rivit ja kommentoitu koodi on poistettu.

**Katselmointi ja merge**

- Vähintään **yksi muu ryhmän jäsen** hyväksyy (Approve) PR:n ennen mergeä. Omaa PR:ää ei hyväksytä itse.
- Katselmoija tarkistaa, että koodi on ymmärrettävää ja muutos toimii. Tarvittaessa haara ajetaan omalla koneella.
- Kommentit käsitellään joko korjaamalla tai vastaamalla. Keskustelu pidetään asiallisena ja kohdistetaan koodiin, ei henkilöön.
- PR:n mergeää sen tekijä hyväksynnän jälkeen. Käytä **Squash and merge** -vaihtoehtoa, jolloin `main`-historiaan jää yksi siisti commit per PR.
- Haara poistetaan mergen jälkeen.
- Keskeneräisen työn voi avata **Draft PR**:nä, jos haluaa palautetta jo työn aikana.

## Muuta huomioitavaa

- Älä commitoi `node_modules/`- tai `dist/`-kansioita, salasanoja tai API-avaimia. `.gitignore` hoitaa yleisimmät tapaukset.
- Tarkista ennen commitia `git status` ja `git diff`, jotta mukaan ei päädy vahingossa ylimääräisiä tiedostoja.
- Älä käytä `git push --force` -komentoa jaettuihin haaroihin, ja `main`-haaraan ei koskaan.
- Sovi isommista muutoksista, kuten tiedostorakenteen muuttamisesta, ryhmän kanssa etukäteen, jotta vältetään hankalat konfliktit.
