"use client";

import { useEffect, useRef, useState } from "react";
import {
  Activity,
  BarChart3,
  Check,
  ChevronDown,
  ChevronRight,
  Clock3,
  Dumbbell,
  Edit3,
  Home,
  Info,
  LogOut,
  Pause,
  Play,
  Plus,
  Save,
  Scale,
  Settings2,
  TimerReset,
  Trash2,
  X,
} from "lucide-react";
import { defaultPlans } from "@/lib/defaultPlans";


type Exercise = {
  id?: string;
  name: string;
  sets: number;
  reps: string;
  notes?: string;
  restSec: number;
};

type Plan = {
  id: string;
  name: string;
  dayLabel: string;
  description?: string;
  exercises: Exercise[];
};

type Weight = {
  id: string;
  date: string;
  weightKg: number;
};

type Log = {
  id: string;
  performedAt: string;
  plan: {
    name: string;
  };
  items: any[];
};

type Dash = {
  weights: Weight[];
  logs: Log[];
  measurements: any[];
  weekLogs: number;
};

const START = 95;
const GOAL = 80;

const fmt = (n: number) =>
  `${Math.floor(n / 60)
    .toString()
    .padStart(2, "0")}:${(n % 60).toString().padStart(2, "0")}`;

export default function AppShell() {
  const [auth, setAuth] = useState<boolean | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [view, setView] = useState<
    "home" | "train" | "plans" | "progress"
  >("home");

  const [plans, setPlans] = useState<Plan[]>([]);

  const [dash, setDash] = useState<Dash>({
    weights: [],
    logs: [],
    measurements: [],
    weekLogs: 0,
  });

  const [selected, setSelected] = useState("");
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [loads, setLoads] = useState<Record<number, string>>({});
  const [duration, setDuration] = useState("");

  const [edit, setEdit] = useState<Plan | null>(null);

  const [weight, setWeight] = useState("");
  const [waist, setWaist] = useState("");
  const [steps, setSteps] = useState("");

  const [timer, setTimer] = useState(60);
  const [timerRun, setTimerRun] = useState(false);

  const [work, setWork] = useState(30);
  const [rest, setRest] = useState(90);
  const [rounds, setRounds] = useState(4);
  const [remain, setRemain] = useState(30);
  const [phase, setPhase] = useState<"work" | "rest">("work");
  const [round, setRound] = useState(1);
  const [intervalRun, setIntervalRun] = useState(false);

  const [openExercise, setOpenExercise] = useState<string | null>(null);

  const audio = useRef<AudioContext | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setAuth(d.authenticated));
  }, []);

  useEffect(() => {
    if (auth) {
      loadAll();
    }
  }, [auth]);

  async function loadAll() {
    const [p, d] = await Promise.all([
      fetch("/api/plans").then((r) => r.json()),
      fetch("/api/dashboard").then((r) => r.json()),
    ]);

    setPlans(p);
    setDash(d);

    if (!selected && p[0]) {
      setSelected(p[0].id);
    }
  }

  async function login(e: React.FormEvent) {
    e.preventDefault();

    const r = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
      }),
    });

    if (r.ok) {
      setAuth(true);
      setLoginError("");
    } else {
      setLoginError("E-Mail oder Passwort ist nicht korrekt.");
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", {
      method: "POST",
    });

    location.reload();
  }

  function beep(
  type: "countdown" | "go" | "rest" | "finish" = "countdown"
) {
  try {
    audio.current ??= new AudioContext();

    const ctx = audio.current;

    if (ctx.state === "suspended") {
      ctx.resume();
    }

    function playTone(
      frequency: number,
      startTime: number,
      duration: number,
      oscillatorType: OscillatorType = "square",
      volume = 0.5
    ) {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();

      oscillator.connect(gain);
      gain.connect(ctx.destination);

      oscillator.type = oscillatorType;
      oscillator.frequency.setValueAtTime(
        frequency,
        startTime
      );

      gain.gain.setValueAtTime(
        0.0001,
        startTime
      );

      gain.gain.exponentialRampToValueAtTime(
        volume,
        startTime + 0.01
      );

      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        startTime + duration
      );

      oscillator.start(startTime);
      oscillator.stop(startTime + duration);
    }

    const now = ctx.currentTime;

    // 3 - 2
    if (type === "countdown") {
      playTone(
        850,
        now,
        0.13,
        "square",
        0.45
      );
    }

    // 1 / GO
    if (type === "go") {
      playTone(
        1150,
        now,
        0.18,
        "square",
        0.55
      );

      playTone(
        1450,
        now + 0.2,
        0.24,
        "square",
        0.55
      );
    }

    // Pause beginnt
    if (type === "rest") {
      playTone(
        520,
        now,
        0.22,
        "triangle",
        0.55
      );

      playTone(
        420,
        now + 0.25,
        0.3,
        "triangle",
        0.55
      );
    }

    // Komplett fertig
    if (type === "finish") {
      playTone(
        900,
        now,
        0.16,
        "square",
        0.6
      );

      playTone(
        1100,
        now + 0.2,
        0.16,
        "square",
        0.6
      );

      playTone(
        1350,
        now + 0.4,
        0.16,
        "square",
        0.6
      );

      playTone(
        1650,
        now + 0.62,
        0.4,
        "square",
        0.65
      );
    }
  } catch (error) {
    console.error(
      "Audio konnte nicht abgespielt werden:",
      error
    );
  }
}

