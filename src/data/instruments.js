/**
 * Orchestral instrument catalog, grouped by section.
 * Used by the admin score form to multi-select the instruments
 * required for a piece.
 */
export const INSTRUMENT_SECTIONS = [
  {
    id: 'woodwind',
    label: 'Woodwind',
    instruments: [
      'Piccolo',
      'Flute',
      'Oboe',
      'English Horn',
      'Clarinet',
      'Bass Clarinet',
      'Bassoon',
      'Contrabassoon',
    ],
  },
  {
    id: 'brass',
    label: 'Brass',
    instruments: [
      'Horn',
      'Trumpet',
      'Trombone',
      'Bass Trombone',
      'Tuba',
    ],
  },
  {
    id: 'percussion',
    label: 'Percussion',
    instruments: [
      'Timpani',
      'Snare Drum',
      'Bass Drum',
      'Cymbals',
      'Glockenspiel',
      'Xylophone',
      'Vibraphone',
      'Marimba',
      'Triangle',
      'Tambourine',
    ],
  },
  {
    id: 'strings',
    label: 'Strings',
    instruments: [
      'Violin 1',
      'Violin 2',
      'Viola',
      'Cello',
      'Double Bass',
      'Harp',
    ],
  },
]

/** Flat list of every valid instrument name. */
export const ALL_INSTRUMENTS = INSTRUMENT_SECTIONS.flatMap((section) => section.instruments)

/** Map of instrument name -> section label. */
export const INSTRUMENT_SECTION_BY_NAME = INSTRUMENT_SECTIONS.reduce((map, section) => {
  section.instruments.forEach((name) => { map[name] = section.label })
  return map
}, {})
