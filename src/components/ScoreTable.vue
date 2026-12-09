<template>
  <div class="glass-panel rounded-xl overflow-hidden" style="animation: scaleIn .4s cubic-bezier(.22,1,.36,1) both;">
    <!-- ── Mobile card list ───────────────────────────────────────────── -->
    <ul class="md:hidden divide-y divide-white/5">
      <li
        v-for="(score, index) in scores"
        :key="score.id"
        class="p-4"
        style="animation: rowIn .35s cubic-bezier(.22,1,.36,1) both;"
        :style="{ animationDelay: index * 50 + 'ms' }"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="text-sm font-semibold text-luxury-cream break-words">{{ score.title }}</p>
            <p class="text-sm text-luxury-warm-gray break-words mt-0.5">{{ score.composer }}</p>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button
              v-if="canOpenFolder && hasDriveFolder(score)"
              class="p-2 rounded-lg text-luxury-warm-gray hover:text-luxury-gold hover:bg-luxury-gold/10 transition-all duration-200 active:scale-90 disabled:opacity-60"
              :disabled="folderLoadingId === score.id"
              title="Open Drive folder"
              :aria-label="`Open Google Drive folder for ${score.title}`"
              @click="openScoreFolder(score)"
            >
              <svg v-if="folderLoadingId === score.id" class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
              <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"/>
              </svg>
            </button>
            <button
              v-if="canEditScore(score)"
              class="p-2 rounded-lg text-luxury-warm-gray hover:text-luxury-gold hover:bg-luxury-gold/10 transition-all duration-200 active:scale-90"
              :aria-label="`Edit ${score.title}`"
              @click="emit('edit', score)"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
              </svg>
            </button>
            <button
              v-if="auth.isAdmin"
              class="p-2 rounded-lg text-luxury-warm-gray hover:text-red-400 hover:bg-red-400/10 transition-all duration-200 active:scale-90"
              :class="{ 'text-red-400 bg-red-400/10 scale-110': confirmingId === score.id }"
              :aria-label="confirmingId === score.id ? 'Confirm delete' : `Delete ${score.title}`"
              @click="handleDelete(score.id)"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
              </svg>
            </button>
          </div>
        </div>

        <div class="mt-3 flex flex-wrap items-center gap-2">
          <ScoreTypeBadge :type="score.type" />
          <span
            v-if="score.group"
            class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border"
            :class="groupClass(score.group)"
          >
            {{ score.group }}
          </span>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border" :class="statusClass(score.status)">
            <span class="w-1.5 h-1.5 rounded-full" :class="statusDot(score.status)"></span>
            {{ statusLabel(score.status) }}
          </span>
          <span class="inline-flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 text-xs text-luxury-warm-gray">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z"/>
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
            </svg>
            {{ score.type === 'hardcopy' ? score.location : score.fileFormat }}
          </span>
          <span class="inline-flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 text-xs text-luxury-warm-gray">
            {{ score.pages }} pages
          </span>
          <a
            v-for="(file, fileIndex) in driveFilesFor(score)"
            :key="file.id || fileIndex"
            :href="file.webViewLink"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1 rounded-full bg-luxury-gold/10 text-luxury-gold border border-luxury-gold/20 px-2.5 py-1 text-xs font-medium hover:bg-luxury-gold/15 transition-colors"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M13 10V3L4 14h7v7l9-11h-7z"/>
            </svg>
            {{ file.name || `Drive ${fileIndex + 1}` }}
          </a>
        </div>
      </li>

      <li v-if="loading && scores.length === 0" class="px-5 py-14 text-center">
        <svg class="w-7 h-7 text-luxury-gold/60 mx-auto mb-3 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
        </svg>
        <p class="text-sm text-luxury-warm-gray">Loading scores…</p>
      </li>

      <li v-else-if="scores.length === 0" class="px-5 py-14 text-center">
        <svg class="w-10 h-10 text-luxury-warm-gray/30 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/>
        </svg>
        <p class="text-sm text-luxury-warm-gray">No scores found matching your criteria.</p>
      </li>
    </ul>

    <!-- ── Desktop table ──────────────────────────────────────────────── -->
    <div class="hidden md:block overflow-x-auto">
      <table class="w-full">
        <thead>
          <tr class="border-b border-white/5">
            <th class="text-left px-5 py-4 text-xs font-semibold text-luxury-warm-gray uppercase tracking-wider">Title</th>
            <th class="text-left px-5 py-4 text-xs font-semibold text-luxury-warm-gray uppercase tracking-wider">Composer</th>
            <th class="text-left px-5 py-4 text-xs font-semibold text-luxury-warm-gray uppercase tracking-wider">Type</th>
            <th class="text-left px-5 py-4 text-xs font-semibold text-luxury-warm-gray uppercase tracking-wider">Group</th>
            <th class="text-left px-5 py-4 text-xs font-semibold text-luxury-warm-gray uppercase tracking-wider hidden lg:table-cell">Status</th>
            <th class="text-left px-5 py-4 text-xs font-semibold text-luxury-warm-gray uppercase tracking-wider hidden lg:table-cell">Location / Format</th>
            <th class="text-left px-5 py-4 text-xs font-semibold text-luxury-warm-gray uppercase tracking-wider hidden xl:table-cell">Pages</th>
            <th class="text-right px-5 py-4 text-xs font-semibold text-luxury-warm-gray uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-white/5">
          <tr
            v-for="(score, index) in scores"
            :key="score.id"
            class="group relative transition-all duration-200 hover:bg-white/[0.03]"
            style="animation: rowIn .35s cubic-bezier(.22,1,.36,1) both;"
            :style="{ animationDelay: index * 50 + 'ms' }"
          >
            <!-- Hover left accent -->
            <td class="px-5 py-4 relative">
              <div class="absolute left-0 top-0 bottom-0 w-0 group-hover:w-0.5 bg-luxury-gold/60 transition-all duration-200 rounded-r"></div>
              <p class="text-sm font-medium text-luxury-cream group-hover:text-luxury-gold-light transition-colors duration-200">
                {{ score.title }}
              </p>
            </td>
            <td class="px-5 py-4">
              <p class="text-sm text-luxury-warm-gray">{{ score.composer }}</p>
            </td>
            <td class="px-5 py-4">
              <ScoreTypeBadge :type="score.type" />
            </td>
            <td class="px-5 py-4">
              <span
                v-if="score.group"
                class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border"
                :class="groupClass(score.group)"
              >
                {{ score.group }}
              </span>
              <span v-else class="text-sm text-luxury-warm-gray/50">—</span>
            </td>
            <td class="px-5 py-4 hidden lg:table-cell">
              <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border" :class="statusClass(score.status)">
                <span class="w-1.5 h-1.5 rounded-full" :class="statusDot(score.status)"></span>
                {{ statusLabel(score.status) }}
              </span>
            </td>
            <td class="px-5 py-4 hidden lg:table-cell">
              <p class="text-sm text-luxury-warm-gray">
                {{ score.type === 'hardcopy' ? score.location : score.fileFormat }}
              </p>
              <a
                v-if="score.driveWebViewLink"
                :href="score.driveWebViewLink"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1 text-xs text-luxury-gold hover:text-luxury-gold-light mt-0.5"
              >
                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M13 10V3L4 14h7v7l9-11h-7z"/>
                </svg>
                Open file
              </a>
              <a
                v-for="(file, fileIndex) in driveFilesFor(score).slice(1)"
                :key="file.id || fileIndex"
                :href="file.webViewLink"
                target="_blank"
                rel="noopener noreferrer"
                class="flex items-center gap-1 text-xs text-luxury-gold hover:text-luxury-gold-light mt-0.5"
              >
                <span class="truncate">{{ file.name || `Open file ${fileIndex + 2}` }}</span>
              </a>
            </td>
            <td class="px-5 py-4 hidden xl:table-cell">
              <p class="text-sm text-luxury-warm-gray">{{ score.pages }}</p>
            </td>
            <td class="px-5 py-4 text-right">
              <div class="flex items-center justify-end gap-1">
                <button
                  v-if="canOpenFolder && hasDriveFolder(score)"
                  class="p-2 rounded-lg text-luxury-warm-gray hover:text-luxury-gold hover:bg-luxury-gold/10 transition-all duration-200 active:scale-90 disabled:opacity-60"
                  :disabled="folderLoadingId === score.id"
                  title="Open Drive folder"
                  :aria-label="`Open Google Drive folder for ${score.title}`"
                  @click="openScoreFolder(score)"
                >
                  <svg v-if="folderLoadingId === score.id" class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"/>
                  </svg>
                </button>
                <button
                  v-if="canEditScore(score)"
                  class="p-2 rounded-lg text-luxury-warm-gray hover:text-luxury-gold hover:bg-luxury-gold/10 transition-all duration-200 active:scale-90"
                  title="Edit"
                  :aria-label="`Edit ${score.title}`"
                  @click="emit('edit', score)"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                  </svg>
                </button>
                <button
                  v-if="auth.isAdmin"
                  class="p-2 rounded-lg text-luxury-warm-gray hover:text-red-400 hover:bg-red-400/10 transition-all duration-200 active:scale-90"
                  :class="{ 'scale-110 text-red-400 bg-red-400/10': confirmingId === score.id }"
                  :title="confirmingId === score.id ? 'Click again to confirm' : 'Delete'"
                  :aria-label="confirmingId === score.id ? 'Confirm delete' : `Delete ${score.title}`"
                  @click="handleDelete(score.id)"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                  </svg>
                </button>
              </div>
            </td>
          </tr>

          <tr v-if="loading && scores.length === 0">
            <td colspan="8" class="px-5 py-16 text-center">
              <svg class="w-7 h-7 text-luxury-gold/60 mx-auto mb-3 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
              <p class="text-sm text-luxury-warm-gray">Loading scores…</p>
            </td>
          </tr>

          <tr v-else-if="scores.length === 0">
            <td colspan="8" class="px-5 py-16 text-center">
              <div style="animation: scaleIn .4s ease both;">
                <svg class="w-10 h-10 text-luxury-warm-gray/30 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/>
                </svg>
                <p class="text-sm text-luxury-warm-gray">No scores found matching your criteria.</p>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import ScoreTypeBadge from './ScoreTypeBadge.vue'