useEffect(() => {
  if (!timerRun) return;

  const interval = setInterval(() => {
    setTimer((value) => {
      // Countdown: 3
      if (value === 4) {
        beep("countdown");
      }

      // Countdown: 2
      if (value === 3) {
        beep("countdown");
      }

      // Countdown: 1
      if (value === 2) {
        beep("go");
      }

      // Timer beendet
      if (value <= 1) {
        setTimerRun(false);

        beep("finish");

        return 0;
      }

      return value - 1;
    });
  }, 1000);

  return () =>
    clearInterval(interval);
}, [timerRun]);

useEffect(() => {
  if (!intervalRun) return;

  const interval = setInterval(() => {
    setRemain((value) => {
      // Countdown-Töne bei 3 - 2 - 1
      if (value === 4) {
        beep("countdown");
      }

      if (value === 3) {
        beep("countdown");
      }

      if (value === 2) {
        beep("countdown");
      }

      if (value > 1) {
        return value - 1;
      }

      // Belastung beendet -> Pause beginnt
      if (phase === "work") {
        beep("rest");

        setPhase("rest");

        return rest;
      }

      // Letzte Pause der letzten Runde beendet
      if (round >= rounds) {
        beep("finish");

        setIntervalRun(false);

        setPhase("work");
        setRound(1);
        setRemain(work);

        return work;
      }

      // Pause beendet -> nächste Belastung startet
      beep("go");

      setRound((current) => current + 1);
      setPhase("work");

      return work;
    });
  }, 1000);

  return () => clearInterval(interval);
}, [
  intervalRun,
  phase,
  rest,
  work,
  round,
  rounds,
]);

  const plan =
    plans.find((p) => p.id === selected) || plans[0];

  const latest =
    dash.weights[0]?.weightKg ?? START;

  const lost =
    Math.max(0, START - latest);

  const pct =
    Math.min(
      100,
      Math.max(
        0,
        Math.round((lost / (START - GOAL)) * 100)
      )
    );

  async function saveWorkout() {
    if (!plan) return;

    await fetch("/api/logs", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        planId: plan.id,
        durationMin: duration,
        items: plan.exercises.map((exercise, index) => ({
          exerciseName: exercise.name,
          completed: !!checked[index],
          setsDone: checked[index]
            ? exercise.sets
            : null,
          repsDone: checked[index]
            ? exercise.reps
            : null,
          loadKg: loads[index] || null,
        })),
      }),
    });

    setChecked({});
    setLoads({});
    setDuration("");
    setOpenExercise(null);

    await loadAll();

    setView("home");
  }

    function applyDefaultDescriptions() {
    if (!edit) return;

    const defaultPlan = defaultPlans.find(
        (plan) => plan.name === edit.name
    );

    if (!defaultPlan) {
        alert(
        "Für diesen Trainingsplan wurde kein passender Standardplan gefunden."
        );
        return;
    }

    const updatedExercises = edit.exercises.map((exercise) => {
        const defaultExercise = defaultPlan.exercises.find(
        (item) => item[0] === exercise.name
        );

        if (!defaultExercise) {
        return exercise;
        }

        return {
        ...exercise,
        notes: defaultExercise[3],
        };
    });

    setEdit({
        ...edit,
        exercises: updatedExercises,
    });
    }

