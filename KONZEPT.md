# Enno Lernapp — Architektur- und Umsetzungskonzept

> Mobile-first Webapplikation als Motivations- und Lernhilfe für die Abiturvorbereitung.

---

## A. Produkt- und UX-Zielbild

### Ziel der App
Ein persönlicher, digitaler Lernbegleiter, der einem Abiturienten hilft, den Überblick über seine Vorbereitung zu behalten, Fortschritt sichtbar zu machen und die Motivation bis zum Prüfungstag hochzuhalten.

### Nutzerbedürfnisse
| Bedürfnis | Lösung |
|---|---|
| "Wie viele Tage habe ich noch?" | Countdown pro Fach auf dem Dashboard |
| "Habe ich heute genug gelernt?" | Tagesübersicht mit erfasster Lernzeit |
| "Bin ich auf einem guten Weg?" | Fortschrittsvisualisierung pro Thema |
| "Was muss ich noch machen?" | Themenübersicht mit Status |
| "Ich will mich kurz eintragen" | Quick-Log in 2 Taps |

### Wie sich die App anfühlen soll
- **Leicht**, nicht überladen — wie eine gute Notiz-App, nicht wie ein LMS
- **Ermutigend** — jeder Eintrag erzeugt sichtbaren Fortschritt
- **Schnell** — kein Login-Flow, kein Laden, sofort nutzbar
- **Persönlich** — spricht den Nutzer mit Namen an, zeigt *seinen* Fortschritt

### UX-Prinzipien
1. **One-Thumb-Rule**: Alles mit einer Hand auf dem iPhone bedienbar
2. **Progressive Disclosure**: Nur zeigen, was gerade relevant ist
3. **Minimal Input**: Stepper, Slider, vordefinierte Werte statt Freitexteingabe
4. **Instant Feedback**: Jede Eingabe sofort sichtbar im Fortschritt
5. **Calm Design**: Ruhige Farben, klare Typografie, kein Gamification-Overload

### Motivation ohne Überladung
- Fortschritt durch Farbe und Füllgrad sichtbar machen (Progress Rings)
- Tägliche Lernstreak dezent anzeigen (nicht aufdringlich)
- Countdown als sanfter Antrieb, nicht als Angstmacher
- Positive Microcopy ("Gut gemacht — 45 Minuten Mathe heute!")
- Kein Belohnungssystem, keine Punkte, keine Badges — das wäre patronisierend für einen 18-Jährigen

---

## B. Fachliches Domänenmodell

### Entitäten und Beziehungen

```
Student (1)
  └── Subject (3)
        ├── Exam (1)
        └── Topic (n)
              └── StudyLog (n)
```

### Entitäten im Detail

#### Student (Stammdaten)
| Feld | Typ | Beschreibung |
|---|---|---|
| id | UUID | Primärschlüssel |
| name | string | Vorname des Schülers |
| createdAt | datetime | Erstellungszeitpunkt |

#### Subject (Hauptfach)
| Feld | Typ | Beschreibung |
|---|---|---|
| id | UUID | Primärschlüssel |
| studentId | UUID | FK → Student |
| name | string | z.B. "Mathe", "Wirtschaft" |
| color | string | Farbcode für UI-Zuordnung |
| examDate | date | Datum der Abiturklausur |
| sortOrder | int | Reihenfolge in der Anzeige |
| createdAt | datetime | Erstellungszeitpunkt |

#### Topic (Unterthema)
| Feld | Typ | Beschreibung |
|---|---|---|
| id | UUID | Primärschlüssel |
| subjectId | UUID | FK → Subject |
| name | string | z.B. "Analysis", "Stochastik" |
| description | text | Ausführliche Beschreibung |
| sortOrder | int | Reihenfolge in der Anzeige |
| createdAt | datetime | Erstellungszeitpunkt |

#### StudyLog (Lernerfassung)
| Feld | Typ | Beschreibung |
|---|---|---|
| id | UUID | Primärschlüssel |
| topicId | UUID | FK → Topic |
| date | date | Datum der Lerneinheit |
| minutesStudied | int | Lernzeit in Minuten |
| tasksCompleted | int | Anzahl bearbeiteter Aufgaben |
| createdAt | datetime | Erstellungszeitpunkt |

### Abgeleitete Werte (nicht persistiert)
| Kennzahl | Berechnung |
|---|---|
| daysUntilExam | examDate - today |
| totalMinutesPerTopic | SUM(minutesStudied) WHERE topicId = X |
| totalTasksPerTopic | SUM(tasksCompleted) WHERE topicId = X |
| totalMinutesPerSubject | SUM über alle Topics eines Subjects |
| totalTasksPerSubject | SUM über alle Topics eines Subjects |
| todayMinutesTotal | SUM(minutesStudied) WHERE date = today |
| currentStreak | Aufeinanderfolgende Tage mit mindestens einem StudyLog |
| weeklyMinutes | SUM(minutesStudied) der letzten 7 Tage |

---

## C. Informationsarchitektur

### Hauptbereiche

