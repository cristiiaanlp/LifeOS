"use client";

import { useEffect, useState } from "react";
import { Modal, Field, inputClass } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { CreditCard, Crown, Download, LogOut, Save, Volume2, VolumeX } from "lucide-react";
import type { UserProfile } from "@/types";
import { getSoundEnabled, setSoundEnabled } from "@/lib/sounds";
import { useEntitlements } from "@/hooks/useEntitlements";
import { useProUpsell } from "@/contexts/ProUpsellProvider";
import { useToast } from "@/contexts/ToastProvider";
import { exportAllData } from "@/services/export";

export function SettingsModal({
  open,
  onClose,
  profile,
  onSave,
  onSignOut,
}: {
  open: boolean;
  onClose: () => void;
  profile: UserProfile;
  onSave: (input: { name: string; handle: string }) => Promise<void> | void;
  onSignOut: () => Promise<void> | void;
}) {
  const [name, setName] = useState(profile.name);
  const [handle, setHandle] = useState(profile.handle);
  const [sound, setSound] = useState(true);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const { isPro, limits } = useEntitlements();
  const upsell = useProUpsell();
  const toast = useToast();

  useEffect(() => {
    if (open) {
      setName(profile.name);
      setHandle(profile.handle);
      setSound(getSoundEnabled());
    }
  }, [open, profile]);

  function toggleSound() {
    const v = !sound;
    setSound(v);
    setSoundEnabled(v);
  }

  async function onExport() {
    if (!limits.exportData) {
      upsell.open("export");
      return;
    }
    setExporting(true);
    try {
      const { rows, tables } = await exportAllData(profile.id);
      toast.success(`Export listo · ${rows} filas en ${tables} tablas`, "Descarga iniciada");
    } catch {
      toast.error("No se pudo exportar");
    } finally {
      setExporting(false);
    }
  }

  async function openCustomerPortal() {
    try {
      const r = await fetch("/api/stripe/portal", { method: "POST" });
      const data = await r.json();
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      if (data.demo) {
        toast.info("Sin Stripe configurado", "Pon is_pro=false en Supabase para 'cancelar' en demo");
        return;
      }
      toast.error(data.error ?? "No se pudo abrir el portal");
    } catch {
      toast.error("Error de red");
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      const cleanHandle = handle.startsWith("@") ? handle : `@${handle}`;
      await onSave({ name: name.trim(), handle: cleanHandle.trim() });
      onClose();
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Ajustes" subtitle="Tu personaje y tu cuenta">
      <form onSubmit={submit} className="space-y-3">
        <Field label="Nombre">
          <input
            autoFocus required
            value={name} onChange={(e) => setName(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Handle" hint="Cómo apareces ante otros (próximamente)">
          <input
            value={handle} onChange={(e) => setHandle(e.target.value)}
            className={inputClass}
          />
        </Field>

        <button
          type="button"
          onClick={toggleSound}
          className="flex w-full items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2.5 text-sm transition hover:border-white/10"
        >
          <span className="flex items-center gap-2 text-ink-muted">
            {sound ? <Volume2 className="h-4 w-4 text-xp" /> : <VolumeX className="h-4 w-4 text-ink-dim" />}
            Efectos de sonido
          </span>
          <span
            className={
              "relative h-5 w-9 rounded-full transition " +
              (sound ? "bg-xp/60" : "bg-white/10")
            }
          >
            <span
              className={
                "absolute top-0.5 h-4 w-4 rounded-full bg-white transition " +
                (sound ? "left-[18px]" : "left-0.5")
              }
            />
          </span>
        </button>

        <div className="mt-3 flex items-center justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={loading}>
            <Save className="h-4 w-4" /> Guardar
          </Button>
        </div>
      </form>

      <div className="my-4 h-px bg-white/5" />

      <div>
        <h3 className="mb-2 flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-ink-dim">
          Suscripción
          {isPro && (
            <span className="inline-flex items-center gap-0.5 rounded-full border border-xp/40 bg-xp/10 px-1.5 py-0.5 text-[9px] text-xp">
              <Crown className="h-2.5 w-2.5" /> ACTIVA
            </span>
          )}
        </h3>
        {isPro ? (
          <Button variant="outline" className="w-full" onClick={openCustomerPortal}>
            <CreditCard className="h-4 w-4" /> Gestionar / cancelar suscripción
          </Button>
        ) : (
          <Button variant="outline" className="w-full" onClick={() => (window.location.href = "/pricing")}>
            <Crown className="h-4 w-4 text-xp" /> Ver planes Pro
          </Button>
        )}
      </div>

      <div className="my-4 h-px bg-white/5" />

      <div>
        <h3 className="mb-2 flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-ink-dim">
          Datos
          {!isPro && (
            <span className="inline-flex items-center gap-0.5 rounded-full border border-xp/40 bg-xp/10 px-1.5 py-0.5 text-[9px] text-xp">
              <Crown className="h-2.5 w-2.5" /> PRO
            </span>
          )}
        </h3>
        <Button
          variant="outline"
          className="w-full"
          onClick={onExport}
          loading={exporting}
          disabled={exporting}
        >
          <Download className="h-4 w-4" /> Exportar todos mis datos (CSV)
        </Button>
      </div>

      <div className="my-4 h-px bg-white/5" />

      <div>
        <h3 className="mb-2 text-[11px] uppercase tracking-wider text-ink-dim">Sesión</h3>
        <Button variant="danger" className="w-full" onClick={() => onSignOut()}>
          <LogOut className="h-4 w-4" /> Cerrar sesión
        </Button>
      </div>
    </Modal>
  );
}
