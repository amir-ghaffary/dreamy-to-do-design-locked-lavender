import { readStore, writeStore } from '../utils/storageUtils.js'

export const THEME_STORAGE_KEY = 'dreamy_theme'
export const DEFAULT_THEME_ID = 'lavender'

// colors: [background, accent, secondary] — used for the picker swatches.
// themeColor mirrors --midnight in src/styles/variables.css and is applied
// to the <meta name="theme-color"> tag.
export const THEMES = [
  {
    id: 'lavender',
    name: 'لاوندر مهتابی',
    description: 'تم اصلی و همیشگی برنامه',
    colors: ['#171329', '#c7a0f4', '#f49bd4'],
    themeColor: '#171329',
  },
  {
    id: 'sky',
    name: 'آبی آسمانی',
    description: 'آرام و روشن، مثل آسمان صاف',
    colors: ['#132729', '#a0d4f4', '#b49bf4'],
    themeColor: '#132729',
  },
  {
    id: 'mint',
    name: 'سبز نعنایی',
    description: 'تازه و خنک، مثل برگ نعنا',
    colors: ['#132919', '#a0f4ce', '#9bcdf4'],
    themeColor: '#132919',
  },
  {
    id: 'sunset',
    name: 'غروب هلویی',
    description: 'گرم و لطیف، مثل نور غروب',
    colors: ['#291318', '#f4a4a0', '#f4ef9b'],
    themeColor: '#291318',
  },
  {
    id: 'rose',
    name: 'رز صورتی',
    description: 'رمانتیک و ملایم، مثل گل رز',
    colors: ['#281329', '#f4a0e2', '#f4a59b'],
    themeColor: '#281329',
  },
]

export function getTheme(themeId) {
  return THEMES.find((theme) => theme.id === themeId) || THEMES[0]
}

export function getStoredThemeId() {
  const stored = readStore(THEME_STORAGE_KEY, DEFAULT_THEME_ID)
  return getTheme(stored).id
}

export function applyTheme(themeId) {
  const theme = getTheme(themeId)
  document.documentElement.dataset.theme = theme.id
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', theme.themeColor)
  return theme
}

export function setTheme(themeId) {
  const theme = applyTheme(themeId)
  writeStore(THEME_STORAGE_KEY, theme.id)
  return theme
}
