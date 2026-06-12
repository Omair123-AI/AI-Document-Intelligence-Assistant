import axios from 'axios'

const API = axios.create({ baseURL: '/api' })

// Upload
export const uploadFile     = (file, onProgress) => {
  const form = new FormData()
  form.append('file', file)
  return API.post('/upload/', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: p => onProgress && onProgress(Math.round((p.loaded * 100) / p.total)),
  })
}
export const uploadMultiple = (files, onProgress) => {
  const form = new FormData()
  files.forEach(f => form.append('files', f))
  return API.post('/upload/multiple', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: p => onProgress && onProgress(Math.round((p.loaded * 100) / p.total)),
  })
}

// Chat
export const chatWithDoc   = (text, question, history = []) =>
  API.post('/chat/', { text, question, history })
export const autoGenerateQA = (text, num_questions = 5) =>
  API.post('/chat/auto-qa', { text, num_questions })

// Translation
export const translateText = (text, language) =>
  API.post('/translate/', { text, language })
export const getSupportedLangs = () =>
  API.get('/translate/languages')

// Search
export const searchDocs    = (query, top_k = 5) =>
  API.post('/search/', { query, top_k })
export const extractKeywords = (text, top_n = 20) =>
  API.post('/search/keywords', { text, top_n })

// Similarity
export const compareDocs   = (text_a, text_b) =>
  API.post('/similarity/compare', { text_a, text_b })

// Report
export const generateReport = (data) =>
  API.post('/report/generate', data)
export const getDownloadUrl = (filename) =>
  `/api/report/download/${filename}`

// Global stats (dashboard)
export const getStats = () =>
  API.get('/stats')
