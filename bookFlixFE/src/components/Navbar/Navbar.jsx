import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import './Navbar.css'

export default function Navbar() {
    const { user, logout, isAuthenticated } = useAuth()

    const handleLogout = () => {
        logout()
    }

    return (
        <header>
            <div className="logo">
                <Link to="/">BookFlix</Link>
            </div>
            <nav>
                <Link to="/library">Explore Books</Link>
                {isAuthenticated ? (
                    <>
                        <Link to="/profile">Profile</Link>
                        <button onClick={handleLogout} className="logout-btn">
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login">Sign In</Link>
                        <Link to="/register">Sign Up</Link>
                    </>
                )}
            </nav>
        </header>
    )
}