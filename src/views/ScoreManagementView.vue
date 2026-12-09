<template>
  <div class="space-y-6">
    <!-- Header -->
    <div
      class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      style="animation: pageIn .4s cubic-bezier(.22,1,.36,1) both;"
    >
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="font-display text-2xl md:text-3xl font-semibold text-luxury-cream">Score Management</h2>
          <span
            v-if="auth.isAdmin"
            class="shrink-0 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-luxury-gold/15 text-luxury-gold border border-luxury-gold/25"
          >
            Admin
          </span>
          <span
            v-else
            class="shrink-0 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/25"
          >
            Staff
          </span>
        </div>
        <p class="text-luxury-warm-gray mt-1 text-sm">Create, edit and remove sheet music records.</p>
      </div>

      <button
        class="inline-flex items-center justify-center gap-2 gold-gradient text-luxury-black font-semibold px-4 py-2.5 rounded-xl transition-all duration-200 hover:opacity-90 hover:shadow-lg active:scale-[.98] w-full sm:w-auto"
        style="box-shadow: 0 4px 20px rgba(201,169,110,.2);"
        @click="openAdd"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
        </svg>
        Add Score
      </button>
    </div>

    <!-- Summary strip -->
    <div
      class="grid grid-cols-2 lg:grid-cols-4 gap-3"
      style="animation: pageIn .4s cubic-bezier(.22,1,.36,1) .06s both;"
    >
      <div
        v-for="tile in tiles"
        :key="tile.label"
        class="glass-panel rounded-xl px-4 py-3 flex items-center justify-between gap-2"
      >
        <div class="min-w-0">
          <p class="text-[11px] text-luxury-warm-gray font-medium tracking-widest uppercase truncate">{{ tile.label }}</p>
          <p class="font-display text-xl font-semibold mt-0.5" :class="tile.accent ? 'gradient-text' : 'text-luxury-cream'">
            {{ tile.value }}
          </p>
        </div>
        <span class="w-1.5 h-8 rounded-full shrink-0" :class="tile.bar"></span>
      </div>
    </div>

    <!-- Filters -->
    <div
      class="glass-panel rounded-xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3"
      style="animation: pageIn .4s cubic-bezier(.22,1,.36,1) .12s both;"
    >
      <div class="relative flex-1 min-w-0">
        <input
          v-model="store.searchQuery"
          type="search"
          placeholder="Search by title or composer..."
          aria-label="Search scores"
          class="w-full bg-luxury-slate/60 border border-white/8 rounded-xl pl-10 pr-4 py-2.5 text-sm text-luxury-cream placeholder-luxury-warm-gray/70 focus:outline-none focus:border-luxury-gold/40 focus:bg-luxury-slate/80 transition-all duration-200"
        />
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-luxury-warm-gray" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
        </svg>
      </div>

      <div class="grid w-full grid-cols-2 gap-3 sm:flex sm:w-auto">
        <select
          v-model="typeFilter"
          aria-label="Filter by type"
          class="w-full sm:w-auto bg-luxury-slate border border-white/5 rounded-xl px-3 py-2.5 text-sm text-luxury-cream focus:outline-none focus:border-luxury-gold/50 transition-all duration-200 cursor-pointer hover:border-white/15 [color-scheme:dark]"
        >
          <option value="all">All Types</option>
          <option value="hardcopy">Hardcopy</option>
          <option value="softcopy">Softcopy</option>
        </select>
        <select
          v-model="groupFilter"
          aria-label="Filter by group"
          class="w-full sm:w-auto bg-luxury-slate border border-white/5 rounded-xl px-3 py-2.5 text-sm text-luxury-cream focus:outline-none focus:border-luxury-gold/50 transition-all duration-200 cursor-pointer hover:border-white/15 [color-scheme:dark]"
        >
          <option value="all">All Groups</option>
          <option value="Orchestra">Orchestra</option>
          <option value="Choir">Choir</option>
        </select>
        <select
          v-model="statusFilter"
          aria-label="Filter by status"
          class="col-span-2 w-full sm:col-span-1 sm:w-auto bg-luxury-slate border border-white/5 rounded-xl px-3 py-2.5 text-sm text-luxury-cream focus:outline-none focus:border-luxury-gold/50 transition-all duration-200 cursor-pointer hover:border-white/15 [color-scheme:dark]"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="archived">Archived</option>
          <option value="on_loan">On Loan</option>
        </select>
      </div>

      <p class="text-xs text-luxury-warm-gray text-center sm:text-right whitespace-nowrap">
        <span class="text-luxury-gold font-medium">{{ filtered.length }}</span> shown
      </p>
    </div>

    <!-- Table (manage mode) -->
    <div style="animation: pageIn .4s cubic-bezier(.22,1,.36,1) .18s both;">
      <ScoreTable
        :scores="filtered"
        :loading="store.loading"
        manage
        :can-edit="canEditScore"
        @edit="openEdit"
        @delete="handleDelete"
      />
    </div>

    <!-- Form modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showForm" class="fixed inset-0 z-[60] overflow-y-auto">
          <div class="fixed inset-0 bg-black/70 backdrop-blur-sm" @click="closeForm"></div>

          <div class="relative flex min-h-full items-start sm:items-center justify-center p-4 sm:p-6">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="score-form-title"
              class="relative w-full max-w-lg sm:max-w-2xl glass-panel rounded-2xl p-5 sm:p-6 my-4 [color-scheme:dark]"
              style="box-shadow: 0 32px 64px rgba(0,0,0,.65), 0 0 0 1px rgba(255,255,255,.05);"
            >
              <!-- Modal header -->
              <div class="flex items-start justify-between gap-4 mb-5">
                <div>
                  <h3 id="score-form-title" class="font-display text-xl font-semibold text-luxury-cream">
                    {{ editingId ? 'Edit Score' : 'Add New Score' }}
                  </h3>
                  <p class="text-luxury-warm-gray text-sm mt-0.5">
                    {{ editingId ? 'Update the details of this record.' : 'Fill in the details to add a score.' }}
                  </p>
                </div>
                <button
                  class="p-2 -mr-1 rounded-lg text-luxury-warm-gray hover:text-luxury-cream hover:bg-white/5 transition-all duration-200 active:scale-90"
                  aria-label="Close dialog"
                  @click="closeForm"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M6 18L18 6M6 6l12 12"/>
                  </svg>
                </button>
              </div>

              <!-- Error -->
              <Transition name="err">
                <div
                  v-if="errorMsg"
                  class="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-2"
                >
                  <svg class="w-4 h-4 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
                  </svg>
                  <span>{{ errorMsg }}</span>
                </div>
              </Transition>

              <form class="space-y-4" @submit.prevent="save">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <!-- Title -->
                  <div class="sm:col-span-2">
                    <label :class="labelClass">Title <span class="text-luxury-gold">*</span></label>
                    <input ref="titleInput" v-model="form.title" type="text" :class="fieldClass" placeholder="e.g. Symphony No. 5" />
                  </div>

                  <!-- Composer -->
                  <div>
                    <label :class="labelClass">Composer <span class="text-luxury-gold">*</span></label>
                    <input v-model="form.composer" type="text" :class="fieldClass" placeholder="e.g. Ludwig van Beethoven" />
                  </div>

                  <!-- Arranger -->
                  <div>
                    <label :class="labelClass">Arranger</label>
                    <input v-model="form.arranger" type="text" :class="fieldClass" placeholder="Optional" />
                  </div>

                  <!-- Genre -->
                  <div class="sm:col-span-2">
                    <div class="flex items-center justify-between mb-1.5">
                      <label :class="labelClass" class="mb-0">
                        Genre <span v-if="form.type === 'softcopy'" class="text-luxury-gold">*</span>
                      </label>
                      <button
                        v-if="auth.isAdmin"
                        type="button"
                        class="inline-flex items-center gap-1 text-xs font-medium text-luxury-gold hover:text-luxury-gold-light transition-colors"
                        @click="showGenreManager = true"
                      >
                        Manage
                      </button>
                    </div>
                    <select v-model="form.genre" :class="fieldClass">
                      <option value="">
                        {{ form.type === 'softcopy' ? 'Select a genre' : 'Select a genre (optional)' }}
                      </option>
                      <option v-if="form.genre && !genresStore.genres.includes(form.genre)" :value="form.genre">
                        {{ form.genre }} (not in catalog)
                      </option>
                      <option v-for="genre in genresStore.genres" :key="genre" :value="genre">
                        {{ genre }}
                      </option>
                    </select>
                  </div>

                  <!-- Type -->
                  <div>
                    <label :class="labelClass">Type</label>
                    <select v-model="form.type" :class="fieldClass">
                      <option value="hardcopy">Hardcopy</option>
                      <option value="softcopy">Softcopy</option>
                    </select>
                  </div>

                  <!-- Group -->
                  <div>
                    <label :class="labelClass">Group</label>
                    <select v-model="form.group" :class="fieldClass">
                      <option value="Orchestra">Orchestra</option>
                      <option value="Choir">Choir</option>
                    </select>
                  </div>

                  <!-- Instruments (Orchestra only) -->
                  <div v-if="form.group === 'Orchestra'" class="sm:col-span-2">
                    <div class="flex items-center justify-between mb-1.5">
                      <label :class="labelClass" class="mb-0">Instruments</label>
                      <div class="flex items-center gap-3">
                        <button
                          v-if="auth.isAdmin"
                          type="button"
                          class="inline-flex items-center gap-1 text-xs font-medium text-luxury-gold hover:text-luxury-gold-light transition-colors"
                          @click="showInstrumentManager = true"
                        >
                          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"/>
                          </svg>
                          Manage
                        </button>
                        <button
                          v-if="form.instruments.length"
                          type="button"
                          class="text-xs text-luxury-warm-gray hover:text-red-400 transition-colors"
                          @click="clearInstruments"
                        >
                          Clear all
                        </button>
                      </div>
                    </div>
                    <p class="text-xs text-luxury-warm-gray mb-2">
                      {{ form.instruments.length }} selected · choose the instruments used in this piece
                    </p>
                    <div class="rounded-xl border border-white/8 bg-luxury-slate/30 p-3 space-y-3 max-h-64 overflow-y-auto">
                      <p
                        v-if="instrumentsStore.sections.length === 0"
                        class="text-xs text-luxury-warm-gray italic text-center py-2"
                      >
                        {{ instrumentsStore.loading ? 'Loading instruments…' : auth.isAdmin ? 'No instruments yet — use Manage to add or load defaults.' : 'No instruments configured yet.' }}
                      </p>
                      <div v-for="section in instrumentsStore.sections" :key="section.id">
                        <div class="flex items-center justify-between mb-1.5">
                          <span class="text-[11px] font-semibold tracking-widest uppercase text-luxury-gold/80">{{ section.label }}</span>
                          <button
                            type="button"
                            class="text-[11px] text-luxury-warm-gray hover:text-luxury-cream transition-colors"
                            @click="toggleSection(section)"
                          >
                            {{ isSectionSelected(section) ? 'Clear' : 'Select all' }}
                          </button>
                        </div>
                        <div class="flex flex-wrap gap-1.5">
                          <button
                            v-for="inst in section.instruments"
                            :key="inst"
                            type="button"
                            :aria-pressed="form.instruments.includes(inst)"
                            class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs border transition-all duration-150 active:scale-95"
                            :class="form.instruments.includes(inst)
                              ? 'bg-luxury-gold/15 border-luxury-gold/40 text-luxury-gold'
                              : 'bg-white/[0.03] border-white/10 text-luxury-warm-gray hover:text-luxury-cream hover:border-white/20'"
                            @click="toggleInstrument(inst)"
                          >
                            <svg v-if="form.instruments.includes(inst)" class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/>
                            </svg>
                            {{ inst }}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Status -->
                  <div>
                    <label :class="labelClass">Status</label>
                    <select v-model="form.status" :class="fieldClass">
                      <option value="active">Active</option>
                      <option value="archived">Archived</option>
                      <option value="on_loan">On Loan</option>
                    </select>
                  </div>

                  <!-- Acquired date -->
                  <div>
                    <label :class="labelClass">Acquired Date</label>
                    <input v-model="form.acquiredDate" type="date" :class="fieldClass" />
                  </div>

                  <!-- Hardcopy fields -->
                  <template v-if="form.type === 'hardcopy'">
                    <div>
                      <label :class="labelClass">Location</label>
                      <input v-model="form.location" type="text" :class="fieldClass" placeholder="e.g. Shelf A-12" />
                    </div>
                    <div>
                      <label :class="labelClass">Condition</label>
                      <select v-model="form.condition" :class="fieldClass">
                        <option value="excellent">Excellent</option>
                        <option value="good">Good</option>
                        <option value="fair">Fair</option>
                        <option value="poor">Poor</option>
                      </select>
                    </div>
                  </template>

                  <!-- Softcopy fields -->
                  <template v-else>
                    <div>
                      <label :class="labelClass">File Format</label>
                      <select v-model="form.fileFormat" :class="fieldClass">
                        <option value="PDF">PDF</option>
                        <option value="SIB">SIB (Sibelius)</option>
                        <option value="MIDI">MIDI</option>
                        <option value="MusicXML">MusicXML</option>
                        <option value="JPG">JPG</option>
                      </select>
                    </div>
                    <div>
                      <label :class="labelClass">File Size</label>
                      <input v-model="form.fileSize" type="text" :class="fieldClass" placeholder="e.g. 2.4 MB" />
                    </div>

                    <!-- Google Drive upload -->
                    <div class="sm:col-span-2">
                      <label :class="labelClass">Google Drive Files</label>
                      <p class="text-xs text-luxury-warm-gray mb-2">Files are organized into Genre / Composer / Score folders.</p>
                      <div class="rounded-xl border border-dashed border-white/15 bg-luxury-slate/30 p-4">
                        <!-- Existing Drive file (no new selection) -->
                        <div v-if="form.driveFileName" class="flex items-center justify-between gap-3">
                          <div class="min-w-0 flex items-center gap-2.5">
                            <svg class="w-5 h-5 text-luxury-gold shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M13 10V3L4 14h7v7l9-11h-7z"/>
                            </svg>
                            <div class="min-w-0">
                              <p class="text-sm text-luxury-cream truncate">{{ form.driveFileName }}</p>
                              <a
                                v-if="form.driveWebViewLink"
                                :href="form.driveWebViewLink"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="text-xs text-luxury-gold hover:text-luxury-gold-light underline-offset-2 hover:underline"
                              >
                                Open in Google Drive
                              </a>
                              <a
                                v-if="form.driveFolderId && (auth.isAdmin || auth.isStaff)"
                                :href="getDriveFolderUrl(form.driveFolderId)"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="text-xs text-luxury-gold hover:text-luxury-gold-light underline-offset-2 hover:underline ml-3"
                              >
                                Open folder
                              </a>
                              <span v-if="!form.driveWebViewLink && !form.driveFolderId" class="text-xs text-luxury-warm-gray">Uploaded to Drive</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            :disabled="saving"
                            class="shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium border border-white/10 text-luxury-warm-gray hover:text-luxury-cream hover:bg-white/5 transition-all"
                            @click="triggerFilePicker"
                          >
                            Add files
                          </button>
                        </div>

                        <!-- Newly selected file -->
                        <div v-else-if="selectedFiles.length" class="flex items-center justify-between gap-3">
                          <div class="min-w-0 flex items-center gap-2.5">
                            <svg class="w-5 h-5 text-luxury-gold shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                            </svg>
                            <div class="min-w-0">
                              <p class="text-sm text-luxury-cream truncate">{{ selectedFiles[0].name }}</p>
                              <p class="text-xs text-luxury-warm-gray">{{ formatBytes(selectedFiles[0].size) }} · {{ selectedFiles.length }} file(s) queued</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            :disabled="saving"
                            class="shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium border border-white/10 text-luxury-warm-gray hover:text-red-400 hover:border-red-500/30 transition-all"
                            @click="removeSelectedFile(0)"
                          >
                            Remove
                          </button>
                        </div>

                        <!-- Empty state -->
                        <div v-else class="text-center py-1">
                          <button
                            type="button"
                            :disabled="saving"
                            class="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 text-sm font-medium text-luxury-cream hover:bg-white/5 hover:border-luxury-gold/30 transition-all"
                            @click="triggerFilePicker"
                          >
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/>
                            </svg>
                            Choose files
                          </button>
                          <p class="text-xs text-luxury-warm-gray mt-2">PDF or Sibelius (.sib) · max 25 MB per file</p>
                        </div>

                        <div v-if="form.driveFiles.length > 1" class="mt-2 space-y-1">
                          <a
                            v-for="(file, index) in form.driveFiles.slice(1)"
                            :key="file.id || index"
                            :href="file.webViewLink || undefined"
                            :target="file.webViewLink ? '_blank' : undefined"
                            :rel="file.webViewLink ? 'noopener noreferrer' : undefined"
                            class="block truncate text-xs text-luxury-gold hover:text-luxury-gold-light"
                          >
                            {{ file.name || 'Uploaded to Drive' }}
                          </a>
                        </div>

                        <div v-if="form.driveFileName && selectedFiles.length" class="mt-3 space-y-2">
                          <div
                            v-for="(file, index) in selectedFiles"
                            :key="`${file.name}-${file.lastModified}-${index}`"
                            class="flex items-center gap-2"
                          >
                            <span class="min-w-0 flex-1 truncate text-xs text-luxury-cream">
                              {{ file.name }} · {{ formatBytes(file.size) }}
                            </span>
                            <button
                              type="button"
                              :disabled="saving"
                              class="text-xs text-luxury-warm-gray hover:text-red-400 disabled:opacity-50"
                              @click="removeSelectedFile(index)"
                            >
                              Remove
                            </button>
                          </div>
                        </div>

                        <div v-if="selectedFiles.length > 1 && !form.driveFileName" class="mt-3 space-y-2">
                          <div
                            v-for="(file, index) in selectedFiles.slice(1)"
                            :key="`${file.name}-${file.lastModified}-${index}`"
                            class="flex items-center gap-2"
                          >
                            <span class="min-w-0 flex-1 truncate text-xs text-luxury-cream">
                              {{ file.name }} · {{ formatBytes(file.size) }}
                            </span>
                            <button
                              type="button"
                              :disabled="saving"
                              class="text-xs text-luxury-warm-gray hover:text-red-400 disabled:opacity-50"
                              @click="removeSelectedFile(index + 1)"
                            >
                              Remove
                            </button>
                          </div>
                        </div>

                        <button
                          v-if="selectedFiles.length && !form.driveFileName"
                          type="button"
                          :disabled="saving"
                          class="mt-2 text-xs font-medium text-luxury-gold hover:text-luxury-gold-light disabled:opacity-50"
                          @click="triggerFilePicker"
                        >
                          Add files
                        </button>

                        <input
                          ref="fileInput"
                          type="file"
                          accept=".pdf,.sib,application/pdf"
                          multiple
                          class="sr-only"
                          @change="onFilesSelected"
                        />
                      </div>

                      <!-- Upload progress -->
                      <div v-if="uploading" class="mt-2">
                        <div class="h-1.5 bg-luxury-slate rounded-full overflow-hidden">
                          <div class="h-full gold-gradient rounded-full transition-all duration-200" :style="{ width: uploadProgress + '%' }"></div>
                        </div>
                        <p class="text-xs text-luxury-warm-gray mt-1">
                          Uploading file {{ uploadingFileIndex }} of {{ uploadingFileCount }}… {{ uploadProgress }}%
                        </p>
                      </div>
                    </div>
                  </template>

                  <!-- Pages -->
                  <div>
                    <label :class="labelClass">Pages</label>
                    <input v-model.number="form.pages" type="number" min="1" :class="fieldClass" placeholder="1" />
                  </div>

                  <!-- Notes -->
                  <div class="sm:col-span-2">
                    <label :class="labelClass">Notes</label>
                    <textarea v-model="form.notes" rows="3" :class="[fieldClass, 'resize-y']" placeholder="Edition, condition notes, loan info..."></textarea>
                  </div>
                </div>

                <!-- Actions -->
                <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
                  <button
                    type="button"
                    :disabled="saving"
                    class="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-white/10 text-sm font-medium text-luxury-warm-gray hover:text-luxury-cream hover:bg-white/5 transition-all duration-200 active:scale-[.98] disabled:opacity-50 disabled:cursor-not-allowed"
                    @click="closeForm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    :disabled="saving"
                    class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl gold-gradient text-luxury-black text-sm font-semibold transition-all duration-200 hover:opacity-90 hover:shadow-lg active:scale-[.98] disabled:opacity-60 disabled:cursor-not-allowed"
                    style="box-shadow: 0 4px 20px rgba(201,169,110,.2);"
                  >
                    <svg v-if="saving" class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    {{ saving ? (uploading ? 'Uploading…' : 'Saving…') : (editingId ? 'Save Changes' : 'Add Score') }}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Instrument manager -->
    <InstrumentManager
      :open="showInstrumentManager"
      @close="showInstrumentManager = false"
      @renamed="handleInstrumentRenamed"
      @deleted="handleInstrumentDeleted"
      @reset="handleInstrumentsReset"
    />
    <GenreManager
      :open="showGenreManager"
      @close="showGenreManager = false"
      @renamed="handleGenreRenamed"
      @deleted="handleGenreDeleted"
    />

    <!-- Toast -->
    <Transition name="toast">
      <div
        v-if="toast"
        class="fixed bottom-4 left-4 right-4 z-[70] mx-auto max-w-[calc(100vw-2rem)] sm:bottom-5 sm:left-auto sm:right-5 sm:mx-0 sm:max-w-xs px-4 py-3 rounded-xl glass-panel border border-luxury-gold/25 text-sm text-luxury-cream flex items-center gap-2.5"
        style="box-shadow: 0 16px 40px rgba(0,0,0,.6);"
        role="status"
      >
        <svg class="w-4 h-4 text-luxury-gold shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
        {{ toast }}
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useScoresStore } from '@/stores/scores'
import { useInstrumentsStore } from '@/stores/instruments'
import { useGenresStore } from '@/stores/genres'
import { useAuthStore } from '@/stores/auth'
import ScoreTable from '@/components/ScoreTable.vue'
import InstrumentManager from '@/components/InstrumentManager.vue'
import GenreManager from '@/components/GenreManager.vue'
import { preloadDriveAuth, uploadFileToDrive, getFileExtension, validateDriveFile, getDriveFolderUrl } from '@/services/drive'