```
[Dashboard]  [Fächer]  [Quick-Log]
     │           │          │
     │           │          └── Schnelleingabe-Sheet
     │           │
     │           ├── Fach-Detail (Mathe)
     │           │     ├── Thema-Detail (Analysis)
     │           │     │     └── Lernhistorie
     │           │     └── Thema-Detail (Stochastik)
     │           │
     │           ├── Fach-Detail (Wirtschaft)
     │           └── Fach-Detail (Englisch)
     │
     └── Dashboard
           ├── Countdown-Cards (3 Fächer)
           ├── Heute-Zusammenfassung
           └── Streak / Wochenüberblick
```

### Dashboard
- 3 Fach-Cards mit Countdown (Tage bis Klausur)
- Heutige Lernzeit gesamt
- Aktuelle Streak-Anzeige (Tage in Folge)
- Motivierender Tageshinweis
- FAB (Floating Action Button) für Quick-Log

### Fach-Detailseite
- Fachname + Countdown prominent
- Liste aller Unterthemen mit Fortschrittsbalken
- Gesamtstatistik: Lernzeit + Aufgaben für das Fach
- Button: Neues Thema anlegen

### Themen-Detailseite
- Themenname + Beschreibung
- Gesamte Lernzeit und Aufgaben
- Letzte Einträge (Lernhistorie)
- Button: Lernzeit/Aufgaben erfassen
- Button: Thema bearbeiten

### Navigation (mobil)
- **Bottom Tab Bar** mit 3 Tabs:
  - Dashboard (Home-Icon)
  - Fächer (Buch-Icon)
  - Quick-Log (Plus-Icon, hervorgehoben)
- Der Quick-Log-Tab öffnet ein Bottom Sheet, keinen eigenen Screen

---

## D. Mobile-First UI-/UX-Konzept

### Screen-Übersicht (iPhone-optimiert)

#### 1. Onboarding (3 Schritte)
```
┌─────────────────────┐
│                     │
│    Willkommen!      │
│                     │
│  Dein Name:         │
│  ┌─────────────────┐│
│  │ Enno            ││
│  └─────────────────┘│
│                     │
│  [ Weiter → ]       │
│                     │
└─────────────────────┘

┌─────────────────────┐
│                     │
│  Deine 3 Fächer     │
│                     │
│  1. ┌──────────────┐│
│     │ Mathe        ││
│     │ 📅 15.04.26  ││
│     └──────────────┘│
│  2. ┌──────────────┐│
│     │ Wirtschaft   ││
│     │ 📅 17.04.26  ││
│     └──────────────┘│
│  3. ┌──────────────┐│
│     │ Englisch     ││
│     │ 📅 22.04.26  ││
│     └──────────────┘│
│                     │
│  [ Los geht's → ]   │
│                     │
└─────────────────────┘
```

#### 2. Dashboard
```
┌─────────────────────┐
│ Hallo Enno          │
│ Tag 5 🔥            │
├─────────────────────┤
│ ┌─────┐┌─────┐┌───┐│
│ │Ma   ││Wi   ││En ││
│ │15 T.││17 T.││22T││
│ │ ●●● ││ ●●  ││ ● ││
│ └─────┘└─────┘└───┘│
├─────────────────────┤
│ Heute: 1h 20min     │
│ ████████░░  12 Aufg.│
├─────────────────────┤
│ Diese Woche          │
│ Mo Di Mi Do Fr Sa So│
│ ██ ██ ██ ░░ ░░ ░░ ░░│
├─────────────────────┤
│                     │
│      [ ＋ ]  ← FAB  │
│                     │
│ [🏠] [📚] [＋]      │
└─────────────────────┘
```

#### 3. Quick-Log Bottom Sheet
```
┌─────────────────────┐
│ ──── (Drag Handle)  │
│                     │
│ Fach:  [Ma] [Wi] [En]  ← Chip-Auswahl
│                     │
│ Thema: [Analysis ▾]    ← Dropdown
│                     │
│ Lernzeit:           │
│  [-] ██ 30 min [+]  ← Stepper (15er)
│                     │
│ Aufgaben:           │
│  [-]  ██  3   [+]   ← Stepper (1er)
│                     │
│ [ ✓ Speichern ]     │
│                     │
└─────────────────────┘
```

### Eingabe-Konzepte für minimale Reibung

| Eingabe | Element | Warum |
|---|---|---|
| Fach wählen | Chip-Row (3 Buttons nebeneinander) | 1 Tap, keine Liste |
| Thema wählen | Dropdown / Scrollable Chips | Schnell bei < 10 Themen |
| Lernzeit | Stepper in 15-Min-Schritten mit langem Drücken für schnelles Ändern | Kein Tippen nötig |
| Aufgaben | Stepper in 1er-Schritten | Kein Tippen nötig |
| Datum | Default = heute, änderbar per Tap | 95% der Fälle: heute |

