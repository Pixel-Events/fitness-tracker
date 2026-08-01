export const defaultPlans = [
  {
    name: "Ganzkörper A",
    dayLabel: "Montag",
    description: "Kraft · ca. 40–50 Min.",
    order: 1,
    exercises: [
      ["Kniebeuge zum Stuhl", 2, "8–10", "Nur schmerzfrei tief gehen.", 90],
      ["Erhöhte Liegestütze", 2, "8–12", "Körper als stabile Linie halten.", 75],
      ["Rudern mit Band / Tasche", 2, "10–12", "Schulterblätter kontrolliert zusammenführen.", 75],
      ["Gesäßbrücke", 2, "12–15", "Oben kurz Gesäß anspannen.", 60],
      ["Bird Dog", 2, "6 je Seite", "Becken ruhig halten.", 45],
      ["Erhöhter Unterarmstütz", 2, "20 Sek.", "Ruhig weiteratmen.", 45]
    ]
  },
  {
    name: "Ruhiges Rudern",
    dayLabel: "Dienstag",
    description: "Ausdauer · 20–45 Min.",
    order: 2,
    exercises: [
      ["Locker einrudern", 1, "5 Min.", "Sehr lockeres Tempo.", 0],
      ["Moderates Rudern", 1, "10–35 Min.", "Kurze Sätze sprechen können.", 0],
      ["Locker ausrudern", 1, "5 Min.", "Puls herunterfahren.", 0]
    ]
  },
  {
    name: "Ganzkörper B",
    dayLabel: "Donnerstag",
    description: "Kraft · ca. 40–50 Min.",
    order: 3,
    exercises: [
      ["Aufstehen vom Stuhl", 2, "8–10", "Kontrolliert ohne Schwung.", 90],
      ["Rumänisches Kreuzheben", 2, "10", "Gesäß nach hinten, Rücken neutral.", 90],
      ["Einarmiges Rudern", 2, "10 je Seite", "Ellbogen zum unteren Rippenbogen.", 75],
      ["Schulterdrücken", 2, "8–10", "Nicht ins Hohlkreuz gehen.", 75],
      ["Dead Bug", 2, "6 je Seite", "Unteren Rücken stabil halten.", 45],
      ["Seitstütz auf den Knien", 2, "15 Sek. je Seite", "Hüfte aktiv anheben.", 45]
    ]
  },
  {
    name: "Ruderintervalle",
    dayLabel: "Samstag",
    description: "Ausdauer · 20–35 Min.",
    order: 4,
    exercises: [
      ["Locker einrudern", 1, "5 Min.", "Sehr locker.", 0],
      ["Intervallblock", 4, "30 Sek. zügig / 90 Sek. locker", "Technik bleibt sauber.", 0],
      ["Locker ausrudern", 1, "5 Min.", "Puls herunterfahren.", 0]
    ]
  }
] as const;
