"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle } from "lucide-react";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";

type ConfirmOptions = {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "default";
};

interface ConfirmApi {
  confirm: (opts: ConfirmOptions) => Promise<boolean>;
}

const ConfirmContext = createContext<ConfirmApi | null>(null);

interface Pending extends ConfirmOptions {
  resolve: (v: boolean) => void;
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<Pending | null>(null);

  const confirm = useCallback(
    (opts: ConfirmOptions) =>
      new Promise<boolean>((resolve) => {
        setPending({ ...opts, resolve });
      }),
    []
  );

  function respond(v: boolean) {
    pending?.resolve(v);
    setPending(null);
  }

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      <AnimatePresence>
        {pending && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] grid place-items-center p-4"
          >
            <div onClick={() => respond(false)} className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: "spring", stiffness: 280, damping: 24 }}
              className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-bg-elevated p-5 shadow-card"
            >
              <div className="flex items-start gap-3">
                <div
                  className={
                    "grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1 " +
                    (pending.tone === "danger"
                      ? "bg-danger/15 text-red-300 ring-danger/30"
                      : "bg-brand/15 text-blue-300 ring-brand/30")
                  }
                >
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold">{pending.title}</h3>
                  {pending.description && (
                    <p className="mt-1 text-sm text-ink-muted">{pending.description}</p>
                  )}
                </div>
              </div>
              <div className="mt-5 flex items-center justify-end gap-2">
                <Button variant="ghost" onClick={() => respond(false)}>
                  {pending.cancelLabel ?? "Cancelar"}
                </Button>
                <Button
                  variant={pending.tone === "danger" ? "danger" : "primary"}
                  onClick={() => respond(true)}
                >
                  {pending.confirmLabel ?? "Confirmar"}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error("useConfirm debe usarse dentro de <ConfirmProvider>");
  return ctx.confirm;
}
