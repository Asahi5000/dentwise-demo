import { addMinutes, format, isBefore, isToday, parse } from 'date-fns'

export function minutesFromTime(time) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

export function timeRangesOverlap(startA, durationA, startB, durationB) {
  const aStart = minutesFromTime(startA)
  const bStart = minutesFromTime(startB)
  return aStart < bStart + durationB && bStart < aStart + durationA
}

export function getAvailableSlots(dentist, date, duration, appointments, ignoreAppointmentId) {
  if (!dentist || !date) return []
  const day = new Date(`${date}T12:00:00`).getDay()
  const schedule = dentist.schedule[day]
  if (!schedule) return []

  const [opening, closing] = schedule
  const now = new Date()
  const slots = []
  let cursor = parse(opening, 'HH:mm', now)
  const closingTime = parse(closing, 'HH:mm', now)

  while (isBefore(addMinutes(cursor, duration), closingTime) || +addMinutes(cursor, duration) === +closingTime) {
    const time = format(cursor, 'HH:mm')
    const overlapsBreak = dentist.breaks.some((breakTime) =>
      timeRangesOverlap(time, duration, breakTime.from, minutesFromTime(breakTime.to) - minutesFromTime(breakTime.from))
    )
    const overlapsAppointment = appointments.some((appointment) =>
      appointment.id !== ignoreAppointmentId &&
      appointment.dentistId === dentist.id &&
      appointment.date === date &&
      !['Cancelled', 'No Show'].includes(appointment.status) &&
      timeRangesOverlap(time, duration, appointment.startTime, appointment.duration)
    )
    const inPast = isToday(new Date(`${date}T12:00:00`)) && isBefore(cursor, now)
    if (!overlapsBreak && !overlapsAppointment && !inPast) slots.push(time)
    cursor = addMinutes(cursor, 15)
  }
  return slots
}
