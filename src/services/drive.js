/**
 * Google Drive uploads for softcopy sheet music (PDF / Sibelius .sib).
 *
 * Authentication uses Google Identity Services (GIS) token flow, which is
 * separate from Firebase Auth and lets us request the Drive scope without
 * re-signing the user in. The access token is kept in memory only.
 *
 * Required environment variables (see .env):
 *   VITE_CLIENT_ID                          OAuth 2.0 Web Client ID
 *   VITE_GOOGLE_DRIVE_SOFTCOPY_FOLDER_ID    (optional) target folder ID
 *   VITE_GOOGLE_DRIVE_HARDCOPY_FOLDER_ID    (optional) fallback folder ID
 *   VITE_GOOGLE_DRIVE_SCOPE                 (optional) override OAuth scope
 */

const CLIENT_ID = import.meta.env.VITE_CLIENT_ID

const DRIVE_SCOPE =
  import.meta.env.VITE_GOOGLE_DRIVE_SCOPE || 'https://www.googleapis.com/auth/drive'

const SOFTCOPY_FOLDER_ID =
  import.meta.env.VITE_GOOGLE_DRIVE_SOFTCOPY_FOLDER_ID ||
  import.meta.env.VITE_GOOGLE_DRIVE_HARDCOPY_FOLDER_ID ||
  ''

const GIS_SRC = 'https://accounts.google.com/gsi/client'
const UPLOAD_URL =
  'https://www.googleapis.com/upload/drive/v3/files' +
  '?uploadType=multipart&supportsAllDrives=true' +
  '&fields=id,name,mimeType,size,webViewLink,webContentLink'

const ALLOWED_EXTENSIONS = ['pdf', 'sib']
const MAX_FILE_BYTES = 25 * 1024 * 1024 // 25 MB

let gisPromise = null
let accessToken = null
let tokenExpiresAt = 0

function loadGis() {
  if (window.google?.accounts?.oauth2) return Promise.resolve()
  if (gisPromise) return gisPromise

  gisPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${GIS_SRC}"]`)
    if (existing) {
      existing.addEventListener('load', () => resolve())
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Identity Services')))
      return
    }
    const script = document.createElement('script')
    script.src = GIS_SRC
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Failed to load Google Identity Services'))
    document.head.appendChild(script)
  })

  return gisPromise
}

/** Preload the GIS script so the consent popup opens on the first user gesture. */
export function preloadDriveAuth() {
  return loadGis().catch(() => {})
}

export function getFileExtension(name = '') {
  return name.split('.').pop()?.toLowerCase() || ''
}

export function validateDriveFile(file) {
  const ext = getFileExtension(file.name)
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    throw new Error('Only PDF (.pdf) and Sibelius (.sib) files are allowed.')
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error('File is too large. The maximum size is 25 MB.')
  }
}

function guessMimeType(file) {
  if (file.type) return file.type
  const ext = getFileExtension(file.name)
  if (ext === 'pdf') return 'application/pdf'
  if (ext === 'sib') return 'application/octet-stream'
  return 'application/octet-stream'
}

/**
 * Obtain (and cache) an OAuth access token with the Drive scope.
 * Resolves an existing token when it is still valid.
 */
export async function getDriveAccessToken() {
  if (accessToken && Date.now() < tokenExpiresAt) return accessToken
  if (!CLIENT_ID) {
    throw new Error('Missing VITE_CLIENT_ID. Configure a Google OAuth client ID to use Drive uploads.')
  }

  await loadGis()

  return new Promise((resolve, reject) => {
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: DRIVE_SCOPE,
      callback: (response) => {
        if (response.error) {
          reject(new Error(response.error_description || response.error))
          return
        }
        accessToken = response.access_token
        const lifetime = Number(response.expires_in || 3600)
        tokenExpiresAt = Date.now() + (lifetime - 60) * 1000
        resolve(accessToken)
      },
      error_callback: (error) => {
        reject(new Error(error?.message || 'Google Drive authorization was cancelled.'))
      },
    })
    client.requestAccessToken({ prompt: '' })
  })
}

function buildMultipartBody(file, metadata, boundary) {
  const parts = [
    `--${boundary}\r\n`,
    'Content-Type: application/json; charset=UTF-8\r\n\r\n',
    JSON.stringify(metadata),
    '\r\n',
    `--${boundary}\r\n`,
    `Content-Type: ${metadata.mimeType}\r\n\r\n`,
    file,
    '\r\n',
    `--${boundary}--`,
  ]
  return new Blob(parts, { type: `multipart/related; boundary=${boundary}` })
}

/**
 * Upload a file to the configured Drive folder.
 * @param {File} file
 * @param {{ folderId?: string, onProgress?: (percent: number) => void }} options
 * @returns {Promise<{ id: string, name: string, webViewLink?: string, webContentLink?: string, mimeType?: string, size?: string }>}
 */
export async function uploadFileToDrive(file, { folderId = SOFTCOPY_FOLDER_ID, onProgress } = {}) {
  validateDriveFile(file)
  const token = await getDriveAccessToken()

  const metadata = {
    name: file.name,
    mimeType: guessMimeType(file),
    ...(folderId ? { parents: [folderId] } : {}),
  }

  const boundary = `resonanz-${Date.now()}-${Math.random().toString(36).slice(2)}`
  const body = buildMultipartBody(file, metadata, boundary)

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', UPLOAD_URL)
    xhr.setRequestHeader('Authorization', `Bearer ${token}`)

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100))
      }
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          resolve(JSON.parse(xhr.responseText))
        } catch {
          resolve({})
        }
        return
      }
      let message = `Drive upload failed (HTTP ${xhr.status}).`
      try {
        const parsed = JSON.parse(xhr.responseText)
        if (parsed?.error?.message) message = parsed.error.message
      } catch {
        /* ignore parse errors */
      }
      if (xhr.status === 401) message = 'Google Drive authorization expired. Please try again.'
      if (xhr.status === 403) message = 'You do not have permission to upload to this Drive folder.'
      reject(new Error(message))
    }

    xhr.onerror = () => reject(new Error('Network error while uploading to Google Drive.'))
    xhr.send(body)
  })
}
