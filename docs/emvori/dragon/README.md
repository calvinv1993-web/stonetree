# EMVORI – Parallax voor de gouden-draakscène

Dit pakket bevat de drie opnieuw geschilderde lagen voor één scène. Gebruik `reference.png` voor de compositie op nulverschuiving. De illustraties zijn opnieuw geschilderd en wijken in details van het referentiebeeld af.

| Bestand | Afmeting | Start x | Start y | Camerafactor | Inhoud |
|---|---|---:|---:|---:|---|
| `assets/far.png` | 2572 × 724 px | −200 | 0 | 0,9 | Dekkende lucht, wolken en verre bergen |
| `assets/mid.png` | 2172 × 724 px | 0 | 0 | 1,0 | Stad, draak en personages met transparantie rondom de contouren |
| `assets/near.png` | 2572 × 724 px | −200 | 0 | 1,1 | Schoorsteen en borstwering op transparantie |

## Integratie

1. Gebruik één wereldcoördinatenstelsel met het referentiekader van 2172 × 724 px. Teken in deze volgorde: far, mid, near. Gebruik dezelfde schaal voor alle lagen, met behoud van hun eigen breedte en het alfakanaal.
2. Bereken in wereldpixels `x = startX - cameraX * factor` en `y = startY`. Zet daarna alle lagen met dezelfde schaal en verticale uitlijning om naar schermpixels. Bij `cameraX = 0` liggen de geregistreerde lagen op elkaar.
3. Beperk het camerabereik aan beide uiteinden tot het gebruikte beeldmateriaal en knip bij op de rand van de viewport. Controleer dat de verre laag het hele zichtbare beeld dekt en dat de doorgetekende voorgrond nergens aan een bestandsrand wordt afgekapt.
4. Gebruik de bestaande introflow en invoer van de game. Controleer op een smal iPhone-formaat en een breed scherm, inclusief beide uiteinden van de pan. Vergelijk bij nulverschuiving met `reference.png` en controleer bij beweging de dakranden, vleugels en lege ruimte achter de bewegende schoorsteen en borstwering.

## Controle van de beeldbestanden

De drie lagen zijn samengesteld op 21 relatieve posities tussen −100 en +100 px, met far en near in tegengestelde richting ten opzichte van mid. Elk testbeeld was volledig gevuld. De draaiende game en het werkelijke camerabereik moeten nog in het project worden getest.
