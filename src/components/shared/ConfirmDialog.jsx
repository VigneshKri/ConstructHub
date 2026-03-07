import Modal from './Modal'

/**
 * Reusable confirmation modal — replaces browser confirm() across all modules.
 *
 * Usage:
 *   const [pendingDelete, setPendingDelete] = useState(null)
 *   // trigger:  onClick={() => setPendingDelete(item.id)}
 *   // render:
 *   {pendingDelete && (
 *     <ConfirmDialog
 *       message="Delete this item? This cannot be undone."
 *       onConfirm={() => { remove(collection, pendingDelete); setPendingDelete(null) }}
 *       onCancel={() => setPendingDelete(null)}
 *     />
 *   )}
 */
export default function ConfirmDialog({ title = 'Delete', message, onConfirm, onCancel, confirmLabel = 'Delete' }) {
  return (
    <Modal
      size="sm"
      title={title}
      onClose={onCancel}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm}>{confirmLabel}</button>
        </>
      }
    >
      <p style={{ color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>
        {message || 'Are you sure? This action cannot be undone.'}
      </p>
    </Modal>
  )
}
