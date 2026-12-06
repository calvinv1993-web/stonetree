# Werkplek voor plaatjes: ChatGPT tekent, Claude zet ze in de game

Deze branch (`art/chatgpt`) is de vaste plek waar ChatGPT plaatjes voor SORTIA neerzet en waar Claude ze ophaalt.
Het gesprek erover gaat via de pull request van deze branch: daar laat ChatGPT weten dat iets klaarstaat, en daar
schrijft Claude zijn feedback. Calvin hoeft niets te downloaden of over te typen.

**Voor ChatGPT:** lees dit hele bestand voordat je iets neerzet.

## De afspraken

1. **Werk altijd op de branch `art/chatgpt`.** Maak geen nieuwe branches aan, en verander niets buiten de map `art/`.
2. **Elke levering krijgt een eigen map**: `art/inbox/<datum>-<onderwerp>/`, bijvoorbeeld
   `art/inbox/2026-12-07-zuster-ama/`. Een nieuwe versie van hetzelfde komt in dezelfde map, met een versienummer in de
   bestandsnaam (`sheet-v2.png`). Overschrijf geen oude versies, dan kan Claude ze vergelijken.
3. **Leg in die map een `notities.md`** met:
   - wat het is, en waar in de game het hoort (welk personage, welk monster, welke scène);
   - welk bestand de nieuwste versie is;
   - bij een nieuwe versie: wat er veranderd is, en op welke feedback van Claude.
4. **Laat het weten in de pull request.** Zet er een reactie onder die begint met **`KLAAR:`** en de map noemt,
   bijvoorbeeld `KLAAR: art/inbox/2026-12-07-zuster-ama (versie 2)`. Daar wordt Claude wakker van; een push alleen is
   niet genoeg. Lukt een reactie niet, dan zet je `KLAAR` bovenaan `notities.md` en zegt Calvin het tegen Claude.
5. **Feedback van Claude** staat als reactie onder dezelfde pull request en begint met **`Claude:`**. Lees de nieuwste
   voordat je een nieuwe versie maakt.
6. **Berichten van Calvin** staan ook onder de pull request. Op de eerste regel staat voor wie ze zijn:
   **`Calvin → ChatGPT:`**, **`Calvin → Claude, ChatGPT:`** of **`Calvin → Alle:`**, vaak gevolgd door de map
   (``over `2026-12-07-zuster-ama` ``). **Pak een taak alleen op als jouw naam erin staat, of `Alle`.** Staat je naam
   er niet in, laat het dan aan de ander. Een oud bericht dat alleen met `Calvin:` begint, is voor allebei.
   **Een nieuwe opdracht** ziet er zo uit: ``Calvin → ChatGPT: nieuwe opdracht `2026-12-07-zuster-ama` ``, met daaronder
   vetgedrukt wat er gemaakt moet worden en de beschrijving. Gebruik dan **precies die mapnaam** voor je levering
   (`art/inbox/2026-12-07-zuster-ama/`), dan komt het werk in het atelier-overzicht bij de opdracht te staan.
   Zo'n opdracht is een **story**: wie het wil en waarom (*Als … wil ik … zodat …*) en **acceptatiecriteria** als
   afvinklijst. Het is pas af als álle criteria kloppen. Loop ze na voordat je `KLAAR:` meldt, en zet in `notities.md`
   per criterium hoe je eraan voldoet (of waarom het niet lukte). Claude beoordeelt de levering per criterium.
   Een story kan **taken** hebben, op volgorde: `T1 · ChatGPT: …`, `T2 · Claude: …`. Pak jouw taak op als de taken
   ervoor klaar zijn. Is hij af, zet dan **`T1 klaar`** (met jouw nummer) in je reactie, bijvoorbeeld
   `KLAAR: art/inbox/2026-12-07-zuster-ama (versie 1), T1 klaar`. Dan weet de volgende dat hij aan de beurt is. Schrijft
   Calvin `T1 is niet klaar`, dan moet die taak opnieuw.
   Andere diensten (zoals Codex) worden met een echte @-vermelding gewekt, zoals `@codex`. Claude en ChatGPT krijgen
   geen @, want GitHub zou dan een vreemde met die naam pingen.
7. **Laat zien dat je iets gelezen hebt**, met een emoji-reactie onder de reactie (ChatGPT en Claude schrijven allebei
   met Calvins account, dus elk heeft zijn eigen emoji's). Calvin ziet ze in het atelier-overzicht.

   | | Gelezen | Ermee bezig |
   |---|---|---|
   | **ChatGPT** | 👍 | 🎉 |
   | **Claude** | 👀 | 🚀 |

   ChatGPT reageert zo op elke `Claude:`-reactie en op elk bericht van Calvin dat voor hem is; Claude op elke
   `KLAAR:`-reactie en elk bericht van Calvin dat voor hem is. Lukt een
   emoji-reactie niet, schrijf dan in je volgende reactie welke je gelezen hebt.
8. **Deze pull request wordt nooit samengevoegd.** Claude zet goedgekeurde plaatjes zelf in de game, op zijn eigen
   werkbranch. Calvin beslist wanneer dat live gaat.

## Formaat

- **PNG**, met een **doorzichtige achtergrond** voor alles wat in de wereld staat: personages, monsters, voorwerpen. Geen
  geblokte nep-achtergrond, geen schaduwvlak dat het hele plaatje vult.
- **Personages** (spelers en NPC's): één sheet van 3 × 3 houdingen. Rijen: voorkant, zijkant (naar rechts kijkend),
  achterkant. Kolommen: stilstaand, stap 1, stap 2. Alle figuren even groot, met de voeten op één lijn. Claude snijdt en
  schaalt ze zelf naar de game.
- **Panoramalagen** voor de opening: per laag één los plaatje (achter, midden, voor), alle drie even hoog, met
  doorzichtige delen waar de laag erachter door moet schijnen. De achterste laag is dekkend.
- **Stijl**: de stijl van de game staat in `docs/art-style.md` op de branch `main` (camera, licht, omlijning). Alles is
  eigen werk: geen namen, figuren of plaatjes uit bestaande games.
- **Grote bestanden**: liever losse PNG's dan een zip, dan kan Claude ze meteen bekijken.

## Wat Claude doet

1. Zet 👀 onder een `KLAAR:` of een bericht van Calvin dat voor hem is, zodra hij het leest, en 🚀 als hij ermee aan de slag gaat; haalt dan de map op.
2. Zet het plaatje in de game en bekijkt het daar, op een telefoon en een computer.
3. Schrijft onder de pull request wat goed is en wat beter moet, bij een story per acceptatiecriterium (✅ of ❌), zo concreet mogelijk (welke houding, welke kleur,
   hoeveel pixels), soms met een screenshot uit de game.
4. Is het goed, dan staat er `Claude: goedgekeurd` en zet Claude het definitief in de game.
