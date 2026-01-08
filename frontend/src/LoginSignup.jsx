import React, { useState } from 'react'

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem('pixelmind_users') || '{}')
  } catch (e) {
    return {}
  }
}

function saveUsers(users) {
  localStorage.setItem('pixelmind_users', JSON.stringify(users))
}

export default function LoginSignup({ onLogin }) {
  const [mode, setMode] = useState('login') // 'login' or 'signup'
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  function handleSignup(e) {
    e.preventDefault()
    if (!username || !password) {
      alert('Please enter username and password')
      return
    }
    const users = getUsers()
    if (users[username]) {
      alert('Username already exists')
      return
    }
    users[username] = password
    saveUsers(users)
    alert('Account created, now log in.')
    setMode('login')
    setPassword('')
  }

  function handleLogin(e) {
    e.preventDefault()
    const users = getUsers()
    if (users[username] && users[username] === password) {
      onLogin(username)
    } else {
      alert('Invalid username or password')
    }
  }

  const isLogin = mode === 'login'

  return (
    <div className="page-wrap">
      <div className="top-left">
        <div className="logo">
          <div className="mark"></div>
          <div>PixelMind</div>
        </div>
      </div>

      <div className="center-card">
        <div className="card auth-card">
          <h1>{isLogin ? 'Sign In' : 'Create Account'}</h1>

          <form onSubmit={isLogin ? handleLogin : handleSignup}>
            <div className="block-cube block-input">
              <input
                className="input"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <div className="bg-top">
                <div className="bg-inner"></div>
              </div>
              <div className="bg-right">
                <div className="bg-inner"></div>
              </div>
              <div className="bg">
                <div className="bg-inner"></div>
              </div>
            </div>

            <div className="block-cube block-input">
              <input
                className="input"
                placeholder="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <div className="bg-top">
                <div className="bg-inner"></div>
              </div>
              <div className="bg-right">
                <div className="bg-inner"></div>
              </div>
              <div className="bg">
                <div className="bg-inner"></div>
              </div>
            </div>

            <button type="submit" className="btn block-cube">
              {isLogin ? 'Log In' : 'Sign Up'}
            </button>
          </form>

          <div className="credits">
            {isLogin ? (
              <span>
                New here?{' '}
                <button
                  className="link-like"
                  type="button"
                  onClick={() => {
                    setMode('signup')
                    setPassword('')
                  }}
                >
                  Create account
                </button>
              </span>
            ) : (
              <span>
                Already have an account?{' '}
                <button
                  className="link-like"
                  type="button"
                  onClick={() => {
                    setMode('login')
                    setPassword('')
                  }}
                >
                  Sign in
                </button>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
