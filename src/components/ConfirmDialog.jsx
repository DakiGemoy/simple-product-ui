import { AlertTriangle } from "lucide-react";

export default function ConfirmDialog({ productName, busy, onCancel, onConfirm }) {
  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !busy) onCancel();
    }}>
      <section className="dialog-card" role="dialog" aria-modal="true" aria-labelledby="delete-title">
        <div className="dialog-icon"><AlertTriangle size={22} /></div>
        <h2 id="delete-title">Delete this product?</h2>
        <p>
          <strong>{productName}</strong> will be permanently removed. This action cannot be undone.
        </p>
        <div className="dialog-actions">
          <button className="button button--quiet" onClick={onCancel} disabled={busy}>Cancel</button>
          <button className="button button--danger" onClick={onConfirm} disabled={busy}>
            {busy ? "Deleting…" : "Delete product"}
          </button>
        </div>
      </section>
    </div>
  );
}