### Touch-Optimierung
- Minimum Touch Target: 44x44pt (Apple HIG)
- Großzügige Abstände zwischen interaktiven Elementen
- Swipe-Gesten: Swipe-left auf StudyLog zum Löschen
- Pull-to-refresh auf Dashboard
- Haptic Feedback bei erfolgreichem Speichern (via Vibration API)
- Bottom Sheet statt Modals (natürlicher auf iOS)
- Keine verschachtelten Scroll-Container

### Häufigste Aktionen in 1-2 Taps
1. **Lernzeit eintragen**: Tab "+" → Fach-Chip → Stepper → Speichern (3 Taps)
2. **Dashboard ansehen**: App öffnen (0 Taps, ist Startseite)
3. **Fach-Details sehen**: Tap auf Fach-Card im Dashboard (1 Tap)

### Komponenten-Patterns
- **Cards**: Abgerundete Ecken, leichter Schatten, Tap-fähig
- **Progress Rings**: Kreisförmig, animiert, farblich dem Fach zugeordnet
- **Stepper**: Große +/- Buttons, Zahl in der Mitte, Long-Press für schnelles Ändern
- **Bottom Sheet**: Für alle modalen Eingaben (Quick-Log, neues Thema)
- **Chip Row**: Horizontale Button-Reihe für Schnellauswahl
- **Activity Heatmap**: Wochenansicht als kleine farbige Kästchen (wie GitHub Contributions)

---

## E. Funktionskonzept im Detail

### E.1 Onboarding / Ersteinrichtung

**Zweck**: Schüler richtet die App in < 2 Minuten ein.

**Nutzerfluss**:
1. App öffnen → Willkommensscreen mit Namenseingabe
2. "Weiter" → 3 Fächer eingeben (Name + Klausurdatum je Fach)
3. "Los geht's" → Dashboard

**UI-Verhalten**:
- Schritt-Indikator (1/2) oben
- Tastatur öffnet sich automatisch beim Namen
- Datepicker als natives Datum-Input (Wheels auf iOS)
- Fach-Farben werden automatisch zugewiesen (Blau, Grün, Orange)
- "Weiter"-Button erst aktiv, wenn Pflichtfelder gefüllt

**Validierungen**:
- Name: min. 1 Zeichen
- Fächer: genau 3, jeweils Name min. 1 Zeichen
- Klausurdatum: muss in der Zukunft liegen
- Keine doppelten Fachnamen

**Defaults**:
- 3 leere Fach-Slots vorausgefüllt
- Klausurdatum-Vorschlag: keiner (muss eingegeben werden)

**Sonderfall**: App bereits eingerichtet → direkt zum Dashboard, Onboarding nur einmal.

---

### E.2 Fächer anlegen

**Zweck**: Geschieht im Onboarding. Nachträgliches Bearbeiten über Einstellungen.

**Nutzerfluss**: Onboarding Schritt 2 (siehe oben)

**Sonderfälle**:
- Fachname ändern: Über Fach-Detail → Bearbeiten-Icon
- Klausurdatum ändern: Über Fach-Detail → Datum antippen
- Fach löschen/hinzufügen: Bewusst nicht vorgesehen (fixiert auf 3 Hauptfächer)

---

### E.3 Abiturtermine eingeben

**Zweck**: Countdown-Basis.

**UI**: Natives Date-Input im Onboarding und auf der Fach-Detailseite.

**Validierung**: Datum muss in der Zukunft liegen. Warnung wenn < 7 Tage.

**Nach Klausur**: Wenn examDate < today → Card zeigt "Geschafft!" statt Countdown.

---

### E.4 Unterthemen anlegen und bearbeiten

**Zweck**: Lernstoff strukturieren.

**Nutzerfluss**:
1. Fach-Detailseite öffnen
2. Button "Thema hinzufügen" am Ende der Themenliste
3. Bottom Sheet: Name (Pflicht) + Beschreibung (optional)
4. Speichern → Thema erscheint in der Liste

**UI-Verhalten**:
- Inline-Editing für Themennamen (Tap zum Bearbeiten)
- Beschreibung: Expandierbares Textfeld
- Reihenfolge per Drag-and-Drop ändern (Long-Press + Drag)
- Swipe-left zum Löschen (mit Bestätigung)

**Validierung**: Name min. 1 Zeichen, keine Duplikate innerhalb eines Fachs.

**Default**: Leere Beschreibung ist OK.

---

### E.5 Lernzeit erfassen

**Zweck**: Kernfunktion. Muss maximal reibungsarm sein.

**Nutzerfluss (Quick-Log)**:
1. FAB antippen oder "+" Tab
2. Bottom Sheet öffnet sich
3. Fach-Chip wählen (1 Tap)
4. Thema wählen (1 Tap auf Dropdown)
5. Stepper: Minuten einstellen (15er Schritte: 15, 30, 45, 60, 75, 90...)
6. Optional: Aufgaben-Stepper
7. Speichern

**UI-Verhalten**:
- Stepper mit großen Touch-Targets
- Long-Press auf +/- für schnelles Durchzählen
- Letzte Auswahl (Fach + Thema) wird gemerkt als Default
- Datum = heute (änderbar, aber versteckt hinter "anderes Datum"-Link)
- Nach Speichern: kurze Erfolgsanimation + Haptic Feedback
- Sheet schließt sich automatisch

