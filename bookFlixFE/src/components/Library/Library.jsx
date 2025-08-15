import './library.css';
import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { booksAPI } from '../../services/api';

export default function Library() {
  // State 
  const [libraryData, setLibraryData] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingBook, setEditingBook] = useState(null)
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)
  const [user, setUser] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    genre: '',
    description: '',
    publicationYear: ''
  })

  const { isAuthenticated } = useAuth()

  useEffect(() => {  
    if (isAuthenticated) {
      fetchBooks()
      // Get user data from localStorage or token
      const token = localStorage.getItem('token')
      if (token) {
        // Decode token to get user info or fetch user profile
        try {
          const base64Url = token.split('.')[1]
          const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
          const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
          }).join(''))
          const userData = JSON.parse(jsonPayload)
          setUser(userData)
        } catch (error) {
          console.error('Error decoding token:', error)
        }
      }
    }
  }, [isAuthenticated])

  const fetchBooks = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await booksAPI.getAllBooks()
      setLibraryData(response.books || [])
    } catch (error) {
      setError('Failed to load books: ' + (error.response?.data?.message || error.message))
    } finally {
      setIsLoading(false)
    }
  }

  const favoriteBook = async (bookId) => {
    try {
      console.log('=== FAVORITE BOOK DEBUG ===')
      console.log('Favoriting book ID:', bookId)
      console.log('Current user:', user)
      await booksAPI.favoriteBook(bookId)
      await fetchBooks() // Refresh the list to get updated favoritedBy
      console.log('Book favorited successfully')
    } catch (error) {
      console.error('Favorite error:', error)
      setError('Failed to favorite book: ' + (error.response?.data?.message || error.message))
    }
  }

  const unfavoriteBook = async (bookId) => {
    try {
      await booksAPI.unfavoriteBook(bookId)
      await fetchBooks() // Refresh the list to get updated favoritedBy
      
      // If we're in favorites-only view and just unfavorited a book,
      // the book will automatically be filtered out from the current view
      console.log('Book unfavorited and moved back to all books')
    } catch (error) {
      setError('Failed to unfavorite book: ' + (error.response?.data?.message || error.message))
    }
  }

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const resetForm = () => {
    setFormData({
      title: '',
      author: '',
      genre: '',
      description: '',
      publicationYear: ''
    })
    setShowAddForm(false)
    setEditingBook(null)
  }

  const handleAddBook = async (e) => {
    e.preventDefault()
    console.log('=== CREATE BOOK DEBUG ===')
    console.log('Form submitted with data:', formData)
    console.log('User authenticated:', isAuthenticated)
    console.log('User data:', user)
    console.log('Token in localStorage:', localStorage.getItem('token') ? 'Present' : 'Missing')
    
    // Validate required fields
    if (!formData.title || !formData.author) {
      setError('Title and Author are required fields')
      return
    }
    
    try {
      console.log('Sending create book request...')
      const response = await booksAPI.createBook(formData)
      console.log('Book created successfully:', response)
      await fetchBooks() // Refresh the list
      resetForm()
    } catch (error) {
      console.error('Create book error:', error)
      console.error('Error response:', error.response)
      console.error('Error status:', error.response?.status)
      console.error('Error message:', error.response?.data?.message)
      setError('Failed to add book: ' + (error.response?.data?.message || error.message))
    }
  }

  const handleEditBook = (book) => {
    console.log('Edit button clicked for book:', book)
    setEditingBook(book)
    setFormData({
      title: book.title || '',
      author: book.author || '',
      genre: book.genre || '',
      description: book.description || '',
      publicationYear: book.publicationYear || ''
    })
    setShowAddForm(true)
  }

  const handleUpdateBook = async (e) => {
    e.preventDefault()
    console.log('Update form submitted for book:', editingBook._id, 'with data:', formData)
    try {
      await booksAPI.updateBook(editingBook._id, formData)
      console.log('Book updated successfully')
      await fetchBooks() // Refresh the list
      resetForm()
    } catch (error) {
      console.error('Update error:', error)
      setError('Failed to update book: ' + (error.response?.data?.message || error.message))
    }
  }

  const handleDeleteBook = async (bookId) => {
    console.log('Delete button clicked for book ID:', bookId)
    if (window.confirm('Are you sure you want to delete this book?')) {
      try {
        console.log('Attempting to delete book with ID:', bookId)
        await booksAPI.deleteBook(bookId)
        console.log('Book deleted successfully')
        await fetchBooks() // Refresh the list
      } catch (error) {
        console.error('Delete error:', error)
        setError('Failed to delete book: ' + (error.response?.data?.message || error.message))
      }
    }
  }

  if (!isAuthenticated) {
    return (
      <main className="library-container">
        <h1>Please sign in to access your library</h1>
      </main>
    )
  }

  if (isLoading) {
    return (
      <main className="library-container">
        <h1>Loading your library...</h1>
      </main>
    )
  }

  return (
    <main className="library-container">
      <div className="library-header">
        <div className="title-section">
          <h1>BookFlix Library</h1>
          <p>where you can keep and document new books you find</p>
        </div>
        <div className="header-actions">
          <button 
            className={`favorites-toggle ${showFavoritesOnly ? 'active' : ''}`}
            onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
            title={showFavoritesOnly ? 'Show all books' : 'Show favorites only'}
          >
            ❤️ {showFavoritesOnly ? 'All Books' : 'Favorites'}
          </button>
          <button 
            className="add-book-btn"
            onClick={() => setShowAddForm(!showAddForm)}
          >
            {showAddForm ? 'Cancel' : 'Add New Book'}
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={() => setError(null)} className="close-error">×</button>
        </div>
      )}

      {showAddForm && (
        <div className="book-form-container">
          <h2>{editingBook ? 'Edit Book' : 'Add New Book'}</h2>
          <form onSubmit={editingBook ? handleUpdateBook : handleAddBook} className="book-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="title">Title *</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="author">Author *</label>
                <input
                  type="text"
                  id="author"
                  name="author"
                  value={formData.author}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="genre">Genre</label>
                <input
                  type="text"
                  id="genre"
                  name="genre"
                  value={formData.genre}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows="3"
              />
            </div>

            <div className="form-group">
              <label htmlFor="publicationYear">Publication Year</label>
              <input
                type="number"
                id="publicationYear"
                name="publicationYear"
                value={formData.publicationYear}
                onChange={handleInputChange}
                min="1000"
                max="2030"
                placeholder="e.g. 2023"
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="submit-btn">
                {editingBook ? 'Update Book' : 'Add Book'}
              </button>
              <button type="button" onClick={resetForm} className="cancel-btn">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="books-section">
        {libraryData.length === 0 ? (
          <div className="empty-library">
            <p style={{ fontStyle: 'italic' }}>No books in your library yet. Add your first book!</p>
          </div>
        ) : (
          <div className="books-grid">
            {(showFavoritesOnly 
              ? libraryData.filter(book => {
                  console.log('=== FAVORITES FILTER ===')
                  console.log('Book:', book.title)
                  console.log('Book favoritedBy:', book.favoritedBy)
                  console.log('Current user:', user)
                  console.log('User ID:', user?._id || user?.id)
                  
                  // Convert ObjectIds to strings for comparison
                  const userIdString = (user?._id || user?.id)?.toString()
                  const favoritedByStrings = book.favoritedBy?.map(id => id.toString()) || []
                  
                  console.log('User ID as string:', userIdString)
                  console.log('FavoritedBy as strings:', favoritedByStrings)
                  console.log('Is favorited:', favoritedByStrings.includes(userIdString))
                  
                  return user && book.favoritedBy && favoritedByStrings.includes(userIdString)
                })
              : libraryData
            ).map((book) => {
              
              return (
                <div key={book._id || book.id} className="book-card">
                  <div className="book-cover">
                    <div className="placeholder-cover">
                      {book.title ? book.title[0].toUpperCase() : 'B'}
                    </div>
                    {user && book.favoritedBy && book.favoritedBy.map(id => id.toString()).includes((user._id || user.id)?.toString())
                      ? <button 
                          className="favorite-btn favorited"
                          onClick={() => unfavoriteBook(book._id || book.id)}
                          title="Remove from favorites"
                        >
                          ❤️
                        </button>
                      : <button 
                          className="favorite-btn"
                          onClick={() => favoriteBook(book._id || book.id)}
                          title="Add to favorites"
                        >
                          🤍
                        </button>
                    }
                  </div>
                  <div className="book-info">
                    <h3>{book.title}</h3>
                    <p className="book-author" style={{ fontStyle: 'italic' }}>by {book.author}</p>
                    {book.genre && <p className="book-genre" style={{ fontStyle: 'italic' }}>{book.genre}</p>}
                    {book.description && (
                      <p className="book-description" style={{ fontStyle: 'italic' }}>
                        {book.description.length > 100 
                          ? book.description.substring(0, 100) + '...'
                          : book.description
                        }
                      </p>
                    )}
                    {book.publicationYear && (
                      <p className="book-date" style={{ fontStyle: 'italic' }}>Published: {book.publicationYear}</p>
                    )}
                  </div>
                  <div className="book-actions">
                    <button 
                      onClick={() => handleEditBook(book)}
                      className="edit-btn"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDeleteBook(book._id || book.id)}
                      className="delete-btn"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}