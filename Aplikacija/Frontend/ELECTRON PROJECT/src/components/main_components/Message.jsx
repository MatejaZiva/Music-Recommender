import React from 'react'
import useMessageStore from "../../store/messageStore"

export default function Message() {
    const message = useMessageStore((s) => s.message);
    const type = useMessageStore((s) => s.type);
    if (!message) return null;

  return (
    <div className={`universal-message ${type}`}>{message}</div>
  )
}