**Validierung**: Mindestens 15 Minuten ODER mindestens 1 Aufgabe.

**Sonderfall**: Mehrere Einträge am selben Tag für dasselbe Thema → werden als separate Logs gespeichert (nicht zusammengefasst).

---

### E.6 Anzahl bearbeiteter Aufgaben erfassen

**Zweck**: Ergänzend zur Lernzeit.

**Integration**: Im gleichen Quick-Log-Sheet wie Lernzeit. Beide Felder sind optional, aber mindestens eines muss > 0 sein.

**Stepper**: 1er-Schritte, Start bei 0.

---

### E.7 Fortschritt und Motivation anzeigen

**Zweck**: Sichtbar machen, dass sich die Arbeit lohnt.

**Auf dem Dashboard**:
- Heutige Gesamtlernzeit
- Streak (aufeinanderfolgende Lerntage)
- Wochenübersicht als Mini-Heatmap

**Auf der Fach-Detailseite**:
- Gesamtlernzeit für dieses Fach
- Gesamtaufgaben für dieses Fach
- Fortschrittsbalken pro Thema (relativ zum Thema mit den meisten Minuten)

**Auf der Themen-Detailseite**:
- Gesamtlernzeit + Aufgaben für dieses Thema
- Letzte 10 Einträge als Liste
- Mini-Chart: Lernzeit der letzten 7 Tage als Balkendiagramm

---

### E.8 Countdown bis zur Klausur

**Zweck**: Zeitgefühl vermitteln.

**Darstellung**:
- Große Zahl ("15 Tage") auf der Fach-Card
- Farb-Coding: > 30 Tage = ruhig (grau/blau), 14-30 = aufmerksam (gelb), < 14 = dringend (orange), < 7 = rot
- Am Klausurtag: "Heute ist es soweit — du schaffst das!"
- Nach Klausur: "Geschafft!" mit Haken

---

### E.9 Tages-/Wochenübersicht

**Zweck**: Rückblick und Muster erkennen.

**Auf dem Dashboard**:
- Heatmap der letzten 7 Tage (Mo-So)
- Jeder Tag: farblich gefüllt nach Lernintensität
- Tap auf einen Tag → zeigt Detail-Breakdown (welches Fach, wie lange)

---

### E.10 Schnellerfassungsfunktion

**Zweck**: Die häufigste Aktion so schnell wie möglich machen.

**Konzept**: Der Quick-Log-FAB ist immer sichtbar (Bottom-right auf dem Dashboard, oder als mittlerer Tab).

**Optimierungen**:
- Merkt sich letztes Fach + Thema → beim nächsten Öffnen vorausgefüllt
- Standard-Lernzeit: 30 Minuten (häufigster Wert)
- 1-Tap-Presets: "30 min", "60 min", "90 min" als Schnellwahl-Chips über dem Stepper
- Speichern-Button immer im Thumb-Bereich (unten im Sheet)

---

## F. Datenmodell / Technische Modellierung

### Relationale Struktur (SQLite via Drizzle ORM)

```sql
CREATE TABLE student (
  id         TEXT PRIMARY KEY DEFAULT (uuid()),
  name       TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE subject (
  id         TEXT PRIMARY KEY DEFAULT (uuid()),
  student_id TEXT NOT NULL REFERENCES student(id),
  name       TEXT NOT NULL,
  color      TEXT NOT NULL,           -- hex color, e.g. '#3B82F6'
  exam_date  TEXT NOT NULL,           -- ISO date, e.g. '2026-04-15'
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE topic (
  id          TEXT PRIMARY KEY DEFAULT (uuid()),
  subject_id  TEXT NOT NULL REFERENCES subject(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE study_log (
  id              TEXT PRIMARY KEY DEFAULT (uuid()),
  topic_id        TEXT NOT NULL REFERENCES topic(id) ON DELETE CASCADE,
  date            TEXT NOT NULL,      -- ISO date, e.g. '2026-03-31'
  minutes_studied INTEGER NOT NULL DEFAULT 0,
  tasks_completed INTEGER NOT NULL DEFAULT 0,
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  CHECK (minutes_studied > 0 OR tasks_completed > 0)
);

CREATE INDEX idx_study_log_topic_date ON study_log(topic_id, date);
CREATE INDEX idx_study_log_date ON study_log(date);
CREATE INDEX idx_topic_subject ON topic(subject_id);
```

### JSON-Strukturen / API-Responses

#### Dashboard Response
```typescript
interface DashboardData {
  studentName: string;
  subjects: {
    id: string;
    name: string;
    color: string;
    examDate: string;
    daysUntilExam: number;
    totalMinutes: number;
    totalTasks: number;
    topicCount: number;
  }[];
  today: {
    totalMinutes: number;
    totalTasks: number;
    logsBySubject: { subjectId: string; minutes: number; tasks: number }[];
  };
  streak: {
    currentDays: number;
    longestDays: number;
  };
  weekActivity: {
    date: string;       // ISO date
    totalMinutes: number;
  }[];                  // letzte 7 Tage
}
```

