// Links in the tools row of the footer. Each tool adds one line.
export interface ToolLink { hash: string; en: string; ar: string }

export const toolLinks: ToolLink[] = [
  { hash: '#/comfort', en: 'Comfort settings', ar: 'إعدادات الراحة' },
  { hash: '#/offline', en: 'Use offline', ar: 'الاستخدام دون إنترنت' },
  { hash: '#/privacy', en: 'Your data', ar: 'بياناتك' },
  { hash: '#/shelf', en: 'Product shelf', ar: 'رف المنتجات' },
  { hash: '#/pearls', en: 'Pearl rewards', ar: 'مكافآت اللؤلؤ' },
  { hash: '#/year', en: 'Year in beauty', ar: 'سنتكِ في الجمال' },
  { hash: '#/sessions', en: 'Salon classes', ar: 'دروس الصالون' },
  { hash: '#/manage', en: 'My session booking', ar: 'حجز الجلسة' },
  { hash: '#/desk', en: 'Team sign-in', ar: 'دخول الفريق' },
];