const store = useScoresStore()
const instrumentsStore = useInstrumentsStore()
const genresStore = useGenresStore()
const auth = useAuthStore()

const query        = computed(() => store.searchQuery)
const typeFilter   = ref('all')
const groupFilter  = ref('all')
const statusFilter = ref('all')

const showForm  = ref(false)
const showInstrumentManager = ref(false)
const showGenreManager = ref(false)
const editingId = ref(null)
const errorMsg  = ref('')
const titleInput = ref(null)
const toast      = ref('')
let toastTimer = null

// Google Drive upload state (softcopy only)
const fileInput      = ref(null)
const selectedFiles  = ref([])
const uploading      = ref(false)
const uploadProgress = ref(0)
const uploadingFileIndex = ref(0)
const uploadingFileCount = ref(0)
const saving         = ref(false)
const MAX_SCORE_FILES = 100

const labelClass = 'block text-xs font-medium text-luxury-warm-gray mb-1.5 tracking-wide uppercase'
const fieldClass = 'w-full bg-luxury-slate/60 border border-white/8 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-luxury-cream placeholder-luxury-warm-gray/50 focus:outline-none focus:border-luxury-gold/40 focus:bg-luxury-slate/80 transition-all duration-200'

function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return ''
  const units = ['B', 'KB', 'MB', 'GB']
  let value = bytes
  let i = 0
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024
    i++
  }
  return `${value.toFixed(value >= 10 || i === 0 ? 0 : 1)} ${units[i]}`
}

