# FitStart Sync

Persönlicher Next.js Fitness-Tracker mit zentraler PostgreSQL-Datenbank. Dadurch sind Training, Gewichtsverlauf und Messwerte auf PC, Smartphone und Tablet synchron.

## Funktionen

- geschützter Single-User-Login
- editierbare Trainingspläne
- Übungen hinzufügen/löschen und Sätze, Wiederholungen, Pausen ändern
- Training abhaken und dauerhaft protokollieren
- optional Trainingsgewicht je Übung speichern
- Pausen- und Intervalltimer
- Gewichtsprotokoll mit Verlauf
- Bauchumfang und Schritte speichern
- Trainingshistorie und Wochenübersicht
- responsive Mobile-Navigation
- Web-App-Manifest (installierbar über Browser-Menü, sofern Browser dies unterstützt)

## Lokal starten

1. `.env.example` nach `.env` kopieren und Werte eintragen.
2. PostgreSQL-Datenbank bereitstellen.
3. Abhängigkeiten installieren:

```bash
npm install
```

4. Prisma-Schema in die Datenbank übertragen:

```bash
npm run prisma:push
```

5. Entwicklungsserver starten:

```bash
npm run dev
```

## Vercel Deployment

- Projekt nach GitHub pushen und in Vercel importieren.
- `DATABASE_URL`, `APP_EMAIL`, `APP_PASSWORD` (oder `APP_PASSWORD_HASH`) und `AUTH_SECRET` in den Vercel Environment Variables anlegen.
- Einmal `npx prisma db push` gegen die Produktionsdatenbank ausführen. Alternativ lokal mit der Produktions-`DATABASE_URL`.
- Deployen. Beim ersten Abruf der Trainingspläne werden die vier Standardpläne automatisch angelegt.

## Datenbank

Geeignet sind beispielsweise Neon oder Supabase PostgreSQL. Es wird kein separates User-Modell benötigt, weil die App als persönlicher Single-User-Tracker gedacht ist.
