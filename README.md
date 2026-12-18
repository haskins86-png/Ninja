# Ninja del Bosc

Joc de plataformes per a tauleta, pensat per a nens de 5 anys. Corre pel bosc, salta troncs, roques i estanys,
vola fent voltes sobre els obstacles grans i talla pastissos amb les mans. 30 missions en 6 boscos.

## Com es juga
- **Toca la pantalla** per saltar.
- **Toca un altre cop a l'aire** per volar fent una volta (per als obstacles grans).
- Quan apareix un pastís, **toca** per tallar-lo.
- Ensopegar no penalitza: el ninja només rebota enrere.

## Publicar a GitHub Pages
1. Crea un repositori nou i puja tots aquests fitxers a l'arrel.
2. *Settings → Pages → Deploy from branch → main / (root)*.
3. Obre l'adreça que et doni GitHub des de l'iPad/tauleta.
   - iPad: *Compartir → Afegeix a la pantalla d'inici*.
   - Android: menú del navegador → *Instal·la l'aplicació*.

Un cop obert, funciona sense connexió.

## Personalitzar
- Noms i colors dels ninjes: `NINJAS` al principi de `game.js`.
- Boscos: `WORLDS`. Dificultat i longitud dels nivells: funció `build()` i velocitat a `update()`.

## Nota
Tots els gràfics i sons es generen per codi (no hi ha imatges ni àudios externs). Els personatges són dissenys propis
*inspirats* en la sèrie; si el repositori és públic, pots canviar els noms per uns d'originals.
