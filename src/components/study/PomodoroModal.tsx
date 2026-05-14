"use client";

import { useEffect, useRef, useState } from "react";
import { Modal, Field, inputClass } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Pause, Play, RotateCcw } from "lucide-react";

const DURATIONS = [15, 25, 45, 60];

function fmt(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
}

export function PomodoroModal({
  open,
  onClose,
  onFinish,
}: {
  open: boolean;
  onClose: () => void;
  onFinish: (subject: string, minutes: number) => Promise<void> | void;
}) {
  const [subject, setSubject] = useState("");
  const [duration, setDuration] = useState(25);
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (open) {
      setSubject("");
      setDuration(25);
      setRemaining(25 * 60);
      setRunning(false);
      setCompleted(false);
    }
  }, [open]);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          setRunning(false);
          setCompleted(true);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  function pickDuration(min: number) {
    if (running) return;
    setDuration(min);
    setRemaining(min * 60);
    setCompleted(false);
  }

  function reset() {
    setRunning(false);
    setRemaining(duration * 60);
    setCompleted(false);
  }

  async function save() {
    if (!subject.trim()) return;
    const minutesStudied = Math.max(1, duration - Math.round(remaining / 60));
    await onFinish(subject.trim(), minutesStudied);
    onClose();
  }

  const pct = ((duration * 60 - remaining) / (duration * 60)) * 100;

  return (
    <Modal open={open} onClose={onClose} title="Sesión Pomodoro" subtitle="Bloque de estudio enfocado">
      <Field label="Materia">
        <input
          autoFocus
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Ej. Cálculo II"
          className={inputClass}
        />
      </Field>

      <div className="my-4">
        <div className="grid grid-cols-4 gap-1.5">
          {DURATIONS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => pickDuration(m)}
              disabled={running}
              className={
                "rounded-lg border px-2 py-1.5 text-[11px] transition disabled:opacity-50 " +
                (duration === m
                  ? "border-violet/40 bg-violet/15 text-ink"
                  : "border-white/5 bg-white/[0.02] text-ink-muted hover:text-ink")
              }
            >
              {m} min
            </button>
          ))}
        </div>
      </div>

      <div className="relative mx-auto my-4 grid h-44 w-44 place-items-center">
        <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="46" stroke="rgba(255,255,255,0.06)" strokeWidth="6" fill="none" />
          <circle
            cx="50" cy="50" r="46"
            stroke="#A855F7" strokeWidth="6" fill="none" strokeLinecap="round"
            strokeDasharray={`${(pct / 100) * 289.03} 289.03`}
            style={{ transition: "stroke-dasharray 0.6s linear", filter: "drop-shadow(0 0 6px #A855F788)" }}
          />
        </svg>
        <div className="text-center">
          <div className="text-4xl font-bold tabular-nums">{fmt(remaining)}</div>
          <div className="mt-1 text-[10px] uppercase tracking-wider text-ink-dim">
            {completed ? "¡completado!" : running ? "enfocado" : "preparado"}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-2">
        {!running && !completed && (
          <Button onClick={() => setRunning(true)} disabled={!subject.trim()}>
            <Play className="h-4 w-4" /> Iniciar
          </Button>
        )}
        {running && (
          <Button variant="ghost" onClick={() => setRunning(false)}>
            <Pause className="h-4 w-4" /> Pausar
          </Button>
        )}
        {(remaining < duration * 60) && (
          <Button variant="ghost" onClick={reset}>
            <RotateCcw className="h-4 w-4" /> Reiniciar
          </Button>
        )}
      </div>

      <div className="mt-4 flex items-center justify-end gap-2 border-t border-white/5 pt-3">
        <Button type="button" variant="ghost" onClick={onClose}>Cerrar</Button>
        <Button onClick={save} disabled={!subject.trim() || remaining === duration * 60}>
          Guardar sesión
        </Button>
      </div>
    </Modal>
  );
}
