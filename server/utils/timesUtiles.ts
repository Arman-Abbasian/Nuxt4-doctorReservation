// تبدیل "08:30" به 510 دقیقه
export function timeToMinutes(timeStr: string): number | false {
  const parts = timeStr.split(':')
  if (parts.length !== 2) return false

  const hrs = Number(parts[0])
  const mins = Number(parts[1])

  if (
    Number.isNaN(hrs) ||
    Number.isNaN(mins) ||
    hrs < 0 ||
    hrs > 23 ||
    mins < 0 ||
    mins > 59
  ) {
    return false
  }

  return hrs * 60 + mins
}

// تبدیل 525 دقیقه به "08:45"
export function minutesToTime(totalMins: number) {
  const hrs = Math.floor(totalMins / 60)
    .toString()
    .padStart(2, '0')
  const mins = (totalMins % 60).toString().padStart(2, '0')
  return `${hrs}:${mins}`
}