function emptyForm() {
  return {
    title: '', composer: '', arranger: '', genre: '', group: 'Orchestra', type: 'hardcopy', status: 'active',
    location: '', condition: 'good', fileFormat: 'PDF', fileSize: '',
    driveFileId: '', driveFileName: '', driveWebViewLink: '',
    driveFolderId: '',
    driveFiles: [],
    instruments: [],
    acquiredDate: '', pages: 1, notes: '',
  }
}
const form = reactive(emptyForm())

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return store.scores.filter((s) => {
    const matchesQuery  = !q || s.title.toLowerCase().includes(q) || s.composer.toLowerCase().includes(q)
    const matchesType   = typeFilter.value === 'all' || s.type === typeFilter.value
    const matchesGroup  = groupFilter.value === 'all' || s.group === groupFilter.value
    const matchesStatus = statusFilter.value === 'all' || s.status === statusFilter.value
    return matchesQuery && matchesType && matchesGroup && matchesStatus
  })
})

const tiles = computed(() => [
  { label: 'Total',    value: store.stats.total,    accent: true,  bar: 'bg-luxury-gold' },
  { label: 'Hardcopy', value: store.stats.hardcopy, accent: false, bar: 'bg-amber-400' },
  { label: 'Softcopy', value: store.stats.softcopy, accent: false, bar: 'bg-blue-400' },
  { label: 'On Loan',  value: store.stats.onLoan,   accent: false, bar: 'bg-orange-400' },
])

