import { Check, CircleAlert } from 'lucide-react'
import { useEffect } from 'react'

export interface Notice {
  message: string
  ok: boolean
}

export function Toast({ notice, clear }: { notice: Notice, clear: () => void }) {
  useEffect(() => {
    const timer = setTimeout(clear, 2200)
    return () => clearTimeout(timer)
  }, [notice, clear])
  return (
    <div className="toast flex items-center gap-2" role="status">
      {notice.ok ? <Check size={18} /> : <CircleAlert size={18} className="warning" />}{notice.message}
    </div>
  )
}
