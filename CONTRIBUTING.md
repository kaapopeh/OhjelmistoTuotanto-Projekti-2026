# Git-käytännöt

Ryhmän yhteiset säännöt Gitin ja GitHubin käyttöön. Tavoitteena on, että `main` pysyy aina toimivana ja jokainen muutos käy läpi koodikatselmoinnin.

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
