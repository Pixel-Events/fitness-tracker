export type Exercise = {
  id: string;
  name: string;
  sets: number;
  reps: string;
  notes?: string;
};

export type Workout = {
  id: string;
  title: string;
  day: string;
  duration: string;
  exercises: Exercise[];
};

export const workouts: Workout[] = [
  {
    id: "training-a",
    title: "Ganzkörpertraining A",
    day: "Montag",
    duration: "40–50 Min.",
    exercises: [
      { id: "chair-squat", name: "Kniebeuge zum Stuhl", sets: 2, reps: "8–10", notes: "Nur schmerzfrei tief gehen." },
      { id: "incline-pushup", name: "Erhöhte Liegestütze", sets: 2, reps: "8–12" },
      { id: "band-row", name: "Rudern mit Band / Tasche", sets: 2, reps: "10–12" },
      { id: "glute-bridge", name: "Gesäßbrücke", sets: 2, reps: "12–15" },
      { id: "bird-dog", name: "Bird Dog", sets: 2, reps: "6 je Seite" },
      { id: "plank", name: "Erhöhter Unterarmstütz", sets: 2, reps: "20 Sek." }
    ]
  },
  {
    id: "rowing-easy",
    title: "Ruhiges Rudern",
    day: "Dienstag",
    duration: "20–45 Min.",
    exercises: [
      { id: "warmup-row", name: "Locker einrudern", sets: 1, reps: "5 Min." },
      { id: "steady-row", name: "Moderates Rudern", sets: 1, reps: "10–35 Min." },
      { id: "cooldown-row", name: "Locker ausrudern", sets: 1, reps: "5 Min." }
    ]
  },
  {
    id: "training-b",
    title: "Ganzkörpertraining B",
    day: "Donnerstag",
    duration: "40–50 Min.",
    exercises: [
      { id: "sit-stand", name: "Aufstehen vom Stuhl", sets: 2, reps: "8–10" },
      { id: "rdl", name: "Rumänisches Kreuzheben", sets: 2, reps: "10" },
      { id: "one-arm-row", name: "Einarmiges Rudern", sets: 2, reps: "10 je Seite" },
      { id: "shoulder-press", name: "Schulterdrücken", sets: 2, reps: "8–10" },
      { id: "dead-bug", name: "Dead Bug", sets: 2, reps: "6 je Seite" },
      { id: "side-plank", name: "Seitstütz auf den Knien", sets: 2, reps: "15 Sek. je Seite" }
    ]
  },
  {
    id: "rowing-interval",
    title: "Ruderintervalle",
    day: "Samstag",
    duration: "20–35 Min.",
    exercises: [
      { id: "interval-warmup", name: "Locker einrudern", sets: 1, reps: "5 Min." },
      { id: "interval-main", name: "Intervallblock", sets: 4, reps: "30 Sek. zügig / 90 Sek. locker" },
      { id: "interval-cooldown", name: "Locker ausrudern", sets: 1, reps: "5 Min." }
    ]
  }
];