function openAdd() {
  Object.assign(form, emptyForm())
  editingId.value = null
  errorMsg.value = ''
  selectedFiles.value = []
  uploadProgress.value = 0
  showForm.value = true
  focusTitle()
}

function openEdit(score) {
  Object.assign(form, {
    title: score.title ?? '',
    composer: score.composer ?? '',
    arranger: score.arranger ?? '',
    genre: score.genre ?? '',
    group: score.group ?? 'Orchestra',
    type: score.type ?? 'hardcopy',
    status: score.status ?? 'active',
    location: score.location ?? '',
    condition: score.condition ?? 'good',
    fileFormat: score.fileFormat ?? 'PDF',
    fileSize: score.fileSize ?? '',
    driveFileId: score.driveFileId ?? '',
    driveFileName: score.driveFileName ?? '',
    driveWebViewLink: score.driveWebViewLink ?? '',
    driveFolderId: score.driveFolderId ?? '',
    driveFiles: Array.isArray(score.driveFiles) && score.driveFiles.length
      ? score.driveFiles.map((file) => ({ ...file }))
      : score.driveFileId || score.driveFileName || score.driveWebViewLink
        ? [{
            id: score.driveFileId ?? '',
            name: score.driveFileName ?? '',
            webViewLink: score.driveWebViewLink ?? '',
          }]
        : [],
    instruments: Array.isArray(score.instruments) ? [...score.instruments] : [],
    acquiredDate: score.acquiredDate ?? '',
    pages: score.pages ?? 1,
    notes: score.notes ?? '',
  })
  editingId.value = score.id
  errorMsg.value = ''
  selectedFiles.value = []
  uploadProgress.value = 0
  showForm.value = true
  focusTitle()
}