async function updateAllDefaultDescriptions() {
  const confirmed = confirm(
    "Alle Übungsbeschreibungen mit den Standardtexten aus defaultPlans.ts aktualisieren?"
  );

  if (!confirmed) return;

  try {
    let updatedPlans = 0;
    let updatedExercises = 0;

    for (const currentPlan of plans) {
      const defaultPlan = defaultPlans.find(
        (p) => p.name === currentPlan.name
      );

      if (!defaultPlan) {
        continue;
      }

      const exercises = currentPlan.exercises.map((exercise) => {
        const defaultExercise = defaultPlan.exercises.find(
          (item) => item[0] === exercise.name
        );

        if (!defaultExercise) {
          return exercise;
        }

        updatedExercises++;

        return {
          ...exercise,
          notes: defaultExercise[3],
        };
      });

      const response = await fetch(
        `/api/plans/${currentPlan.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...currentPlan,
            exercises,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          `Plan "${currentPlan.name}" konnte nicht aktualisiert werden.`
        );
      }

      updatedPlans++;
    }

    await loadAll();

    alert(
      `${updatedPlans} Trainingspläne und ${updatedExercises} Übungen wurden aktualisiert.`
    );
  } catch (error) {
    console.error(error);

    alert(
      "Beim Aktualisieren der Übungsbeschreibungen ist ein Fehler aufgetreten."
    );
  }
}

  async function savePlan() {
    if (!edit) return;

    const method = edit.id ? "PUT" : "POST";
    const url = edit.id
      ? `/api/plans/${edit.id}`
      : "/api/plans";

    await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(edit),
    });

    setEdit(null);

    await loadAll();
  }

  async function deletePlan(id: string) {
    if (!confirm("Trainingsplan wirklich löschen?")) {
      return;
    }

    await fetch(`/api/plans/${id}`, {
      method: "DELETE",
    });

    await loadAll();
  }

  async function addWeight() {
    const n = Number(
      weight.replace(",", ".")
    );

    if (!n) return;

    await fetch("/api/weights", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        weightKg: n,
      }),
    });

    setWeight("");

    await loadAll();
  }

  async function addMeasurement() {
    await fetch("/api/measurements", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        waistCm: waist,
        steps,
      }),
    });

    setWaist("");
    setSteps("");

    await loadAll();
  }

  if (auth === null) {
    return (
      <div className="center-screen">
        <div className="loader" />
      </div>
    );
  }

  if (!auth) {
    return (
      <div className="login-page">
        <form
          className="login-card"
          onSubmit={login}
        >
          <div className="brand-mark">
            <Dumbbell />
          </div>

          <span className="kicker">
            Dein persönlicher Tracker
          </span>

          <h1>FitStart</h1>

          <p>
            Training, Gewicht und Fortschritt
            auf allen Geräten synchron.
          </p>

          <label>
            E-Mail

            <input
              type="email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              required
            />
          </label>

          <label>
            Passwort

            <input
              type="password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              required
            />
          </label>

          {loginError && (
            <div className="error">
              {loginError}
            </div>
          )}

          <button className="btn primary">
            Anmelden
            <ChevronRight size={18} />
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">
          <div className="brand-mark small">
            <Dumbbell />
          </div>

          <strong>FitStart</strong>
        </div>

        <nav>
          {[
            ["home", Home, "Übersicht"],
            ["train", Dumbbell, "Training"],
            ["plans", Settings2, "Pläne"],
            ["progress", BarChart3, "Fortschritt"],
          ].map(([value, Icon, label]: any) => (
            <button
              key={value}
              className={
                view === value ? "active" : ""
              }
              onClick={() =>
                setView(value)
              }
            >
              <Icon size={20} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <button
          className="logout"
          onClick={logout}
        >
          <LogOut size={19} />
          Abmelden
        </button>
      </aside>

      <main className="content">
        {view === "home" && (
          <>
            <header className="top">
              <div>
                <span className="kicker">
                  Guten Start in den Tag
                </span>

                <h1>Dein Fortschritt</h1>
              </div>

              <button className="avatar">
                MD
              </button>
            </header>

            <section className="hero-panel">
              <div>
                <span className="pill">
                  Ziel {GOAL} kg
                </span>

                <h2>
                  {latest.toFixed(1)} kg
                </h2>

                <p>
                  Du hast{" "}
                  <b>{lost.toFixed(1)} kg</b>{" "}
                  von {(START - GOAL).toFixed(1)} kg
                  geschafft.
                </p>

                <div className="progress">
                  <i
                    style={{
                      width: `${pct}%`,
                    }}
                  />
                </div>

                <small>
                  {pct}% auf dem Weg zum Ziel
                </small>
              </div>

              <div className="hero-number">
                <span>Diese Woche</span>

                <strong>
                  {dash.weekLogs}
                </strong>

                <small>
                  Trainings absolviert
                </small>
              </div>
            </section>

            <section className="stats">
              <article>
                <Scale />
                <span>Startgewicht</span>
                <strong>
                  {START.toFixed(1)} kg
                </strong>
              </article>

              <article>
                <Activity />
                <span>Aktuell</span>
                <strong>
                  {latest.toFixed(1)} kg
                </strong>
              </article>

              <article>
                <Check />
                <span>Verloren</span>
                <strong>
                  {lost.toFixed(1)} kg
                </strong>
              </article>
            </section>

            <section className="section">
              <div className="section-head">
                <div>
                  <span className="kicker">
                    Nächste Einheiten
                  </span>

                  <h2>Trainingsplan</h2>
                </div>

                <button
                  className="text-btn"
                  onClick={() =>
                    setView("plans")
                  }
                >
                  Bearbeiten
                  <Edit3 size={16} />
                </button>
              </div>

              <div className="plan-grid">
                {plans.map((p) => (
                  <button
                    className="plan-card"
                    key={p.id}
                    onClick={() => {
                      setSelected(p.id);
                      setView("train");
                    }}
                  >
                    <span>
                      {p.dayLabel}
                    </span>

                    <h3>{p.name}</h3>

                    <p>
                      {p.description}
                    </p>

                    <div>
                      <Dumbbell size={16} />

                      {p.exercises.length} Übungen

                      <ChevronRight size={18} />
                    </div>
                  </button>
                ))}
              </div>
            </section>

            <section className="section">
              <div className="section-head">
                <div>
                  <span className="kicker">
                    Zuletzt
                  </span>

                  <h2>
                    Trainingshistorie
                  </h2>
                </div>
              </div>

              <div className="history">
                {dash.logs
                  .slice(0, 6)
                  .map((log) => (
                    <div key={log.id}>
                      <span className="history-icon">
                        <Check />
                      </span>

                      <div>
                        <b>
                          {log.plan.name}
                        </b>

                        <small>
                          {new Date(
                            log.performedAt
                          ).toLocaleDateString(
                            "de-DE",
                            {
                              weekday: "short",
                              day: "2-digit",
                              month: "2-digit",
                            }
                          )}
                        </small>
                      </div>

                      <strong>
                        {
                          log.items.filter(
                            (i) =>
                              i.completed
                          ).length
                        }{" "}
                        Übungen
                      </strong>
                    </div>
                  ))}
              </div>
            </section>
          </>
        )}

        {view === "train" && plan && (
          <>
            <header className="top">
              <div>
                <span className="kicker">
                  Training
                </span>

                <h1>
                  {plan.name}
                </h1>

                <p>
                  {plan.dayLabel} ·{" "}
                  {plan.description}
                </p>
              </div>
            </header>

            <div className="tabs">
              {plans.map((p) => (
                <button
                  className={
                    p.id === plan.id
                      ? "active"
                      : ""
                  }
                  key={p.id}
                  onClick={() => {
                    setSelected(p.id);
                    setChecked({});
                    setLoads({});
                    setOpenExercise(null);
                  }}
                >
                  {p.dayLabel}
                </button>
              ))}
            </div>

            <section className="training-layout">
              <div className="exercise-panel">
                {plan.exercises.map(
                  (exercise, index) => {
                    const exerciseKey =
                      exercise.id ||
                      `${plan.id}-${index}`;

                    const isOpen =
                      openExercise ===
                      exerciseKey;

                    return (
                      <article
                        className={`exercise ${
                          checked[index]
                            ? "done"
                            : ""
                        }`}
                        key={exerciseKey}
                      >
                        <button
                          className="round-check"
                          onClick={() =>
                            setChecked(
                              (current) => ({
                                ...current,
                                [index]:
                                  !current[
                                    index
                                  ],
                              })
                            )
                          }
                        >
                          {checked[index] && (
                            <Check />
                          )}
                        </button>

                        <div className="exercise-main">
                          <span>
                            Übung {index + 1}
                          </span>

                          <h3>
                            {exercise.name}
                          </h3>

                          <p>
                            {exercise.sets} Sätze ·{" "}
                            {exercise.reps} · Pause{" "}
                            {exercise.restSec}s
                          </p>

                          {exercise.notes && (
                            <div className="exercise-help">
                              <button
                                type="button"
                                className="exercise-help-button"
                                onClick={() =>
                                  setOpenExercise(
                                    isOpen
                                      ? null
                                      : exerciseKey
                                  )
                                }
                              >
                                <Info size={18} />

                                <span>
                                  {isOpen
                                    ? "Ausführung ausblenden"
                                    : "Ausführung anzeigen"}
                                </span>

                                <ChevronDown
                                  size={18}
                                  className={
                                    isOpen
                                      ? "exercise-chevron open"
                                      : "exercise-chevron"
                                  }
                                />
                              </button>

                              {isOpen && (
                                <div className="exercise-description">
                                  {exercise.notes
                                    .split("\n")
                                    .map(
                                      (
                                        line,
                                        lineIndex
                                      ) => {
                                        const text =
                                          line.trim();

                                        if (!text) {
                                          return (
                                            <div
                                              key={
                                                lineIndex
                                              }
                                              className="exercise-description-space"
                                            />
                                          );
                                        }

                                        const headings =
                                          [
                                            "Startposition:",
                                            "Ausführung:",
                                            "Atmung:",
                                            "Darauf achten:",
                                            "Typische Fehler:",
                                            "Leichtere Variante:",
                                            "Intensität:",
                                            "Ziel:",
                                            "Bewegungsablauf:",
                                            "Beim Zurückrollen:",
                                            "Zügige Phase:",
                                            "Lockere Phase:",
                                            "Wichtig:",
                                          ];

                                        if (
                                          headings.includes(
                                            text
                                          )
                                        ) {
                                          return (
                                            <strong
                                              key={
                                                lineIndex
                                              }
                                              className="exercise-description-heading"
                                            >
                                              {
                                                text
                                              }
                                            </strong>
                                          );
                                        }

                                        return (
                                          <p
                                            key={
                                              lineIndex
                                            }
                                          >
                                            {
                                              text
                                            }
                                          </p>
                                        );
                                      }
                                    )}
                                </div>
                              )}
                            </div>
                          )}

                          <label className="load">
                            Gewicht optional

                            <input
                              inputMode="decimal"
                              placeholder="kg"
                              value={
                                loads[index] ||
                                ""
                              }
                              onChange={(e) =>
                                setLoads(
                                  (current) => ({
                                    ...current,
                                    [index]:
                                      e.target
                                        .value,
                                  })
                                )
                              }
                            />
                          </label>
                        </div>

                        <button
                          className="rest-btn"
                          onClick={() => {
                            setTimer(
                              exercise.restSec
                            );
                            setTimerRun(true);
                          }}
                        >
                          <Clock3 size={16} />
                          {exercise.restSec}s
                        </button>
                      </article>
                    );
                  }
                )}

                <div className="finish">
                  <label>
                    Dauer in Minuten

                    <input
                      inputMode="numeric"
                      value={duration}
                      onChange={(e) =>
                        setDuration(
                          e.target.value
                        )
                      }
                      placeholder="z. B. 42"
                    />
                  </label>

                  <button
                    className="btn primary"
                    onClick={saveWorkout}
                  >
                    <Save size={18} />
                    Training speichern
                  </button>
                </div>
              </div>

              <div className="tool-column">
                <TimerCard
                  timer={timer}
                  setTimer={setTimer}
                  run={timerRun}
                  setRun={setTimerRun}
                />

                <section
  className={`tool-card interval ${phase}`}
>
  <span className="kicker">
    Intervalltimer
  </span>

  <h3>
    {phase === "work"
      ? "Belastung"
      : "Erholung"}{" "}
    · Runde {round}/{rounds}
  </h3>

  <div
    className={`big-timer ${
      intervalRun && remain <= 3
        ? "timer-countdown"
        : ""
    }`}
  >
    {fmt(remain)}
  </div>

  {intervalRun &&
    remain <= 3 &&
    remain > 0 && (
      <div className="timer-countdown-text">
        {remain}
      </div>
    )}

  <div className="timer-inputs">
    <label>
      Arbeit

      <input
        type="number"
        min="1"
        value={work}
        disabled={intervalRun}
        onChange={(e) => {
          const value = Math.max(
            1,
            Number(e.target.value)
          );

          setWork(value);

          if (!intervalRun && phase === "work") {
            setRemain(value);
          }
        }}
      />
    </label>

    <label>
      Pause

      <input
        type="number"
        min="1"
        value={rest}
        disabled={intervalRun}
        onChange={(e) =>
          setRest(
            Math.max(
              1,
              Number(e.target.value)
            )
          )
        }
      />
    </label>

    <label>
      Runden

      <input
        type="number"
        min="1"
        value={rounds}
        disabled={intervalRun}
        onChange={(e) =>
          setRounds(
            Math.max(
              1,
              Number(e.target.value)
            )
          )
        }
      />
    </label>
  </div>

  <div className="timer-actions">
    <button
      type="button"
      className="btn primary wide"
      onClick={() => {
        if (intervalRun) {
          setIntervalRun(false);
          return;
        }

        try {
          audio.current ??=
            new AudioContext();

          if (
            audio.current.state ===
            "suspended"
          ) {
            audio.current.resume();
          }
        } catch {}

        setPhase("work");
        setRound(1);
        setRemain(work);

        beep("go");

        setIntervalRun(true);
      }}
    >
      {intervalRun ? (
        <>
          <Pause size={19} />
          Pause
        </>
      ) : (
        <>
          <Play size={19} />
          Start
        </>
      )}
    </button>

    <button
      type="button"
      className="square"
      onClick={() => {
        setIntervalRun(false);
        setPhase("work");
        setRound(1);
        setRemain(work);
      }}
      aria-label="Intervalltimer zurücksetzen"
      title="Intervalltimer zurücksetzen"
    >
      <TimerReset size={20} />
    </button>
  </div>

  <small
    style={{
      display: "block",
      marginTop: "12px",
      textAlign: "center",
      opacity: 0.65,
    }}
  >
    Akustischer Countdown bei 3 · 2 · 1
  </small>
</section>
           </div>
            </section>
          </>
        )}

        {view === "plans" && (
          <>
            <header className="top">
              <div>
                <span className="kicker">
                  Individuell anpassbar
                </span>

                <h1>
                  Trainingspläne
                </h1>

                <p>
                  Übungen, Sätze,
                  Wiederholungen und Pausen
                  jederzeit verändern.
                </p>
              </div>

              <button
                className="btn primary"
                onClick={() =>
                  setEdit({
                    id: "",
                    name: "Neues Training",
                    dayLabel: "Flexibel",
                    description: "",
                    exercises: [],
                  })
                }
              >
                <Plus />
                Neuer Plan
              </button>
            </header>

            <div className="editor-list">
              {plans.map((p) => (
                <article key={p.id}>
                  <div>
                    <span>
                      {p.dayLabel}
                    </span>

                    <h3>
                      {p.name}
                    </h3>

                    <p>
                      {p.description} ·{" "}
                      {p.exercises.length} Übungen
                    </p>
                  </div>

                  <div>
                    <button
                      onClick={() =>
                        setEdit(
                          JSON.parse(
                            JSON.stringify(p)
                          )
                        )
                      }
                    >
                      <Edit3 />
                    </button>

                    <button
                      onClick={() =>
                        deletePlan(p.id)
                      }
                    >
                      <Trash2 />
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {edit && (
              <div className="modal-back">
                <div className="modal">
                  <div className="modal-head">
                    <h2>
                      Trainingsplan bearbeiten
                    </h2>

                    <button
                      onClick={() =>
                        setEdit(null)
                      }
                    >
                      <X />
                    </button>
                  </div>

                  <div className="form-grid">
                    <label>
                      Name
                      <input
                        value={edit.name}
                        onChange={(e) =>
                          setEdit({
                            ...edit,
                            name: e.target.value,
                          })
                        }
                      />
                    </label>

                    <label>
                      Trainingstag
                      <input
                        value={
                          edit.dayLabel
                        }
                        onChange={(e) =>
                          setEdit({
                            ...edit,
                            dayLabel:
                              e.target.value,
                          })
                        }
                      />
                    </label>

                    <label className="full">
                      Beschreibung

                      <input
                        value={
                          edit.description ||
                          ""
                        }
                        onChange={(e) =>
                          setEdit({
                            ...edit,
                            description:
                              e.target.value,
                          })
                        }
                      />
                    </label>
                  </div>

                  <div className="exercise-editor">
                    {edit.exercises.map(
                      (exercise, index) => (
                        <div key={index}>
                          <input
                            className="name"
                            value={
                              exercise.name
                            }
                            onChange={(e) => {
                              const updated = [
                                ...edit.exercises,
                              ];

                              updated[index] = {
                                ...updated[
                                  index
                                ],
                                name: e.target
                                  .value,
                              };

                              setEdit({
                                ...edit,
                                exercises:
                                  updated,
                              });
                            }}
                          />

                          <input
                            type="number"
                            value={
                              exercise.sets
                            }
                            onChange={(e) => {
                              const updated = [
                                ...edit.exercises,
                              ];

                              updated[index] = {
                                ...updated[
                                  index
                                ],
                                sets: +e.target
                                  .value,
                              };

                              setEdit({
                                ...edit,
                                exercises:
                                  updated,
                              });
                            }}
                          />

                          <input
                            value={
                              exercise.reps
                            }
                            onChange={(e) => {
                              const updated = [
                                ...edit.exercises,
                              ];

                              updated[index] = {
                                ...updated[
                                  index
                                ],
                                reps: e.target
                                  .value,
                              };

                              setEdit({
                                ...edit,
                                exercises:
                                  updated,
                              });
                            }}
                          />

                          <input
                            type="number"
                            value={
                              exercise.restSec
                            }
                            onChange={(e) => {
                              const updated = [
                                ...edit.exercises,
                              ];

                              updated[index] = {
                                ...updated[
                                  index
                                ],
                                restSec:
                                  +e.target
                                    .value,
                              };

                              setEdit({
                                ...edit,
                                exercises:
                                  updated,
                              });
                            }}
                          />

                          <textarea
                            className="exercise-notes-input"
                            value={
                              exercise.notes ||
                              ""
                            }
                            placeholder="Ausführung, Atmung, typische Fehler ..."
                            onChange={(e) => {
                              const updated = [
                                ...edit.exercises,
                              ];

                              updated[index] = {
                                ...updated[
                                  index
                                ],
                                notes:
                                  e.target
                                    .value,
                              };

                              setEdit({
                                ...edit,
                                exercises:
                                  updated,
                              });
                            }}
                          />

                          <button
                            onClick={() =>
                              setEdit({
                                ...edit,
                                exercises:
                                  edit.exercises.filter(
                                    (_, j) =>
                                      j !==
                                      index
                                  ),
                              })
                            }
                          >
                            <Trash2 />
                          </button>
                        </div>
                      )
                    )}
                  </div>

                  <button
                    className="btn soft"
                    onClick={() =>
                      setEdit({
                        ...edit,
                        exercises: [
                          ...edit.exercises,
                          {
                            name: "Neue Übung",
                            sets: 2,
                            reps: "8–12",
                            notes: `Startposition:

Ausführung:

Atmung:

Darauf achten:

Typische Fehler:

Leichtere Variante:`,
                            restSec: 60,
                          },
                        ],
                      })
                    }
                  >
                    <Plus />
                    Übung hinzufügen
                  </button>

                  <button
                        type="button"
                        className="btn soft wide"
                        onClick={applyDefaultDescriptions}
                        >
                        <Info size={18} />
                        Standardbeschreibungen übernehmen
                        </button>

                  <button
                    className="btn primary wide save-plan"
                    onClick={savePlan}
                  >
                    <Save />
                    Plan speichern
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {view === "progress" && (
          <>
            <header className="top">
  <div>
    <span className="kicker">
      Individuell anpassbar
    </span>

    <h1>Trainingspläne</h1>

    <p>
      Übungen, Sätze, Wiederholungen, Pausen und
      Beschreibungen jederzeit verändern.
    </p>
  </div>

  <div className="plan-header-actions">
    <button
      type="button"
      className="btn soft"
      onClick={updateAllDefaultDescriptions}
    >
      <Info size={18} />
      Beschreibungen aktualisieren
    </button>

    <button
      className="btn primary"
      onClick={() =>
        setEdit({
          id: "",
          name: "Neues Training",
          dayLabel: "Flexibel",
          description: "",
          exercises: [],
        })
      }
    >
      <Plus />
      Neuer Plan
    </button>
  </div>
</header>

            <section className="progress-grid">
              <article className="form-card">
                <span className="kicker">
                  Gewicht
                </span>

                <h2>
                  Neuen Wert eintragen
                </h2>

                <div className="big-input">
                  <input
                    inputMode="decimal"
                    placeholder="94,2"
                    value={weight}
                    onChange={(e) =>
                      setWeight(
                        e.target.value
                      )
                    }
                  />

                  <span>kg</span>
                </div>

                <button
                  className="btn primary wide"
                  onClick={addWeight}
                >
                  <Plus />
                  Gewicht speichern
                </button>
              </article>

              <article className="form-card">
                <span className="kicker">
                  Körper & Alltag
                </span>

                <h2>
                  Weitere Werte
                </h2>

                <label>
                  Bauchumfang

                  <input
                    inputMode="decimal"
                    placeholder="cm"
                    value={waist}
                    onChange={(e) =>
                      setWaist(
                        e.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Schritte heute

                  <input
                    inputMode="numeric"
                    placeholder="z. B. 7200"
                    value={steps}
                    onChange={(e) =>
                      setSteps(
                        e.target.value
                      )
                    }
                  />
                </label>

                <button
                  className="btn soft wide"
                  onClick={
                    addMeasurement
                  }
                >
                  <Plus />
                  Werte speichern
                </button>
              </article>
            </section>

            <section className="section">
              <div className="section-head">
                <div>
                  <span className="kicker">
                    Verlauf
                  </span>

                  <h2>
                    Gewichtsentwicklung
                  </h2>
                </div>
              </div>

              <div className="chart">
                {[...dash.weights]
                  .reverse()
                  .slice(-14)
                  .map((w) => {
                    const h =
                      Math.max(
                        8,
                        Math.min(
                          100,
                          ((w.weightKg -
                            78) /
                            18) *
                            100
                        )
                      );

                    return (
                      <div
                        className="bar-wrap"
                        key={w.id}
                      >
                        <div
                          className="bar"
                          style={{
                            height: `${h}%`,
                          }}
                        />

                        <b>
                          {w.weightKg.toFixed(
                            1
                          )}
                        </b>

                        <small>
                          {new Date(
                            w.date
                          ).toLocaleDateString(
                            "de-DE",
                            {
                              day: "2-digit",
                              month:
                                "2-digit",
                            }
                          )}
                        </small>
                      </div>
                    );
                  })}
              </div>
            </section>

            <section className="section">
              <div className="history">
                {dash.weights
                  .slice(0, 10)
                  .map((w) => (
                    <div key={w.id}>
                      <span className="history-icon">
                        <Scale />
                      </span>

                      <div>
                        <b>
                          {w.weightKg.toFixed(
                            1
                          )}{" "}
                          kg
                        </b>

                        <small>
                          {new Date(
                            w.date
                          ).toLocaleDateString(
                            "de-DE"
                          )}
                        </small>
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          </>
        )}
      </main>

      <nav className="mobile-nav">
        {[
          ["home", Home, "Home"],
          ["train", Dumbbell, "Training"],
          ["plans", Settings2, "Pläne"],
          [
            "progress",
            BarChart3,
            "Fortschritt",
          ],
        ].map(
          ([value, Icon, label]: any) => (
            <button
              className={
                view === value
                  ? "active"
                  : ""
              }
              key={value}
              onClick={() =>
                setView(value)
              }
            >
              <Icon />
              <span>{label}</span>
            </button>
          )
        )}
      </nav>
    </div>
  );
}

function TimerCard({
  timer,
  setTimer,
  run,
  setRun,
}: {
  timer: number;
  setTimer: (n: number) => void;
  run: boolean;
  setRun: (b: boolean) => void;
}) {
  function unlockAudio() {
    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as any)
          .webkitAudioContext;

      const ctx =
        new AudioContextClass();

      if (
        ctx.state === "suspended"
      ) {
        ctx.resume();
      }

      const oscillator =
        ctx.createOscillator();

      const gain =
        ctx.createGain();

      oscillator.connect(gain);
      gain.connect(ctx.destination);

      // praktisch lautloser Ton,
      // damit mobile Browser Audio freigeben
      gain.gain.setValueAtTime(
        0.0001,
        ctx.currentTime
      );

      oscillator.start();

      oscillator.stop(
        ctx.currentTime + 0.02
      );
    } catch (error) {
      console.error(
        "Audio konnte nicht aktiviert werden:",
        error
      );
    }
  }

  function handleStartPause() {
    if (!run) {
      // Besonders für Safari / iPhone wichtig
      unlockAudio();
    }

    setRun(!run);
  }

  function selectTime(
    seconds: number
  ) {
    setRun(false);
    setTimer(seconds);
  }

  return (
    <section className="tool-card">
      <span className="kicker">
        Pausentimer
      </span>

      <h3>
        Satzpause
      </h3>

      <div
        className={`big-timer ${
          timer <= 3 && run
            ? "timer-countdown"
            : ""
        }`}
      >
        {fmt(timer)}
      </div>

      {run && timer <= 3 && timer > 0 && (
        <div className="timer-countdown-text">
          {timer}
        </div>
      )}

      {timer === 0 && (
        <div className="timer-finished">
          Weiter geht&apos;s!
        </div>
      )}

      <div className="preset-row">
        {[30, 45, 60, 90, 120].map(
          (seconds) => (
            <button
              key={seconds}
              type="button"
              className={
                timer === seconds &&
                !run
                  ? "active"
                  : ""
              }
              onClick={() =>
                selectTime(seconds)
              }
            >
              {seconds < 60
                ? `${seconds}s`
                : seconds === 60
                ? "1 Min"
                : seconds === 90
                ? "1:30"
                : "2 Min"}
            </button>
          )
        )}
      </div>

      <div className="timer-actions">
        <button
          type="button"
          className="btn primary"
          onClick={handleStartPause}
          disabled={
            timer === 0 && run
          }
        >
          {run ? (
            <>
              <Pause size={19} />
              Pause
            </>
          ) : (
            <>
              <Play size={19} />

              {timer === 0
                ? "Fertig"
                : "Start"}
            </>
          )}
        </button>

        <button
          type="button"
          className="square"
          onClick={() => {
            setRun(false);
            setTimer(60);
          }}
          aria-label="Timer zurücksetzen"
          title="Timer zurücksetzen"
        >
          <TimerReset size={20} />
        </button>
      </div>

      <small
        style={{
          display: "block",
          marginTop: "12px",
          textAlign: "center",
          opacity: 0.65,
        }}
      >
        Akustischer Countdown bei
        3 · 2 · 1
      </small>
    </section>
  );
}