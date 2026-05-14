"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function AppRouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error("[LifeOS · app] error:", error);
  }, [error]);

  return (
    <div className="my-8">
      <div className="card mx-auto max-w-md p-6 text-center">
        <div className="mx-auto grid h-10 w-10 place-items-center rounded-xl bg-danger/15 ring-1 ring-danger/30">
          <AlertTriangle className="h-5 w-5 text-red-300" />
        </div>
        <h2 className="mt-3 text-base font-bold">No pudimos cargar esta sección</h2>
        <p className="mt-1 text-xs text-ink-muted">
          Reintenta o navega a otra parte de la app.
        </p>
        {error.digest && (
          <p className="mt-2 font-mono text-[10px] text-ink-dim">ref: {error.digest}</p>
        )}
        <Button onClick={() => reset()} className="mt-4">
          <RefreshCw className="h-4 w-4" /> Reintentar
        </Button>
      </div>
    </div>
  );
}
