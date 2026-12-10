// ConfirmDialog.jsx: an accessible in-app alternative to the browser confirm box.
import { useEffect, useRef } from "react";

function ConfirmDialog({ open, title, message, confirmLabel = "Confirm", onConfirm, onCancel, danger = true }) {
  const cancelButton = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    cancelButton.current?.focus();
    function handleKey(event) { if (event.key === "Escape") onCancel(); }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onCancel]);

  if (!open) return null;
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel(); }}>
    <section className="confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-message">
      <h2 id="confirm-title">{title}</h2><p id="confirm-message">{message}</p>
      <div className="modal-actions"><button ref={cancelButton} className="btn btn-secondary" type="button" onClick={onCancel}>Cancel</button>
        <button className={`btn ${danger ? "btn-danger" : "btn-primary"}`} type="button" onClick={onConfirm}>{confirmLabel}</button></div>
    </section>
  </div>;
}

export default ConfirmDialog;
