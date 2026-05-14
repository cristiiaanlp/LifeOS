# LifeOS · Supabase migrations

## ⚠️ Reglas críticas

1. **Nunca ejecutes `schema.sql` en una BD con datos reales.** Ese archivo es para una instalación limpia.
2. **Para cambios incrementales** usa `migrations/000X_*.sql` en orden.
3. **Antes de aplicar una migración nueva** en producción: haz backup.
   En Supabase: Settings → Database → Backups. Descarga el último.
4. **Cada migración es idempotente** (puedes ejecutarla varias veces sin romper nada gracias a `if not exists` / `if exists` / `on conflict do nothing`).
5. **Nunca borres una migración** una vez aplicada. Crea una nueva que la corrija.

## Orden de aplicación (BD nueva)

```
0001_init.sql                  ← estructura base
0002_difficulty_effort.sql     ← anti-trampa XP
0003_coach.sql                 ← chat Coach IA + rate limiting
0004_gamification.sql          ← shields, XP boost, quests
0005_pro.sql                   ← suscripción Pro
```

Después ejecuta una sola vez:
```
schema.sql  (solo si la BD está vacía — alternativa al 0001)
```

O si solo quieres lo mínimo en una BD nueva: ejecuta `schema.sql` y luego solo `0005_pro.sql`.

## Backup antes de cambios

```bash
# Desde tu máquina, contra la URL del proyecto Supabase:
pg_dump "postgresql://postgres:[PASSWORD]@db.[REF].supabase.co:5432/postgres" > backup-$(date +%Y%m%d-%H%M).sql
```

## Restaurar desde backup

```bash
psql "postgresql://postgres:[PASSWORD]@db.[REF].supabase.co:5432/postgres" < backup-XXX.sql
```

## Si pierdes datos sin querer

Supabase guarda **backups automáticos diarios** (en plan Free: últimos 7 días). Ve a Database → Backups → Restore. Tu cuenta se restaura al estado anterior.
