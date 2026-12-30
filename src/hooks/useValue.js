import { useEffect, useState } from "react";
import { onValue, ref } from "firebase/database";
import { db } from "../firebase";

export default function useValue(path) {
  const [value, setValue] = useState(null); // null means loading
  useEffect(() => onValue(ref(db, path), (s) => setValue(s.val() || {})), [path]);
  return value;
}