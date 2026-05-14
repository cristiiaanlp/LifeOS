import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center p-6">
      <div className="card max-w-md p-8 text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-brand/15 ring-1 ring-brand/30">
          <Compass className="h-6 w-6 text-blue-300" />
        </div>
        <h1 className="mt-4 text-2xl font-bold">404</h1>
        <p className="mt-2 text-sm text-ink-muted">
          La ruta que buscas no existe o se movió. Pero tu progreso sigue intacto.
        </p>
        <Link href="/dashboard" className="btn-primary mt-6 inline-flex">
          Volver al dashboard
        </Link>
      </div>
    </div>
  );
}
