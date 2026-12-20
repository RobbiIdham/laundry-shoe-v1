const OPEN_HOUR = 8;
const CLOSE_HOUR = 20;

function setTimeOnDate(baseDate, hour, minute = 0, second = 0) {
  const d = new Date(baseDate);
  d.setHours(hour, minute, second, 0);
  return d;
}

export function calculateEstimatedPickup(receivedAt, durationHours) {
  let cursor = new Date(receivedAt);
  let remainingMinutes = Math.round(Number(durationHours) * 60);

  if (Number.isNaN(remainingMinutes) || remainingMinutes <= 0) {
    return cursor;
  }

  while (remainingMinutes > 0) {
    const openToday = setTimeOnDate(cursor, OPEN_HOUR, 0, 0);
    const closedToday = setTimeOnDate(cursor, CLOSE_HOUR, 0, 0);

    if (cursor < openToday) {
      cursor = openToday;
    }

    if (cursor >= closedToday) {
      const tomorrow = new Date(cursor);
      tomorrow.setDate(tomorrow.getDate() + 1);
      cursor = setTimeOnDate(tomorrow, OPEN_HOUR, 0, 0);
      continue;
    }

    const availableMinutesToday = Math.max(
      0,
      Math.floor((closedToday.getTime() - cursor.getTime()) / 60000),
    );

    if (availableMinutesToday === 0) {
      const tomorrow = new Date(cursor);
      tomorrow.setDate(tomorrow.getDate() + 1);
      cursor = setTimeOnDate(tomorrow, OPEN_HOUR, 0, 0);
      continue;
    }

    if (remainingMinutes <= availableMinutesToday) {
      cursor = new Date(cursor.getTime() + remainingMinutes * 60000);
      remainingMinutes = 0;
    } else {
      remainingMinutes -= availableMinutesToday;
      const tomorrow = new Date(cursor);
      tomorrow.setDate(tomorrow.getDate() + 1);
      cursor = setTimeOnDate(tomorrow, OPEN_HOUR, 0, 0);
    }
  }

  return cursor;
}

export function generateOrderCode(sequenceNumber, date = new Date()) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const seq = String(sequenceNumber).padStart(3, "0");

  return `SH-${yyyy}${mm}${dd}-${seq}`;
}