#### Subject Detail Response
```typescript
interface SubjectDetail {
  id: string;
  name: string;
  color: string;
  examDate: string;
  daysUntilExam: number;
  totalMinutes: number;
  totalTasks: number;
  topics: {
    id: string;
    name: string;
    description: string;
    totalMinutes: number;
    totalTasks: number;
    lastStudied: string | null;  // ISO date
  }[];
}
```

#### Quick-Log Payload
```typescript
interface CreateStudyLog {
  topicId: string;
  date: string;          // ISO date, default: today
  minutesStudied: number; // >= 0, in 15er Schritten
  tasksCompleted: number; // >= 0
}
```

---

## G. Frontend-Architektur

### Tech-Stack
- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS 4
- **UI-Komponenten**: shadcn/ui (angepasst für mobile)
- **State Management**: React Server Components + Server Actions (kein Client-State-Manager nötig)
- **Animationen**: Framer Motion (für Progress Rings, Erfolgsanimationen)
- **Charts**: Recharts (leichtgewichtig, für Wochen-Balkendiagramm)
- **PWA**: next-pwa für Offline-Fähigkeit und Home-Screen-Installation

### Komponentenstruktur

```
src/
├── app/
│   ├── layout.tsx                 # Root Layout mit Bottom Nav
│   ├── page.tsx                   # Dashboard
│   ├── onboarding/
│   │   └── page.tsx               # Onboarding Flow
│   ├── subjects/
│   │   └── [subjectId]/
│   │       ├── page.tsx           # Fach-Detail
│   │       └── topics/
│   │           └── [topicId]/
│   │               └── page.tsx   # Themen-Detail
│   └── settings/
│       └── page.tsx               # Einstellungen (Name, Fächer bearbeiten)
│
├── components/
│   ├── layout/
│   │   ├── BottomNav.tsx          # Tab-Navigation
│   │   └── PageHeader.tsx         # Seitenheader mit Back-Button
│   │
│   ├── dashboard/
│   │   ├── SubjectCard.tsx        # Fach-Card mit Countdown
│   │   ├── TodaySummary.tsx       # Heutige Lernzeit
│   │   ├── StreakBadge.tsx        # Streak-Anzeige
│   │   └── WeekHeatmap.tsx        # 7-Tage-Aktivität
│   │
│   ├── subject/
│   │   ├── TopicList.tsx          # Liste der Unterthemen
│   │   ├── TopicCard.tsx          # Einzelnes Thema mit Fortschritt
│   │   └── SubjectStats.tsx       # Fach-Statistiken
│   │
│   ├── topic/
│   │   ├── StudyLogList.tsx       # Letzte Einträge
│   │   └── TopicMiniChart.tsx     # 7-Tage-Balkendiagramm
│   │
│   ├── quick-log/
│   │   ├── QuickLogSheet.tsx      # Bottom Sheet Container
│   │   ├── SubjectChips.tsx       # Fach-Chip-Auswahl
│   │   ├── TopicSelect.tsx        # Themen-Dropdown
│   │   ├── MinuteStepper.tsx      # Lernzeit-Stepper
│   │   ├── TaskStepper.tsx        # Aufgaben-Stepper
│   │   └── TimePresets.tsx        # 30/60/90 Min Schnellwahl
│   │
│   ├── shared/
│   │   ├── ProgressRing.tsx       # Kreisförmige Fortschrittsanzeige
│   │   ├── ProgressBar.tsx        # Linearer Fortschrittsbalken
│   │   ├── Stepper.tsx            # Wiederverwendbarer Stepper
│   │   ├── BottomSheet.tsx        # Sheet-Komponente
│   │   ├── CountdownBadge.tsx     # Tage-Countdown
│   │   ├── EmptyState.tsx         # Leerzustand-Anzeige
│   │   └── ConfirmDialog.tsx      # Bestätigungsdialog
│   │
│   └── onboarding/
│       ├── NameStep.tsx           # Schritt 1: Name
│       └── SubjectsStep.tsx       # Schritt 2: Fächer + Termine
│
├── lib/
│   ├── db/
│   │   ├── schema.ts             # Drizzle Schema
│   │   ├── index.ts              # DB-Verbindung
│   │   └── queries.ts            # Wiederverwendbare Queries
│   ├── actions/
│   │   ├── student.ts            # Server Actions: Student
│   │   ├── subject.ts            # Server Actions: Subject
│   │   ├── topic.ts              # Server Actions: Topic
│   │   └── study-log.ts          # Server Actions: StudyLog
│   ├── utils/
│   │   ├── dates.ts              # Datum-Hilfsfunktionen
│   │   ├── streak.ts             # Streak-Berechnung
│   │   └── motivation.ts         # Motivations-Texte
│   └── constants.ts              # Farben, Defaults
│
└── styles/
    └── globals.css                # Tailwind + Custom Properties
```

