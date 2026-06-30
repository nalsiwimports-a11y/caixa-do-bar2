import { useState, useCallback, useEffect } from 'react'

let addToastFn = null

export function useToast() {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((msg, type = 'ok') => {
    const id = Date.now()
    setToasts(t => [...t, { id, msg, type }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 2800)
  }, [])

  useEffect(() => { addToastFn = addToast }, [addToast])

  return { toasts }
}

export function toast(msg, type = 'ok') {
  if (addToastFn) addToastFn(msg, type)
}

export function ToastContainer({ toasts }) {
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.type}`}>{t.msg}</div>
      ))}
    </div>
  )
}