async function focusTitle() {
  await nextTick()
  titleInput.value?.focus()
}

function closeForm() {
  showForm.value = false
  editingId.value = null
  errorMsg.value = ''
  selectedFiles.value = []
  uploadProgress.value = 0
  if (fileInput.value) fileInput.value.value = ''
}

function onFilesSelected(event) {
  const files = Array.from(event.target.files ?? [])
  errorMsg.value = ''
  if (!files.length) return

  try {
    if (form.driveFiles.length + selectedFiles.value.length + files.length > MAX_SCORE_FILES) {
      throw new Error(`A score can have at most ${MAX_SCORE_FILES} uploaded files.`)
    }
    files.forEach(validateDriveFile)
    selectedFiles.value = [...selectedFiles.value, ...files]
    form.fileFormat = getFileExtension(files[0].name) === 'pdf' ? 'PDF' : 'SIB'
    form.fileSize = formatBytes(selectedFiles.value.reduce((total, file) => total + file.size, 0))
    preloadDriveAuth()
  } catch (err) {
    errorMsg.value = err.message
  } finally {
    event.target.value = ''
  }
}

function removeSelectedFile(index) {
  selectedFiles.value = selectedFiles.value.filter((_, fileIndex) => fileIndex !== index)
  uploadProgress.value = 0
}

