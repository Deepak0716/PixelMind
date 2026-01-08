import React, { useEffect, useState } from 'react'
import LoginSignup from './LoginSignup'
import Editor from './Editor'

export default function App() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const u = localStorage.getItem('pixelmind_user')
    if (u) setUser(u)
  }, [])

  function handleLogin(username) {
    localStorage.setItem('pixelmind_user', username)
    setUser(username)
  }

  function handleLogout() {
    localStorage.removeItem('pixelmind_user')
    setUser(null)
  }

  return (
    <>
      {!user ? (
        <LoginSignup onLogin={handleLogin} />
      ) : (
        <Editor user={user} onLogout={handleLogout} />
      )}
    </>
  )
}
