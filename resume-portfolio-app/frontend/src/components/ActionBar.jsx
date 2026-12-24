/**
 * Sticky bottom action bar.
 * Props:
 *   onSave     – () => void
 *   onPrint    – () => void   (unused – PDF handled here via DOM clone)
 *   onEdit     – () => void
 *   onReset    – () => void   (clear all resume data after confirm)
 *   saveToast  – boolean      (manual save toast)
 *   autoSaving – boolean      (debounced auto-save in progress)
 *   lastSaved  – string | null
 *   isValid    – boolean (optional validation status for tooltip hint)
 *   validationMessage – string | null (optional validation hint)
 */
export default function ActionBar({ onSave, onPrint, onEdit, onReset, saveToast, autoSaving, lastSaved, isValid = true, validationMessage, isLoading = false }) {
  const canDownload = !isLoading
  const handlePrint = () => {
    onSave()  // persist before printing

    // Clone the live resume node to a direct <body> child so the print CSS
    // `body > *:not(#resume-print-target)` rule hides the app and shows only the resume.
    const resumeEl = document.getElementById('resume-page-source') || document.querySelector('.resume-page')
    if (!resumeEl) { window.print(); return }

    // Remove any old clone first
    const oldClone = document.getElementById('resume-print-target')
    if (oldClone) oldClone.remove()

    const clone = resumeEl.cloneNode(true)
    clone.id = 'resume-print-target'
    document.body.appendChild(clone)

    requestAnimationFrame(() => {
      let cleaned = false
      const cleanup = () => {
        if (cleaned) return
        cleaned = true
        clone.remove()
        window.removeEventListener('afterprint', cleanup)
      }
      window.addEventListener('afterprint', cleanup)
      window.print()
      setTimeout(cleanup, 60000)
    })
  }

  const handleReset = () => {
    if (window.confirm('Reset resume? This will clear all entered data and cannot be undone.')) {
      onReset()
    }
  }

  // Status label shown on the left of the bar
  const statusLabel = (() => {
    if (saveToast) return { icon: '✔', text: 'Saved!', cls: 'save-status-ok' }
    if (autoSaving) return { icon: '⏳', text: 'Saving…', cls: 'save-status-auto' }
    if (lastSaved)  return { icon: '🕐', text: `Saved at ${lastSaved}`, cls: 'save-status-time' }
    return null
  })()

  return (
    <div className="action-bar">
      <div className="action-bar-left">
        {statusLabel && (
          <span className={`save-status ${statusLabel.cls}`}>
            {statusLabel.icon} {statusLabel.text}
          </span>
        )}
      </div>

      <div className="action-bar-right">
        <button
          type="button"
          className="btn btn-ghost btn-danger-ghost btn-action-reset"
          onClick={handleReset}
          title="Clear all resume data"
        >
          🗑 Reset
        </button>

        <button
          type="button"
          className="btn btn-ghost btn-action-edit"
          onClick={onEdit}
          title="Scroll to top of form"
        >
          ✏️ Edit
        </button>

        <button
          type="button"
          className="btn btn-ghost btn-action-save"
          onClick={onSave}
          title="Save resume draft"
        >
          💾 Save
        </button>

        <button
          type="button"
          className="btn btn-primary btn-action-download"
          disabled={!canDownload}
          onClick={canDownload ? handlePrint : undefined}
          title={
            isLoading
              ? 'Loading resume contents…'
              : !isValid && validationMessage
                ? `Download PDF (Tip: ${validationMessage})`
                : 'Print or Save as PDF'
          }
          aria-disabled={!canDownload}
        >
          📄 Download PDF
        </button>
      </div>
    </div>
  )
}
