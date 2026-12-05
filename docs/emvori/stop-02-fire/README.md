# EMVORI – Stop 2 · De eerste vuurstoot

De jongen zit onder het dakluik terwijl zijn vader het van buiten dichttrekt. De vuurstoot loopt van rechts naar links achter de kapotte dakrand en blijft na de inslag tot het eind van de scène zichtbaar. Leien komen los, tuimelen en vallen voor de zolderwand langs.

## Inhoud

- **preview.html** speelt de scène af en biedt een tijdschuifregelaar. Pak de hele ZIP uit en open dit bestand in een browser.
- **preview.mp4** toont dezelfde scène als voorbeeld. De game kan de afzonderlijke lagen met **stop02.js** renderen.
- **reference.png** houdt de goedgekeurde compositie vast.
- **assets/** bevat de drie parallaxlagen en de drie transparante vlamatlassen. De achtergrond bevat de geschilderde rooklucht. Het vuur volgt een vooraf berekende stroming. Vonken drijven mee met de hete lucht. Leien, stof en licht worden afzonderlijk gerenderd.

| Laag | Bestand | Afmeting | Start x | Start y | Camerafactor |
|---|---|---:|---:|---:|---:|
| VER | `assets/far.png` | 2572 × 724 px | −200 | 0 | 0,9 |
| MIDDEN | `assets/mid.png` | 2172 × 724 px | 0 | 0 | 1,0 |
| DICHTBIJ | `assets/near.png` | 2172 × 724 px | 0 | 0 | 1,1 |
| Effect | `assets/fire-flow-{0,1,2}.webp` | 1792 × 924 px per atlas | Via de renderer | Via de renderer | 0,9 |

## Integratie

1. Voeg stop 2 toe na het bestaande beeld op het dak, op het moment dat de intro naar de zolder gaat. Behoud de overgangs- en afspeelbesturing van de game.
2. Gebruik het referentiekader van 2172 × 724 wereldpixels. Laagpositie is `startX - cameraX * factor` met dezelfde schaal en verticale uitlijning voor de drie lagen. Render achtereenvolgens rooklucht, vuur en buitenvonken, zolder, stof/leien/binnenvonken en de voorste balk. Het kortdurende gereflecteerde licht komt over het samengestelde beeld.
3. De renderer is een voorbeeld zonder externe afhankelijkheden. Laad `stop02.js` één keer en initialiseer na plaatsing en afmetingen van de canvas. Gebruik het eigen animatiekader van de intro en geef de verstreken tijd in seconden mee. Roep `resize()` aan als de canvasafmetingen veranderen.

```js
const scene = await window.EmvoriStop02.mount(canvas, {
  assetBase: '/pad/naar/stop02/assets/'
})
scene.renderAt(seconds, cameraX)
```

Laat `cameraX` weg om de camerabeweging van de preview te gebruiken. De renderer begrenst de camera aan de beeldbreedte. De scène duurt 3,8 s en het impactmoment begint op 0,94 s. Vanaf dat moment blijft het vuur actief. De drie atlases bevatten samen 72 frames van 448 × 154 px, op 24 beelden per seconde. Vonken hebben elk een eigen start, luchtweerstand, opstijging en afkoeling. De leien gebruiken vaste startposities, zwaartekracht en individuele rotatie, zodat pauzeren, terugspoelen en opnieuw afspelen hetzelfde beeld op dezelfde tijd opleveren.

## Verificatie

De renderstappen zijn op acht tijdstippen gecontroleerd voor desktop-, mobiel portret- en mobiel landschapformaat. De video is gerenderd met dezelfde tijdlijn. Controleer in de game de overgang vanuit stop 1, de impact, het afspelen op iPhone/Safari en de beeldranden aan beide uiteinden van de camerabeweging.
