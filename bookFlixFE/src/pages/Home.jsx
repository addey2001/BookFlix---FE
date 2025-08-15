import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'

const Home = () => {
  const { isAuthenticated } = useAuth()
  const [connectionStatus, setConnectionStatus] = useState('')
  const [testing, setTesting] = useState(false)

  const testConnection = async () => {
    setTesting(true)
    setConnectionStatus('')
    
    try {
      const response = await axios.get('http://localhost:3000/api/books')
      setConnectionStatus('✅ Backend connection successful!')
    } catch (error) {

      if (error.response?.status === 401) {
        setConnectionStatus('✅ Backend connection successful! (Authentication required for books)')
      } else if (error.code === 'ERR_NETWORK') {
        setConnectionStatus('❌ Backend connection failed: Make sure your backend server is running on port 3000')
      } else {
        setConnectionStatus(`❌ Backend connection failed: ${error.message}`)
      }
    }
    setTesting(false)
  }

  return (
    <div className="home">
      <div className="hero-section">
        <h1>Welcome to BookFlix</h1>
        <p>Your ultimate destination for discovering and reading amazing books</p>
        
        <div className="cta-buttons">
          {isAuthenticated ? (
            <Link to="/library" className="cta-button primary">
              Go to Library
            </Link>
          ) : (
            <>
              <Link to="/register" className="cta-button primary">
                Get Started
              </Link>
              <Link to="/login" className="cta-button secondary">
                Sign In
              </Link>
            </>
          )}
        </div>

        <div className="connection-test">
          <button 
            onClick={testConnection} 
            disabled={testing}
            className="test-button"
          >
            {testing ? 'Testing...' : 'Test Backend Connection'}
          </button>
          {connectionStatus && (
            <p className="connection-status">{connectionStatus}</p>
          )}
        </div>
      </div>

      <div className="features-section">
        <h2>Why Choose BookFlix?</h2>
        <div className="features-grid">
          <div className="feature">
            <h3>📚 Vast Library</h3>
            <p>Access thousands of books across all genres</p>
          </div>
          <div className="feature">
            <h3>🎯 Personalized</h3>
            <p>Get recommendations based on your reading preferences</p>
          </div>
          <div className="feature">
            <h3>📱 Read Anywhere</h3>
            <p>Seamless reading experience across all devices</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home