### Zentrale Mobile-UI-Komponenten
Diese Komponenten werden überall wiederverwendet und sollten zuerst gebaut werden:

1. **BottomSheet** — Basis für Quick-Log und alle modalen Eingaben
2. **Stepper** — Wiederverwendbar für Minuten und Aufgaben
3. **BottomNav** — Persistente Navigation
4. **ProgressRing** — Visuelle Fortschrittsanzeige
5. **CountdownBadge** — Tage bis zur Klausur

### State-Management
- **Kein Client-Side State Manager** nötig (kein Redux, kein Zustand)
- Server Components laden Daten direkt aus der DB
- Server Actions für Mutations (Formulare)
- `useOptimistic` für sofortiges UI-Feedback nach Quick-Log
- Einziger Client-State: Quick-Log-Sheet open/closed, letzte Fach/Thema-Auswahl (localStorage)

---

## H. Backend-Architektur

### Architektur-Ansatz
**Next.js Server Actions + SQLite** — kein separates Backend.

Begründung: Single-User-App, kein Auth nötig, keine API-Consumers außer dem eigenen Frontend. Server Actions sind der einfachste Weg, Datenbankzugriffe zu machen, ohne eine REST-API zu pflegen.

### Server Actions

```typescript
// Student
"use server"
createStudent(name: string): Promise<Student>
updateStudent(id: string, data: { name: string }): Promise<Student>
getStudent(): Promise<Student | null>

// Subject
createSubject(data: { name, color, examDate, sortOrder }): Promise<Subject>
updateSubject(id: string, data: Partial<Subject>): Promise<Subject>
getSubjectsWithStats(): Promise<SubjectWithStats[]>

// Topic
createTopic(data: { subjectId, name, description? }): Promise<Topic>
updateTopic(id: string, data: Partial<Topic>): Promise<Topic>
deleteTopic(id: string): Promise<void>
reorderTopics(subjectId: string, orderedIds: string[]): Promise<void>

// StudyLog
createStudyLog(data: CreateStudyLog): Promise<StudyLog>
deleteStudyLog(id: string): Promise<void>
getStudyLogsForTopic(topicId: string, limit?: number): Promise<StudyLog[]>

// Dashboard (zusammengesetzte Queries)
getDashboardData(): Promise<DashboardData>
getSubjectDetail(subjectId: string): Promise<SubjectDetail>
getTopicDetail(topicId: string): Promise<TopicDetail>
```

### Serverseitige Business-Logik
- **Streak-Berechnung**: Wird bei jedem Dashboard-Aufruf berechnet (nicht gecacht — bei wenigen hundert Logs schnell genug)
- **Countdown**: Einfache Differenz `examDate - today` — immer serverseitig berechnet, um Zeitzonen-Probleme zu vermeiden
- **Wochenaktivität**: Aggregation der letzten 7 Tage
- **Sortierung**: Topics werden nach `sortOrder` sortiert, Subjects nach `sortOrder`

### Validierungen (serverseitig)
| Aktion | Validierung |
|---|---|
| Student anlegen | Name nicht leer |
| Subject anlegen | Name nicht leer, examDate in der Zukunft, max. 3 Subjects |
| Topic anlegen | Name nicht leer, kein Duplikat im Subject |
| StudyLog anlegen | minutes >= 0, tasks >= 0, mindestens eines > 0, topicId existiert, date nicht in der Zukunft |

### Datenbankwahl
**SQLite via better-sqlite3 + Drizzle ORM**

Begründung:
- Single-User-App → kein Postgres nötig
- Kein separater DB-Server → einfaches Deployment
- Drizzle: Type-safe, leichtgewichtig, gute DX
- SQLite-Datei wird im Projekt-Verzeichnis gespeichert
- Backup = Datei kopieren

---

## I. Motivationslogik

### Grundprinzip
Motivation durch **Sichtbarkeit von Fortschritt**, nicht durch künstliche Belohnungen.

### Kennzahlen, die wirklich helfen
| Kennzahl | Warum motivierend |
|---|---|
| Tage bis zur Klausur | Erzeugt gesunden Handlungsdruck |
| Heutige Lernzeit | "Ich habe heute schon etwas geschafft" |
| Aktuelle Streak | Konsistenz sichtbar machen |
| Gesamtstunden pro Fach | Langfristiger Fortschritt |
| Aufgaben pro Thema | Greifbarer Maßstab |

### Visualisierungen
1. **Countdown-Cards**: Große, klare Zahlen mit Farbverlauf
2. **Progress Rings**: Pro Fach auf dem Dashboard — füllen sich mit steigender Lernzeit
3. **Wochen-Heatmap**: 7 Kästchen, Farbintensität nach Lernzeit — wie ein Mini-Streak-Kalender
4. **Themen-Fortschrittsbalken**: Relativ zum aktivsten Thema — zeigt, welche Themen vernachlässigt werden

