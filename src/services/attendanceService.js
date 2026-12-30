import { onValue, push, ref, serverTimestamp, update } from "firebase/database";
import { db } from "../firebase";
import { dayStartOf } from "../utils/time";

export const serverOffset = () => new Promise((resolve) =>
  onValue(ref(db, ".info/serverTimeOffset"), (s) => resolve(s.val() || 0), { onlyOnce: true }));

const location = () => new Promise((resolve, reject) =>
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => resolve({ lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy }),
    (e) => reject(new Error(e.code === 1 ? "Location permission denied." : "GPS unavailable. Try again.")),
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }));

export async function checkIn(uid, employeeId, workMode) {
  const checkInLocation = await location();
  const dayStart = dayStartOf(Date.now() + (await serverOffset()));
  const id = push(ref(db, "attendance")).key;
  await update(ref(db), {
    [`lastCheckIn/${uid}`]: { day: dayStart, id },
    [`attendance/${id}`]: {
      uid, employeeId, dayStart, workMode, checkInLocation, checkInAt: serverTimestamp(),
    },
  });
}

export async function checkOut(id) {
  const checkOutLocation = await location();
  await update(ref(db, `attendance/${id}`), { checkOutLocation, checkOutAt: serverTimestamp() });
}