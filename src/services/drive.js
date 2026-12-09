/**
 * Google Drive uploads for softcopy sheet music (PDF / Sibelius .sib).
 *
 * Authentication uses Google Identity Services (GIS) token flow, which is
 * separate from Firebase Auth and lets us request the Drive scope without
 * re-signing the user in. The access token is kept in memory only.
 *
 * Required environment variables (see .env):
 *   VITE_CLIENT_ID                          OAuth 2.0 Web Client ID
 *   VITE_GOOGLE_DRIVE_SOFTCOPY_FOLDER_ID    (optional) base folder for genre/composer/score folders
 *   VITE_GOOGLE_DRIVE_HARDCOPY_FOLDER_ID    (optional) fallback base folder ID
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
const DRIVE_FILES_URL = 'https://www.googleapis.com/drive/v3/files'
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

/** Public Google Drive URL for a folder. */
export function getDriveFolderUrl(folderId) {
  return `https://drive.google.com/drive/folders/${folderId}`
}

/** Resolve the parent folder ID of a Drive file (used for older scores). */
export async function getFolderIdForFile(fileId) {
  if (!fileId) return ''
  const token = await getDriveAccessToken()
  const params = new URLSearchParams({ fields: 'parents', supportsAllDrives: 'true' })
  const response = await fetch(`${DRIVE_FILES_URL}/${encodeURIComponent(fileId)}?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await readDriveResponse(response, 'looking up the file folder')
  return data?.parents?.[0] || ''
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

async function readDriveResponse(response, action) {
  let data
  try {
    data = await response.json()
  } catch {
    if (response.ok) throw new Error(`Google Drive returned an invalid response while ${action}.`)
    data = null
  }

  if (!response.ok) {
    const message = data?.error?.message || `Drive ${action} failed (HTTP ${response.status}).`
    if (response.status === 401) throw new Error('Google Drive authorization expired. Please try again.')
    if (response.status === 403) throw new Error(`You do not have permission to ${action} in this Drive folder.`)
    throw new Error(message)
  }
  return data
}

async function getOrCreateFolder(name, parentId, token) {
  const escapedName = name.replace(/\\/g, '\\\\').replace(/'/g, "\\'")
  const params = new URLSearchParams({
    q: `'${parentId}' in parents and name = '${escapedName}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`,
    fields: 'files(id,name)',
    pageSize: '1',
    supportsAllDrives: 'true',
    includeItemsFromAllDrives: 'true',
  })
  const searchResponse = await fetch(`${DRIVE_FILES_URL}?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  const searchResult = await readDriveResponse(searchResponse, 'searching for folders')
  const existingFolder = searchResult.files?.[0]
  if (existingFolder?.id) return existingFolder.id

  const createResponse = await fetch(`${DRIVE_FILES_URL}?supportsAllDrives=true&fields=id`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name,
      mimeType: 'application/vnd.google-apps.folder',
      parents: [parentId],
    }),
  })
  const createdFolder = await readDriveResponse(createResponse, 'creating a folder')
  if (!createdFolder?.id) throw new Error('Google Drive created a folder but returned no folder ID.')
  return createdFolder.id
}

/**
 * Upload a file under the Genre / Composer / Score folder hierarchy.
 * @param {File} file
 * @param {{ folderId?: string, genre: string, composer: string, scoreTitle: string, onProgress?: (percent: number) => void }} options
 * @returns {Promise<{ id: string, name: string, webViewLink?: string, webContentLink?: string, mimeType?: string, size?: string, folderId: string }>}
 */
export async function uploadFileToDrive(
  file,
  { folderId = SOFTCOPY_FOLDER_ID, genre, composer, scoreTitle, onProgress } = {},
) {
  validateDriveFile(file)
  const folderNames = [genre, composer, scoreTitle].map((name) => (name ?? '').trim())
  if (folderNames.some((name) => !name)) {
    throw new Error('Genre, composer and score title are required to organize the Drive upload.')
  }
  const token = await getDriveAccessToken()
  let parentId = folderId || 'root'
  for (const name of folderNames) {
    parentId = await getOrCreateFolder(name, parentId, token)
  }

  const metadata = {
    name: file.name,
    mimeType: guessMimeType(file),
    parents: [parentId],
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
          const result = JSON.parse(xhr.responseText)
          if (!result?.id) throw new Error('Google Drive returned an invalid upload response.')
          resolve({ ...result, folderId: parentId })
        } catch (err) {
          reject(err instanceof Error ? err : new Error('Google Drive returned an invalid upload response.'))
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