import { useAuthStore } from '@/stores/auth'
import { getDriveFolderUrl, getFolderIdForFile } from '@/services/drive'

const props = defineProps({
  scores: { type: Array, required: true },
  manage: { type: Boolean, default: false },
  canEdit: { type: Function, default: null },
  loading: { type: Boolean, default: false },
})

const emit = defineEmits(['delete', 'edit'])

const auth = useAuthStore()

const confirmingId = ref(null)
const folderLoadingId = ref(null)
let confirmTimer = null

const canOpenFolder = computed(() => auth.isAdmin || auth.isStaff)

const STATUS = {
  active:   { label: 'Active',   cls: 'bg-green-500/10 text-green-400 border-green-500/20',  dot: 'bg-green-400' },
  archived: { label: 'Archived', cls: 'bg-white/5 text-luxury-warm-gray border-white/10',     dot: 'bg-luxury-warm-gray' },
  on_loan:  { label: 'On Loan',  cls: 'bg-orange-500/10 text-orange-400 border-orange-500/20', dot: 'bg-orange-400' },
}

function statusLabel(status) { return STATUS[status]?.label ?? status }
function statusClass(status) { return STATUS[status]?.cls ?? STATUS.archived.cls }
function statusDot(status)   { return STATUS[status]?.dot ?? STATUS.archived.dot }