### Microcopy (kontextabhängig)
```
// Morgens (vor 12 Uhr), noch nichts gelernt
"Guten Morgen, Enno. Bereit für einen produktiven Tag?"

// Abends, > 60 Min gelernt
"Starker Tag — {totalMinutes} Minuten sind im Kasten."

// Streak >= 3
"Tag {streak} in Folge. Bleib dran!"

// Streak = 0 (gestern nichts gelernt)
"Neuer Tag, neue Chance. Leg los!"

// < 7 Tage bis zur Klausur
"Noch {days} Tage bis {subjectName}. Du bist vorbereitet."

// Klausurtag
"Heute schreibst du {subjectName}. Du schaffst das!"

// Nach Klausur
"{subjectName} — erledigt. ✓"
```

### Fortschrittsmechaniken

**MVP:**
- **Streak-Counter**: Aufeinanderfolgende Tage mit mindestens einem Eintrag. Dezent im Dashboard-Header.
- **Tages-Zusammenfassung**: Gesamtminuten + Aufgaben heute.
- **Wochenansicht**: 7-Tage-Heatmap.

**Post-MVP (optional, aber wertvoll):**
- **Persönlicher Rekord**: "Dein längster Lerntag: 3h 45min am 15.03."
- **Wochenziel**: Selbst gesetzte Zielminuten pro Woche mit Fortschrittsring
- **Themen-Vollständigkeitsgefühl**: Wenn ein Thema z.B. > 5h hat, dezenter Haken
- **Motivierende Tageshinweise**: Rotierender Hinweis basierend auf Uhrzeit und Streak (siehe Microcopy oben)

### Was bewusst NICHT:
- Keine Punkte, Badges, Levels, XP
- Keine Vergleiche mit anderen
- Keine negativen Formulierungen ("Du hast gestern nicht gelernt!")
- Keine Benachrichtigungen (außer der Schüler will es explizit)

---

## J. Priorisierung / MVP

### MVP (Version 1) — Must Have
| Feature | Aufwand | Impact |
|---|---|---|
| Onboarding (Name + 3 Fächer + Termine) | S | Grundlage |
| Dashboard mit 3 Countdown-Cards | M | Kernwert |
| Themen pro Fach anlegen | S | Strukturierung |
| Quick-Log (Lernzeit + Aufgaben) | M | Kernfunktion |
| Fach-Detailseite mit Themenübersicht | M | Navigation |
| Themen-Detailseite mit Lernhistorie | S | Transparenz |
| Heutige Lernzeit auf Dashboard | S | Motivation |
| Bottom Tab Navigation | S | Navigation |
| PWA-Manifest (Home-Screen-fähig) | S | Mobile UX |

### Version 1.1 — Should Have
| Feature | Aufwand | Impact |
|---|---|---|
| Streak-Anzeige | S | Motivation |
| Wochen-Heatmap | M | Muster erkennen |
| Motivierende Microcopy | S | Persönlichkeit |
| Themen-Reihenfolge per Drag & Drop | M | Organisation |
| Letzte Auswahl merken im Quick-Log | S | Reibungsreduktion |

### Version 2 — Nice to Have
| Feature | Aufwand | Impact |
|---|---|---|
| Wochenziele | M | Selbststeuerung |
| Persönliche Rekorde | S | Motivation |
| 7-Tage-Balkendiagramm pro Thema | M | Analyse |
| Offline-Fähigkeit (Service Worker) | L | Zuverlässigkeit |
| Export/Backup der Daten | S | Datensicherheit |
| Dark Mode | M | Komfort |

### Bewusst weglassen
- User-Accounts / Login / Multi-User
- Lernplan-Generator
- KI-basierte Empfehlungen
- Soziale Features
- Notification-System
- Pomodoro-Timer
- Karteikarten / Quiz-Funktionen
- Kalender-Integration

---

## K. Konkreter Umsetzungsvorschlag

### Tech-Stack

| Schicht | Technologie | Begründung |
|---|---|---|
| Framework | Next.js 15 (App Router) | Server Components, Server Actions, einfaches Deployment |
| Sprache | TypeScript | Type Safety für Datenmodell |
| Styling | Tailwind CSS 4 | Utility-first, mobile-first, schnell |
| UI-Basis | shadcn/ui | Anpassbare Komponenten, kein Vendor-Lock |
| Datenbank | SQLite + Drizzle ORM | Single-User, kein DB-Server nötig |
| Animationen | Framer Motion | Smooth Transitions, Progress-Animationen |
| Charts | Recharts | Leichtgewichtig, React-nativ |
| Deployment | Vercel oder Coolify/VPS | Einfachstes Deployment für Next.js |
| PWA | Serwist (next-pwa Nachfolger) | Home-Screen-Installation |

### Projektstruktur

```
enno-lernapp/
├── src/
│   ├── app/                    # Next.js App Router
│   ├── components/             # React-Komponenten (siehe G.)
│   ├── lib/
│   │   ├── db/                 # Schema + Queries
│   │   ├── actions/            # Server Actions
│   │   └── utils/              # Hilfsfunktionen
│   └── styles/
├── public/
│   ├── manifest.json           # PWA-Manifest
│   └── icons/                  # App-Icons
├── drizzle/
│   └── migrations/             # DB-Migrationen
├── drizzle.config.ts
├── tailwind.config.ts
├── next.config.ts
├── package.json
└── tsconfig.json
```

