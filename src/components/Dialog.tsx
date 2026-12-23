import { useLayoutEffect, useRef, type ReactNode } from 'react'

interface Props {
  kind: 'drawer' | 'palette'
  onClose: () => void
  children: ReactNode
}

export function Dialog({ kind, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog ref={ref} className={kind} aria-labelledby={`${kind}-title`}
      onCancel={e => { e.preventDefault(); onClose() }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="dialog-content">{children}</div>
    </dialog>
  )
}
