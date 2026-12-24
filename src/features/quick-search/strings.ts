const en = {
  title: 'Quick search',
  label: 'Search services, stylists and looks',
  placeholder: 'Try “balayage”, “Rania” or “brows”',
  open: 'Search',
  close: 'Close',
  hint: 'Ctrl+K or Cmd+K opens search from any page.',
  prompt: 'Type to search, then use the arrow keys and Enter.',
  count: '{n} results. Use the arrow keys to choose.',
  none: 'Nothing matches “{q}”. Try a service, a stylist or a look.',
  kind: { service: 'Service', stylist: 'Stylist', look: 'Look' } as Record<'service' | 'stylist' | 'look', string>,
  list: 'Results',
};

export const strings: { en: typeof en; ar: typeof en } = {
  en,
  ar: {
    title: 'بحث سريع',
    label: 'ابحثي عن خدمة أو مصففة أو إطلالة',
    placeholder: 'جرّبي «بالياج» أو «رانيا» أو «حواجب»',
    open: 'بحث',
    close: 'إغلاق',
    hint: 'اضغطي Ctrl+K أو Cmd+K للبحث من أي صفحة.',
    prompt: 'اكتبي للبحث، ثم استخدمي مفاتيح الأسهم والإدخال.',
    count: 'النتائج: {n}. استخدمي مفاتيح الأسهم للاختيار.',
    none: 'لا شيء يطابق «{q}». جرّبي خدمة أو مصففة أو إطلالة.',
    kind: { service: 'خدمة', stylist: 'مصففة', look: 'إطلالة' } as Record<'service' | 'stylist' | 'look', string>,
    list: 'النتائج',
  },
};
