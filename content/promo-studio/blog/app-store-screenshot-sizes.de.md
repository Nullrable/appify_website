---
title: "App-Store- und Google-Play-Screenshotgrößen im Überblick"
description: "iPhone 6,1 bis 6,9 Zoll, zwei iPad-Größen, zwei iPhone-Duo-Formate sowie Android-Phones, Tablets, TV und Watch: die Store-Maße zum Nachschlagen."
date: 2026-11-22
lang: de
slug: app-store-screenshot-sizes
---

Wenn ein Screenshot nicht hochlädt, liegt es meist an der Größe. Unten stehen die Original-Pixel, die die Stores verlangen.

## iOS

| Gerät | Pixel |
| --- | --- |
| iPhone 6,1 Zoll | 1179 × 2556 |
| iPhone 6,3 Zoll | 1206 × 2622 |
| iPhone 6,7 Zoll | 1290 × 2796 |
| iPhone 6,9 Zoll | 1320 × 2868 |
| iPad 13 Zoll | 2064 × 2752 |
| iPad 12,9 Zoll | 2048 × 2732 |
| iPhone Duo (zwei Größen) | wie im Store-Backend angegeben |

## Google Play

| Gerät | Pixel |
| --- | --- |
| Phone 9:16 | 1080 × 1920 |
| Phone mit langem Display | 1080 × 2400 |
| Tablet | Breite 1200 |
| Großes Tablet | Breite 1600 |
| Android TV | 1920 × 1080 |
| Wear OS | 1080 × 1080 |

## Vier Stellen, an denen es hakt

**Tablet-Größen sind Breiten.** Bei 1200 oder 1600 Pixeln Breite ergibt sich die Höhe aus dem vom Store vorgegebenen Verhältnis, nicht aus einem festen Wert.

**Skaliere exportierte Bilder nicht selbst.** Jede Skalierung kostet Schärfe. Richtig ist, in der Originalgröße zu rendern und in der Originalgröße zu exportieren.

**Mische keine Größen in einem Set.** Alle Seiten eines Screenshot-Sets brauchen dieselbe Größe, sonst weist der Store den Upload zurück oder schneidet zu.

**iOS und Android sind zwei verschiedene Sätze.** Andere Verhältnisse, also getrennt layouten, eine andere Auflösung allein reicht nicht.

## Der unkomplizierte Weg

In Promo Studio sind diese Größen schon drin: Ein Projekt enthält den iOS- und den Google-Play-Satz. Du setzt dein Material einmal ein, änderst den Text einmal, und beide Stores sind fertig.
