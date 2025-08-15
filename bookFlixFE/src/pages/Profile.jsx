import { useAuth } from '../context/AuthContext'

const Profile = () => {
  const { user, logout, isAuthenticated } = useAuth()

  if (!isAuthenticated) {
    return (
      <div className="profile-container">
        <h2>Please sign in to view your profile</h2>
      </div>
    )
  }

  return (
    <div className="profile-container">
      <h2>Your Profile</h2>
      
      <div className="profile-card">
        <div className="profile-info">
          <h3>Account Information</h3>
          {user && (
            <div className="user-details">
              <p><strong>Name:</strong> {user.firstName} {user.lastName}</p>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Member since:</strong> {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown'}</p>
            </div>
          )}
        </div>

        <div className="profile-actions">
          <button onClick={logout} className="logout-button">
            Sign Out
          </button>
        </div>
      </div>

        </div>
    
  
  )
}

export default Profile