### Empfohlene Reihenfolge der Umsetzung

**Phase 1: Fundament (Tag 1-2)**
1. Projekt-Setup: Next.js + TypeScript + Tailwind + shadcn/ui
2. Drizzle + SQLite: Schema definieren, Migration ausführen
3. Basis-Layout: BottomNav, PageHeader, globale Styles
4. Mobile Viewport + PWA-Manifest

**Phase 2: Onboarding + Datenbasis (Tag 2-3)**
5. Student + Subject Server Actions
6. Onboarding-Flow (2 Schritte)
7. Redirect-Logik: kein Student → Onboarding, sonst Dashboard

**Phase 3: Dashboard (Tag 3-4)**
8. Dashboard-Query (getDashboardData)
9. SubjectCard mit Countdown
10. TodaySummary-Komponente
11. Grundstruktur der Dashboard-Seite

**Phase 4: Fach- und Themenstruktur (Tag 4-5)**
12. Fach-Detailseite
13. Topic CRUD (anlegen, bearbeiten, löschen)
14. TopicCard mit Fortschrittsbalken
15. Themen-Detailseite

**Phase 5: Quick-Log — Kernfeature (Tag 5-6)**
16. BottomSheet-Komponente
17. Stepper-Komponente
18. QuickLogSheet mit SubjectChips + TopicSelect + Stepper
19. createStudyLog Server Action
20. Optimistic UI-Update

**Phase 6: Motivation + Polish (Tag 6-7)**
21. Streak-Berechnung + Anzeige
22. Wochen-Heatmap
23. Motivierende Microcopy
24. Erfolgsanimationen (Framer Motion)
25. Feinschliff: Farben, Typografie, Abstände

---

## Zusammenfassung

### 1. Screen-Map

```
Onboarding ─────→ Dashboard ──→ Fach-Detail ──→ Themen-Detail
  (Name)             │              │                │
  (Fächer)           │              └─ Thema anlegen  └─ Lernhistorie
                     │
                     ├── Quick-Log Sheet (Bottom Sheet, von überall)
                     │
                     └── Einstellungen (Name/Fächer bearbeiten)
```

### 2. Datenmodell (kompakt)

```
Student 1──n Subject 1──n Topic 1──n StudyLog
  name        name          name        date
              color         description  minutesStudied
              examDate      sortOrder    tasksCompleted
              sortOrder
```

### 3. Priorisierte MVP-Featureliste

1. Onboarding (Name + 3 Fächer + Klausurdaten)
2. Dashboard mit Countdown-Cards + Tagesübersicht
3. Fach-Detailseite mit Themenliste
4. Themen anlegen/bearbeiten/löschen
5. Quick-Log: Lernzeit + Aufgaben erfassen (Bottom Sheet)
6. Themen-Detailseite mit Lernhistorie
7. Bottom Tab Navigation
8. PWA-Manifest für iPhone Home Screen

### 4. Implementierungsreihenfolge

1. Projekt-Setup + DB-Schema
2. Basis-Layout + Navigation
3. Onboarding-Flow
4. Dashboard
5. Fach- & Themenstruktur
6. Quick-Log (Kernfeature)
7. Motivation (Streak, Microcopy, Heatmap)
8. Polish + PWA

### 5. Offene Architekturentscheidungen (ADR-Kandidaten)

| # | Frage | Optionen | Empfehlung |
|---|---|---|---|
| 1 | **Deployment-Ziel** | Vercel vs. Self-hosted (Coolify/VPS) | Vercel für Einfachheit, VPS wenn SQLite-Persistenz nötig |
| 2 | **SQLite vs. Postgres** | SQLite (einfach) vs. Postgres (Vercel-kompatibel) | SQLite lokal/VPS; Turso oder Postgres wenn Vercel |
| 3 | **Datenbackup** | Manuell vs. automatisch vs. Cloud-Sync | Für MVP: manuell reicht |
| 4 | **Multi-Device-Sync** | Nicht geplant, aber wie später ergänzen? | Turso (SQLite-as-a-Service) wäre Upgrade-Pfad |
| 5 | **Offline-Fähigkeit** | Full Offline vs. Online-only | MVP: Online-only, PWA nur für Home-Screen |
| 6 | **Authentifizierung** | Keine vs. einfacher PIN vs. OAuth | Keine für MVP (Single-User) |
| 7 | **Fachanzahl fixiert auf 3?** | Fix 3 vs. flexibel 1-5 | Fix 3 für MVP (vereinfacht UI erheblich) |
| 8 | **Lernzeit-Granularität** | 15-Min-Schritte vs. freie Eingabe | 15-Min-Schritte (schneller, ausreichend genau) |

Das Konzept ist direkt umsetzbar. Jeder Abschnitt kann als Grundlage für konkrete Implementierungstickets dienen. Soll ich mit der Implementierung starten?