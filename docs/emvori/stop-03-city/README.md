# EMVORI – Stop 3 · Boven de brandende stad

Deze stop duurt 6,4 seconden. De camera kijkt schuin van boven op de gouden draak. Daken en plein schuiven onder hem door, rook drijft tussen hem en de stad, en zijn schaduw beweegt over het plein.

## Beelden en bediening

- `preview.mp4` is de goedgekeurde video op 1440 × 480 px.
- `preview.html` opent een lokale Canvas-demo met opnieuw afspelen en een tijdschuifregelaar. Pak de hele ZIP uit en behoud de mapstructuur.
- `reference.png` is het referentiebeeld voor dit luchtshot op 2172 × 724 px.
- `stop03.js` bevat de afspeelbare scène, zonder externe afhankelijkheden.

| Bestand | Functie |
|---|---|
| `assets/far.png` | Dekkende stad, volledig doorgetekend achter de draak |
| `assets/mid.png` | Drie rookpluimen met transparantie op één werkblad |
| `assets/near.png` | Geschilderde draak op transparantie, als bronbeeld |
| `assets/dragon-flight-{0,1,2,3}.webp` | Veertig voorbereide houdingen voor de subtiele vleugelbeweging |
| `assets/shadow.png` | Zachte schaduw die op het grondvlak meebeweegt |
| `assets/fire-glow.webp` | Uitgelijnd lichtmasker voor de flikkering boven de brandhaarden |

## Integratie

1. Voeg stop 3 in na de zolder van stop 2. Gebruik de bestaande introflow en afspeelbesturing.
2. Gebruik de beeldregie uit `preview.mp4` en de rendercode uit `stop03.js`. De stad beweegt in een uitsnede van 1908 × 636 wereldpixels. Tijdens het shot loopt de oorsprong van die uitsnede van (44, 84) naar (226, 16). De rook beweegt met een eigen offset en windrichting. De draak blijft in beeld door de combinatie van cameratracking, vleugelbeweging en lichte bank.
3. Render in deze volgorde: stad, vuurgloed, schaduw, rook en draak. Koppel de scène aan de tijdlijn van de intro, met tijd in seconden. Plaats en dimensioneer het canvas vóór initialisatie. Roep `resize()` aan bij een verandering van de canvasafmetingen.
4. Houd tijdens mobiele weergave de vleugels, het plein en de vuurhaarden zichtbaar. De demo behoudt de goedgekeurde 3:1-compositie ook op smalle schermen.

```js
const scene = await window.EmvoriStop03.mount(canvas, {
  assetBase: '/pad/naar/stop03/assets/'
})
scene.renderAt(seconds)
```

De bediening van de HTML-demo dient voor lokale beoordeling. De engine kan de renderer rechtstreeks aanroepen. Roep bij pauzeren, zoeken of opnieuw afspelen dezelfde functie aan met de gewenste tijd.

## Verificatie

De renderopdrachten zijn op vijf tijdstippen gecontroleerd voor desktop, mobiel portret en mobiel landschap. Het middelpunt van de renderer is visueel vergeleken met de goedgekeurde video. De game-integratie en de Safari/iPhone-test moeten in het project plaatsvinden.