function triggerFilePicker() {
  fileInput.value?.click()
}

function toggleInstrument(name) {
  const set = new Set(form.instruments)
  if (set.has(name)) set.delete(name)
  else set.add(name)
  form.instruments = [...set]
}

function isSectionSelected(section) {
  return section.instruments.every((name) => form.instruments.includes(name))
}

function toggleSection(section) {
  const allSelected = isSectionSelected(section)
  const set = new Set(form.instruments)
  section.instruments.forEach((name) => {
    if (allSelected) set.delete(name)
    else set.add(name)
  })
  form.instruments = [...set]
}

function clearInstruments() {
  form.instruments = []
}

async function save() {
  if (saving.value) return
  errorMsg.value = ''
  if (!form.title.trim() || !form.composer.trim()) {
    errorMsg.value = 'Title and composer are required.'
    return
  }
  if (form.type === 'softcopy' && !form.genre.trim()) {
    errorMsg.value = 'Genre is required for softcopy scores.'
    return
  }

  const payload = {
    title: form.title.trim(),
    composer: form.composer.trim(),
    arranger: form.arranger.trim(),
    genre: form.genre,
    group: form.group,
    type: form.type,
    status: form.status,
    acquiredDate: form.acquiredDate,
    pages: Number(form.pages) || 0,
    notes: form.notes.trim(),
  }

  if (form.group === 'Orchestra') {
    const available = new Set(instrumentsStore.allInstruments)
    payload.instruments = form.instruments.filter((name) => available.has(name))
  } else {
    payload.instruments = []
  }

  if (form.type === 'hardcopy') {
    payload.location = form.location.trim()
    payload.condition = form.condition
  } else {
    payload.fileFormat = form.fileFormat
    payload.fileSize = form.fileSize.trim()
    payload.driveFiles = form.driveFiles.map((file) => ({ ...file }))
    const primaryFile = payload.driveFiles[0]
    payload.driveFileId = primaryFile?.id || form.driveFileId || ''
    payload.driveFileName = primaryFile?.name || form.driveFileName || ''
    payload.driveWebViewLink = primaryFile?.webViewLink || form.driveWebViewLink || ''
    payload.driveFolderId = form.driveFolderId || ''
  }

  saving.value = true
  let didUpload = false
  let scoreSaveStarted = false
  try {
    if (form.type === 'softcopy' && selectedFiles.value.length) {
      const filesToUpload = [...selectedFiles.value]
      uploadingFileCount.value = filesToUpload.length
      uploading.value = true
      uploadProgress.value = 0
      try {
        for (let index = 0; index < filesToUpload.length; index += 1) {
          const file = filesToUpload[index]
          uploadingFileIndex.value = index + 1
          const info = await uploadFileToDrive(file, {
            genre: form.genre,
            composer: form.composer,
            scoreTitle: form.title,
            onProgress: (percent) => {
              uploadProgress.value = Math.round(((index + percent / 100) / filesToUpload.length) * 100)
            },
          })
          const uploadedFile = {
            id: info.id,
            name: info.name || file.name,
            webViewLink: info.webViewLink || '',
            size: info.size || String(file.size),
          }
          form.driveFiles = [...form.driveFiles, uploadedFile]
          selectedFiles.value = filesToUpload.slice(index + 1)

          const primaryFile = form.driveFiles[0]
          payload.driveFiles = form.driveFiles.map((item) => ({ ...item }))
          payload.driveFileId = primaryFile?.id || ''
          payload.driveFileName = primaryFile?.name || ''
          payload.driveWebViewLink = primaryFile?.webViewLink || ''
          payload.driveFolderId = info.folderId || form.driveFolderId || ''
          form.driveFileId = payload.driveFileId
          form.driveFileName = payload.driveFileName
          form.driveWebViewLink = payload.driveWebViewLink
          form.driveFolderId = payload.driveFolderId
          uploadProgress.value = Math.round(((index + 1) / filesToUpload.length) * 100)
          didUpload = true
        }
        if (fileInput.value) fileInput.value.value = ''
      } finally {
        uploading.value = false
      }
    }

    scoreSaveStarted = true
    if (editingId.value) {
      await store.updateScore(editingId.value, payload)
      showToast(didUpload ? 'Score updated & files uploaded' : 'Score updated')
    } else {
      await store.addScore(payload)
      showToast(didUpload ? 'Score added & files uploaded' : 'Score added')
    }
    closeForm()
  } catch (err) {
    const message = err?.message || 'Something went wrong while saving the score.'
    if (didUpload && scoreSaveStarted) {
      errorMsg.value = `Files uploaded to Google Drive, but the score could not be saved: ${message} You can retry without uploading the completed files again.`
    } else if (didUpload) {
      errorMsg.value = `Some files were uploaded to Google Drive, but another upload failed: ${message} Retry will continue with the remaining files.`
    } else {
      errorMsg.value = message
    }
  } finally {
    saving.value = false
    uploading.value = false
  }
}

