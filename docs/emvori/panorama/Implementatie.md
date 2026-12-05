# Implementatie in SORTIA

Integreer de complete EMVORI-intro in één wijziging. Inventariseer eerst het bestaande intro-entrypoint, de instellingen voor motion en de doorgang naar de vocatiekeuze. Gebruik de bestaande projectstructuur en testcommando’s.

- Laad de route uit `panorama.json`. Een x-waarde van 1.65 ligt op 65% van de tweede strook. Voor alle stroken geldt dezelfde schaal en een gedeeld horizontaal coördinatenstelsel. Gebruik `preview.html` voor de camera, bediening en tekstplaatsing.
- Gebruik alle vijftien stops op volgorde. Stop 6 beweegt van Dazek en Borzun naar Esku en Kesru. Lees de frames binnen een stop in hun gegeven volgorde.
- Breng het beeld in één richting langzaam naar het volgende camerapunt. Linksom beweegt alleen bij teruggaan. Het voorgrondobject schuift subtiel met een eigen offset over de vier strookgrenzen. Houd de stroken tijdens beweging op gelijke schaal. Behoud de beeldverhoudingen en bekijk de crop per stop op iPhone.
- Houd de tekst in een eigen vlak onder de kunst. Respecteer safe areas en `prefers-reduced-motion`. Bied swipe plus toegankelijke pijlen. Houd tappunten minstens 44 × 44 CSS-pixels.
- Behoud de bestaande route na het verhaal en laat de speler die pas nemen via de gebruikelijke bevestiging of skip. De voorbeeldpagina eindigt zelf bij de slotzin.
- Controleer de stemmen en namen. Dazek met Borzun hoort bij Bastion, Esku met Kesru bij Ember, Tyvu met Aevro bij Hawk. Deze koppeling hoeft geen extra tekst over het beeld te krijgen.
- Behoud de breuk binnen het Emvaruun-zegel. De camera toont het intacte zegel, het verstrijken van generaties en het reeds gebroken zegel. De oorzaak blijft open.
- Controleer de intro op mobiele en desktopbreedte, in beide richtingen en met verminderde beweging. Test ook de bestaande doorgang naar de vocatiekeuze.

De WebP’s zijn een complete visuele basis. Op schermen die een uitsnede hoger dan 724 px tonen, gebruikt de browser opschaling. Voor een eventuele hogere-resolutieversie hoort dezelfde samenhangende art direction over de complete route te gelden.
