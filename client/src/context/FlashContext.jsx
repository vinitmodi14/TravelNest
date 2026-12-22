import { createContext, useCallback, useContext, useRef, useState } from "react";

const FlashContext = createContext(null);

export function FlashProvider({ children }) {
  const [flash, setFlash] = useState(null);
  const timerRef = useRef(null);

  const clearFlash = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setFlash(null);
  }, []);

  const showFlash = useCallback(
    (type, message) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      setFlash({ type, message, id: Date.now() });
      timerRef.current = setTimeout(() => {
        setFlash(null);
        timerRef.current = null;
      }, type === "error" ? 4500 : 3500);
    },
    []
  );

  return (
    <FlashContext.Provider value={{ flash, showFlash, clearFlash }}>
      {children}
    </FlashContext.Provider>
  );
}

export function useFlash() {
  const ctx = useContext(FlashContext);
  if (!ctx) {
    throw new Error("useFlash must be used within FlashProvider");
  }
  return ctx;
}
