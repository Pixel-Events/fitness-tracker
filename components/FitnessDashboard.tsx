"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Activity, CheckCircle2, Clock3, Dumbbell, Pause, Play, Plus, RotateCcw, Scale, TimerReset, Trash2 } from "lucide-react";
import { workouts } from "@/lib/workouts";

type CompletionMap = Record<string, Record<string, boolean>>;
type WeightEntry = { id: string; date: string; weight: number };

const STORAGE_COMPLETIONS = "fitstart-completions";
const STORAGE_WEIGHTS = "fitstart-weights";
const STORAGE_WEEK = "fitstart-week";

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export default function FitnessDashboard() {
  const [selectedWorkout, setSelectedWorkout] = useState(workouts[0].id);
  const [completions, setCompletions] = useState<CompletionMap>({});
  const [weights, setWeights] = useState<WeightEntry[]>([]);
  const [weightInput, setWeightInput] = useState("");
  const [week, setWeek] = useState(1);

  const [timerSeconds, setTimerSeconds] = useState(60);
  const [timerRunning, setTimerRunning] = useState(false);

  const [workSeconds, setWorkSeconds] = useState(30);
  const [restSeconds, setRestSeconds] = useState(90);
  const [rounds, setRounds] = useState(4);
  const [intervalRunning, setIntervalRunning] = useState(false);
  const [intervalPhase, setIntervalPhase] = useState<"work" | "rest">("work");
  const [intervalRemaining, setIntervalRemaining] = useState(30);
  const [currentRound, setCurrentRound] = useState(1);
  const audioRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    const savedCompletions = localStorage.getItem(STORAGE_COMPLETIONS);
    const savedWeights = localStorage.getItem(STORAGE_WEIGHTS);
    const savedWeek = localStorage.getItem(STORAGE_WEEK);
    if (savedCompletions) setCompletions(JSON.parse(savedCompletions));
    if (savedWeights) setWeights(JSON.parse(savedWeights));
    if (savedWeek) setWeek(Number(savedWeek));
  }, []);

  useEffect(() => localStorage.setItem(STORAGE_COMPLETIONS, JSON.stringify(completions)), [completions]);
  useEffect(() => localStorage.setItem(STORAGE_WEIGHTS, JSON.stringify(weights)), [weights]);
  useEffect(() => localStorage.setItem(STORAGE_WEEK, String(week)), [week]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSeconds((value) => {
        if (value <= 1) {
          setTimerRunning(false);
          beep();
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    if (!intervalRunning) return;
    const id = window.setInterval(() => {
      setIntervalRemaining((value) => {
        if (value > 1) return value - 1;

        beep();
        if (intervalPhase === "work") {
          setIntervalPhase("rest");
          return restSeconds;
        }

        if (currentRound >= rounds) {
          setIntervalRunning(false);
          setIntervalPhase("work");
          setCurrentRound(1);
          return workSeconds;
        }

        setCurrentRound((round) => round + 1);
        setIntervalPhase("work");
        return workSeconds;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [intervalRunning, intervalPhase, restSeconds, workSeconds, currentRound, rounds]);

  function beep() {
    try {
      audioRef.current ??= new AudioContext();
      const oscillator = audioRef.current.createOscillator();
      const gain = audioRef.current.createGain();
      oscillator.connect(gain);
      gain.connect(audioRef.current.destination);
      oscillator.frequency.value = 880;
      gain.gain.value = 0.08;
      oscillator.start();
      oscillator.stop(audioRef.current.currentTime + 0.18);
    } catch {
      // Audio is optional and may be blocked by browser settings.
    }
  }

  const workout = workouts.find((item) => item.id === selectedWorkout) ?? workouts[0];
  const currentCompletion = completions[workout.id] ?? {};
  const completedCount = workout.exercises.filter((exercise) => currentCompletion[exercise.id]).length;
  const totalExercises = workouts.reduce((sum, item) => sum + item.exercises.length, 0);
  const totalCompleted = workouts.reduce(
    (sum, item) => sum + item.exercises.filter((exercise) => completions[item.id]?.[exercise.id]).length,
    0
  );
  const weeklyProgress = totalExercises ? Math.round((totalCompleted / totalExercises) * 100) : 0;

  const latestWeight = weights[0]?.weight ?? 97,5;
  const lostWeight = Math.max(0, 95 - latestWeight);
  const remainingWeight = Math.max(0, latestWeight - 80);

  const weightTrend = useMemo(() => [...weights].reverse().slice(-8), [weights]);

  function toggleExercise(exerciseId: string) {
    setCompletions((current) => ({
      ...current,
      [workout.id]: {
        ...(current[workout.id] ?? {}),
        [exerciseId]: !(current[workout.id]?.[exerciseId] ?? false)
      }
    }));
  }

  function resetWeek() {
    setCompletions({});
    setWeek((value) => Math.min(8, value + 1));
  }

  function addWeight() {
    const value = Number(weightInput.replace(",", "."));
    if (!Number.isFinite(value) || value < 40 || value > 250) return;
    setWeights((current) => [
      { id: crypto.randomUUID(), date: new Date().toISOString().slice(0, 10), weight: value },
      ...current
    ]);
    setWeightInput("");
  }

  function startInterval() {
    setIntervalPhase("work");
    setCurrentRound(1);
    setIntervalRemaining(workSeconds);
    setIntervalRunning(true);
  }

  return (
    <main className="page-shell">
      <section className="hero card">
        <div>
          <span className="eyebrow"><Activity size={16} /> Persönlicher 8-Wochen-Plan</span>
          <h1>FitStart Dashboard</h1>
          <p>Trainieren, abhaken und Fortschritte sichtbar machen – ohne komplizierte Apps oder Kalorienzählen.</p>
        </div>
        <div className="week-control">
          <span>Aktuelle Woche</span>
          <strong>{week} / 8</strong>
          <input type="range" min="1" max="8" value={week} onChange={(event) => setWeek(Number(event.target.value))} />
        </div>
      </section>

      <section className="stats-grid">
        <article className="stat-card card"><Dumbbell /><span>Wochenfortschritt</span><strong>{weeklyProgress}%</strong></article>
        <article className="stat-card card"><Scale /><span>Aktuelles Gewicht</span><strong>{latestWeight.toFixed(1)} kg</strong></article>
        <article className="stat-card card"><CheckCircle2 /><span>Bereits verloren</span><strong>{lostWeight.toFixed(1)} kg</strong></article>
        <article className="stat-card card"><Activity /><span>Bis zum Ziel</span><strong>{remainingWeight.toFixed(1)} kg</strong></article>
      </section>

      <section className="main-grid">
        <div className="card workout-card">
          <div className="section-heading">
            <div><span className="eyebrow">Training</span><h2>{workout.title}</h2><p>{workout.day} · {workout.duration}</p></div>
            <div className="progress-ring">{completedCount}/{workout.exercises.length}</div>
          </div>

          <div className="workout-tabs">
            {workouts.map((item) => (
              <button key={item.id} className={selectedWorkout === item.id ? "active" : ""} onClick={() => setSelectedWorkout(item.id)}>
                {item.day}
              </button>
            ))}
          </div>

          <div className="exercise-list">
            {workout.exercises.map((exercise) => {
              const done = Boolean(currentCompletion[exercise.id]);
              return (
                <button key={exercise.id} className={`exercise-item ${done ? "done" : ""}`} onClick={() => toggleExercise(exercise.id)}>
                  <span className="check-box">{done ? <CheckCircle2 size={22} /> : null}</span>
                  <span className="exercise-copy"><strong>{exercise.name}</strong><small>{exercise.sets} Sätze · {exercise.reps}{exercise.notes ? ` · ${exercise.notes}` : ""}</small></span>
                </button>
              );
            })}
          </div>

          <button className="secondary-button" onClick={resetWeek}><RotateCcw size={17} /> Woche abschließen & nächste starten</button>
        </div>

        <div className="side-stack">
          <section className="card timer-card">
            <div className="section-heading compact"><div><span className="eyebrow">Pausentimer</span><h2><Clock3 size={21} /> Satzpause</h2></div></div>
            <div className="timer-display">{formatTime(timerSeconds)}</div>
            <div className="timer-presets">
              {[45, 60, 90, 120].map((seconds) => <button key={seconds} onClick={() => { setTimerRunning(false); setTimerSeconds(seconds); }}>{seconds}s</button>)}
            </div>
            <div className="button-row">
              <button className="primary-button" onClick={() => setTimerRunning((value) => !value)}>{timerRunning ? <Pause size={18} /> : <Play size={18} />}{timerRunning ? "Pause" : "Start"}</button>
              <button className="icon-button" onClick={() => { setTimerRunning(false); setTimerSeconds(60); }}><TimerReset size={19} /></button>
            </div>
          </section>

          <section className="card interval-card">
            <span className="eyebrow">Intervalltimer</span>
            <h2>{intervalPhase === "work" ? "Belastung" : "Erholung"}</h2>
            <div className="interval-display">{formatTime(intervalRemaining)}</div>
            <p>Runde {currentRound} von {rounds}</p>
            <div className="interval-settings">
              <label>Arbeit<input type="number" min="10" value={workSeconds} onChange={(event) => setWorkSeconds(Number(event.target.value))} /></label>
              <label>Pause<input type="number" min="10" value={restSeconds} onChange={(event) => setRestSeconds(Number(event.target.value))} /></label>
              <label>Runden<input type="number" min="1" max="20" value={rounds} onChange={(event) => setRounds(Number(event.target.value))} /></label>
            </div>
            <div className="button-row">
              <button className="primary-button" onClick={() => intervalRunning ? setIntervalRunning(false) : startInterval()}>{intervalRunning ? <Pause size={18} /> : <Play size={18} />}{intervalRunning ? "Pause" : "Start"}</button>
              <button className="icon-button" onClick={() => { setIntervalRunning(false); setIntervalPhase("work"); setCurrentRound(1); setIntervalRemaining(workSeconds); }}><RotateCcw size={19} /></button>
            </div>
          </section>
        </div>
      </section>

      <section className="card weight-card">
        <div className="section-heading">
          <div><span className="eyebrow">Fortschritt</span><h2>Gewichtsprotokoll</h2><p>Startgewicht 97,5 kg · Zielgewicht 80 kg</p></div>
        </div>
        <div className="weight-layout">
          <div>
            <div className="weight-input-row"><input inputMode="decimal" placeholder="z. B. 94,2" value={weightInput} onChange={(event) => setWeightInput(event.target.value)} /><button className="primary-button" onClick={addWeight}><Plus size={18} /> Eintragen</button></div>
            <div className="weight-list">
              {weights.length === 0 ? <p className="muted">Noch kein Gewicht eingetragen.</p> : weights.slice(0, 8).map((entry) => (
                <div key={entry.id} className="weight-row"><span>{new Date(entry.date).toLocaleDateString("de-DE")}</span><strong>{entry.weight.toFixed(1)} kg</strong><button onClick={() => setWeights((current) => current.filter((item) => item.id !== entry.id))}><Trash2 size={16} /></button></div>
              ))}
            </div>
          </div>
          <div className="chart-box">
            <div className="chart-bars">
              {weightTrend.map((entry) => {
                const height = Math.max(12, Math.min(100, ((entry.weight - 75) / 25) * 100));
                return <div key={entry.id} className="bar-wrap"><div className="bar" style={{ height: `${height}%` }} /><small>{entry.weight.toFixed(1)}</small></div>;
              })}
            </div>
            <span className="chart-caption">Letzte Einträge</span>
          </div>
        </div>
      </section>
    </main>
  );
}
