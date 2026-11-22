// These thresholds are provisional until the product owner confirms them.
export const trophyLevels = [
  { id: 'bronze', name: 'تازه‌وارد', image: '/assets/trophies/bronze.png', requiredMedals: 0 },
  { id: 'silver', name: 'نوپا', image: '/assets/trophies/silver.png', requiredMedals: 10 },
  { id: 'purpleGold', name: 'حرفه‌ای', image: '/assets/trophies/purple-gold.png', requiredMedals: 50 },
  { id: 'ruby', name: 'افسانه‌ای', image: '/assets/trophies/ruby.png', requiredMedals: 100 },
  { id: 'diamond', name: 'استاد تمام', image: '/assets/trophies/diamond.png', requiredMedals: 200 },
  { id: 'emerald', name: 'پروفسور', image: '/assets/trophies/emerald.png', requiredMedals: 500 },
]

export const achievementMissions = [
  { id: 'daily-login', title: 'هر روز وارد شو', kind: 'loginDaily', target: 1, reward: 1, period: 'daily' },
  { id: 'login-3', title: '۳ روز پشت سر هم وارد شو', kind: 'loginStreak', target: 3, reward: 3, period: 'once' },
  { id: 'login-10', title: '۱۰ روز پشت سر هم وارد شو', kind: 'loginStreak', target: 10, reward: 5, period: 'once' },
  ...[1,2,3,5].map((lessons) => ({ id: `study-${lessons}`, title: `هر روز حداقل ${['','یک','دو','سه','','پنج'][lessons]} درس بخون، حداقل یک ساعت`, kind: 'studyDaily', target: lessons, minMinutes: 60, reward: [0,1,2,3,0,5][lessons], period: 'daily' })),
  { id: 'test-5', title: 'روزانه ۵ تست بزن', kind: 'testDaily', target: 5, reward: 2, period: 'daily' },
  { id: 'test-20', title: 'روزانه ۲۰ تست بزن', kind: 'testDaily', target: 20, reward: 5, period: 'daily' },
  { id: 'test-pending-10', title: 'روزانه ۵ تست بزن · پاداش ۱۰ مدال', kind: 'testDaily', target: 5, reward: 10, period: 'daily', needsConfirmation: true },
  { id: 'test-pending-20', title: 'روزانه ۵ تست بزن · پاداش ۲۰ مدال', kind: 'testDaily', target: 5, reward: 20, period: 'daily', needsConfirmation: true },
]
