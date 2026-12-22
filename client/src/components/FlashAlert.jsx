import { useFlash } from "../context/FlashContext";

export default function FlashAlert() {
  const { flash, clearFlash } = useFlash();

  if (!flash) return null;

  const isError = flash.type === "error";

  return (
    <div className={`flash-alert ${isError ? "error" : "success"}`} role="alert">
      <span>
        <i
          className={`fa-solid ${isError ? "fa-circle-exclamation" : "fa-circle-check"}`}
          style={{ marginRight: "8px" }}
        ></i>
        <strong>{flash.message}</strong>
      </span>
      <button type="button" className="flash-close" onClick={clearFlash} aria-label="Close">
        &times;
      </button>
    </div>
  );
}
