export function getGreeting(name: string, todayMinutes: number, streak: number): string {
  const hour = new Date().getHours();

  if (hour < 12 && todayMinutes === 0) {
    return `Guten Morgen, ${name}. Bereit für einen produktiven Tag?`;
  }

  if (todayMinutes >= 120) {
    return `Beeindruckend — ${formatMinutesShort(todayMinutes)} heute. Starke Leistung!`;
  }

  if (todayMinutes >= 60) {
    return `Starker Tag — ${formatMinutesShort(todayMinutes)} sind im Kasten.`;
  }

  if (todayMinutes > 0) {
    return `Guter Start — ${formatMinutesShort(todayMinutes)} heute.`;
  }

  if (streak >= 3) {
    return `Tag ${streak} in Folge. Bleib dran, ${name}!`;
  }

  if (hour >= 18) {
    return `Guten Abend, ${name}. Noch eine Runde?`;
  }

  return `Neuer Tag, neue Chance. Leg los, ${name}!`;
}

export function getExamMessage(subjectName: string, daysUntil: number): string {
  if (daysUntil < 0) return `${subjectName} — erledigt.`;
  if (daysUntil === 0) return `Heute ist ${subjectName}. Du schaffst das!`;
  if (daysUntil <= 7) return `Noch ${daysUntil} Tage bis ${subjectName}. Du bist vorbereitet.`;
  return "";
}

function formatMinutesShort(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}min` : `${h}h`;
}
