import axios from 'axios'

// Base API configuration - Use VITE_ prefix for Vite environment variables
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

console.log('API Base URL:', API_BASE_URL) // Debug log

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth API - matching your backend endpoints
export const authAPI = {
  login: async (formData) => {
    const response = await api.post('/auth/sign-in', formData)
    return response.data
  },
  
  register: async (userData) => {
    const response = await api.post('/auth/sign-up', userData)
    return response.data
  }
}

// Books API - matching your backend endpoints
export const booksAPI = {
  getAllBooks: async () => {
    const response = await api.get('/books')
    return { books: response.data }
  },
  
  getBookById: async (id) => {
    const response = await api.get(`/books/${id}`)
    return { book: response.data }
  },
  
  getUserBooks: async () => {
    const response = await api.get('/books/my-books')
    return { books: response.data }
  },
  
  createBook: async (bookData) => {
    const response = await api.post('/books', bookData)
    return response.data
  },
  
  updateBook: async (id, bookData) => {
    const response = await api.put(`/books/${id}`, bookData)
    return response.data
  },
  
  deleteBook: async (id) => {
    const response = await api.delete(`/books/${id}`)
    return response.data
  },
  
  getRecommendations: async (type = 'fantasy') => {
    const response = await api.get(`/books/recommendations/${type}`)
    return response.data
  },

  // Favorites API endpoints
  favoriteBook: async (bookId) => {
    const response = await api.post(`/books/${bookId}/favorite`)
    return response.data
  },

  unfavoriteBook: async (bookId) => {
    const response = await api.delete(`/books/${bookId}/favorite`)
    return response.data
  }
}

export default api
