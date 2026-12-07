import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useScoresStore = defineStore('scores', () => {
  const scores = ref([
    {
      id: 1,
      title: 'Symphony No. 5 in C Minor',
      composer: 'Ludwig van Beethoven',
      group: 'Orchestra',
      type: 'hardcopy',
      status: 'archived',
      location: 'Shelf A-12',
      condition: 'good',
      acquiredDate: '2024-03-15',
      pages: 42,
      notes: 'Original 1808 Breitkopf edition',
      instruments: [
        'Piccolo', 'Flute', 'Oboe', 'Clarinet', 'Bassoon',
        'Horn', 'Trumpet', 'Trombone', 'Timpani',
        'Violin 1', 'Violin 2', 'Viola', 'Cello', 'Double Bass'
      ]
    },
    {
      id: 2,
      title: 'Clair de Lune',
      composer: 'Claude Debussy',
      group: 'Choir',
      type: 'softcopy',
      status: 'active',
      fileFormat: 'PDF',
      fileSize: '2.4 MB',
      acquiredDate: '2024-06-22',
      pages: 6,
      notes: 'Urtext edition'
    },
    {
      id: 3,
      title: 'The Four Seasons - Winter',
      composer: 'Antonio Vivaldi',
      group: 'Orchestra',
      type: 'hardcopy',
      status: 'on_loan',
      location: 'Shelf B-04',
      condition: 'fair',
      acquiredDate: '2023-11-08',
      pages: 18,
      notes: 'Loaned to Maria S. until March',
      instruments: ['Violin 1', 'Violin 2', 'Viola', 'Cello', 'Double Bass']
    },
    {
      id: 4,
      title: 'Nocturne Op. 9 No. 2',
      composer: 'Frédéric Chopin',
      group: 'Choir',
      type: 'softcopy',
      status: 'active',
      fileFormat: 'PDF',
      fileSize: '1.8 MB',
      acquiredDate: '2025-01-10',
      pages: 4,
      notes: 'Paderewski edition'
    },
    {
      id: 5,
      title: 'Brandenburg Concerto No. 3',
      composer: 'Johann Sebastian Bach',
      group: 'Orchestra',
      type: 'hardcopy',
      status: 'archived',
      location: 'Shelf C-08',
      condition: 'excellent',
      acquiredDate: '2022-09-30',
      pages: 28,
      notes: 'Facsimile edition',
      instruments: ['Violin 1', 'Violin 2', 'Viola', 'Cello', 'Double Bass']
    }
  ])

  const searchQuery = ref('')
  const filterType = ref('all')
  const filterStatus = ref('all')

  const filteredScores = computed(() => {
    return scores.value.filter(score => {
      const matchesSearch = 
        score.title.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
        score.composer.toLowerCase().includes(searchQuery.value.toLowerCase())
      const matchesType = filterType.value === 'all' || score.type === filterType.value
      const matchesStatus = filterStatus.value === 'all' || score.status === filterStatus.value
      return matchesSearch && matchesType && matchesStatus
    })
  })

  const hardcopyScores = computed(() => scores.value.filter(s => s.type === 'hardcopy'))
  const softcopyScores = computed(() => scores.value.filter(s => s.type === 'softcopy'))

  const stats = computed(() => ({
    total: scores.value.length,
    hardcopy: hardcopyScores.value.length,
    softcopy: softcopyScores.value.length,
    onLoan: scores.value.filter(s => s.status === 'on_loan').length
  }))

  function addScore(score) {
    const id = Math.max(...scores.value.map(s => s.id), 0) + 1
    scores.value.push({ ...score, id })
    return id
  }

  function updateScore(id, patch) {
    const index = scores.value.findIndex(s => s.id === id)
    if (index !== -1) {
      scores.value[index] = { ...scores.value[index], ...patch, id }
    }
  }

  function deleteScore(id) {
    scores.value = scores.value.filter(s => s.id !== id)
  }

  return {
    scores,
    searchQuery,
    filterType,
    filterStatus,
    filteredScores,
    hardcopyScores,
    softcopyScores,
    stats,
    addScore,
    updateScore,
    deleteScore
  }
})