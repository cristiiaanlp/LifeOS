"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error("[LifeOS] error boundary:", error);
  }, [error]);

  return (
    <div className="grid min-h-screen place-items-center p-6">
      <div className="card max-w-md p-8 text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-danger/15 ring-1 ring-danger/30">
          <AlertTriangle className="h-6 w-6 text-red-300" />
        </div>
        <h1 className="mt-4 text-xl font-bold">Algo se rompió</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Ha ocurrido un error inesperado. Puedes reintentar o volver al inicio.
        </p>
        {error.digest && (
          <p className="mt-2 font-mono text-[10px] text-ink-dim">ref: {error.digest}</p>
        )}
        <div className="mt-6 flex items-center justify-center gap-2">
          <Button onClick={() => reset()}>
            <RefreshCw className="h-4 w-4" /> Reintentar
          </Button>
          <Link href="/dashboard" className="btn-ghost">
            <Home className="h-4 w-4" /> Ir al dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