async function handleDelete(id) {
  try {
    await store.deleteScore(id)
    showToast('Score deleted')
  } catch (err) {
    showToast(err?.message || 'Failed to delete score')
  }
}

function canEditScore(score) {
  if (auth.isAdmin) return true
  return auth.canContribute && score.createdBy === auth.user?.uid
}

function handleInstrumentRenamed({ oldName, newName }) {
  form.instruments = form.instruments.map((name) => (name === oldName ? newName : name))
}

function handleInstrumentDeleted({ name }) {
  form.instruments = form.instruments.filter((item) => item !== name)
}

function handleInstrumentsReset() {
  const available = new Set(instrumentsStore.allInstruments)
  form.instruments = form.instruments.filter((name) => available.has(name))
}

function handleGenreRenamed({ oldName, newName }) {
  if (form.genre === oldName) form.genre = newName
}

function handleGenreDeleted({ name }) {
  if (form.genre === name) form.genre = ''
}

function showToast(message) {
  toast.value = message
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.value = '' }, 2500)
}

function onKeydown(e) {
  if (e.key === 'Escape' && showForm.value && !showInstrumentManager.value && !showGenreManager.value) closeForm()
}

watch(showForm, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
})

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  preloadDriveAuth()
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
  clearTimeout(toastTimer)
})
</script>

<style scoped>
@keyframes pageIn {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}

.modal-enter-active { transition: opacity .2s ease; }
.modal-leave-active { transition: opacity .15s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-active > div > div { animation: popIn .25s cubic-bezier(.22,1,.36,1) both; }
.modal-leave-active > div > div { animation: popIn .15s ease reverse both; }

.toast-enter-active { transition: opacity .25s ease, transform .25s ease; }
.toast-leave-active { transition: opacity .18s ease, transform .18s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(10px); }

@keyframes popIn {
  from { opacity: 0; transform: translateY(12px) scale(.97); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}
</style>