function canEditScore(score) {
  if (props.canEdit) return props.canEdit(score)
  return props.manage
}

const GROUP_CLASS = {
  Orchestra: 'bg-luxury-gold/10 text-luxury-gold border-luxury-gold/20',
  Choir:     'bg-violet-500/10 text-violet-300 border-violet-500/20',
}
function groupClass(group) { return GROUP_CLASS[group] ?? 'bg-white/5 text-luxury-warm-gray border-white/10' }

function driveFilesFor(score) {
  if (Array.isArray(score.driveFiles) && score.driveFiles.length) {
    return score.driveFiles.filter((file) => file?.webViewLink)
  }
  return score.driveWebViewLink
    ? [{ id: score.driveFileId, name: score.driveFileName, webViewLink: score.driveWebViewLink }]
    : []
}

function hasDriveFolder(score) {
  return Boolean(score.driveFolderId) || driveFilesFor(score).length > 0
}

async function openScoreFolder(score) {
  if (!canOpenFolder.value) return
  if (score.driveFolderId) {
    window.open(getDriveFolderUrl(score.driveFolderId), '_blank', 'noopener')
    return
  }
  const fileId = driveFilesFor(score)[0]?.id
  if (!fileId) return
  const win = window.open('about:blank', '_blank')
  folderLoadingId.value = score.id
  try {
    const folderId = await getFolderIdForFile(fileId)
    if (folderId) {
      const url = getDriveFolderUrl(folderId)
      if (win) win.location.href = url
      else window.open(url, '_blank', 'noopener')
    } else if (win) {
      win.close()
    }
  } catch (err) {
    if (win) win.close()
    console.error('Unable to open the score Drive folder:', err)
  } finally {
    folderLoadingId.value = null
  }
}

function handleDelete(id) {
  if (confirmingId.value === id) {
    emit('delete', id)
    confirmingId.value = null
    clearTimeout(confirmTimer)
  } else {
    confirmingId.value = id
    clearTimeout(confirmTimer)
    confirmTimer = setTimeout(() => { confirmingId.value = null }, 2000)
  }
}
</script>
