import type { DemoMeta } from '../types';

export const meta: DemoMeta = {
  slug: 'lulwa-beauty',
  domain: 'lulwabeauty.jo',
  name: { en: 'Lulwa Beauty Lounge', ar: 'لؤلؤة بيوتي لاونج' },
  type: { en: 'Women’s beauty salon', ar: 'صالون تجميل نسائي' },
  tagline: {
    en: 'Hair, colour, nails, brows and bridal in Sweifieh — your whole look in one booking.',
    ar: 'شعر وصبغة وأظافر وحواجب وعرائس في الصويفية — إطلالتك كاملة بحجز واحد.',
  },
  brief: {
    en: 'Bookings arrived as Instagram DMs and voice notes. Clients never knew how long a combination would take or what it would cost, stylists’ calendars clashed, and bridal inquiries were scattered across chats.',
    ar: 'كانت الحجوزات تصل كرسائل إنستغرام ورسائل صوتية. العميلات لا يعرفن كم ستستغرق الخدمات معاً ولا كم ستكلّف، ومواعيد المصففات تتضارب، واستفسارات العرائس ضائعة بين المحادثات.',
  },
  solution: {
    en: 'A soft, bilingual site built around a service-basket booking builder: add services with length-based prices, see the running time and total, pick a stylist who actually offers them, and choose only from slots long enough to fit — plus a live gift card designer and a bridal inquiry flow.',
    ar: 'موقع ناعم بلغتين مبني حول سلّة خدمات للحجز: أضيفي الخدمات بأسعار حسب طول الشعر، وتابعي المدة والمجموع مباشرة، واختاري مصففة تقدّم هذه الخدمات فعلاً، ومن مواعيد تتّسع لها فقط — مع مصمّم بطاقات هدايا حيّ ونموذج استفسار للعرائس.',
  },
  features: {
    en: [
      'Service basket with live time & price totals',
      'Hair-length variants that change price and duration',
      'Stylist matching by specialty, or “any available”',
      'Time slots computed to fit the whole basket',
      'Digital gift card designer with live preview',
      'Bridal packages and inquiry form',
      'Hair and skin quiz that builds a ready service basket',
      'Shade studio: try hair and nail colours on an illustrated look',
      'Bridal package comparison with a countdown plan to the wedding day',
      'Aftercare routine per service with day-by-day reminders',
      'Look board: save looks with notes for your stylist, and print it',
      'Patch-test check: warns when colour or lashes need one first',
      'Group visit planner: friends, services, parallel stylists, finish time',
    ],
    ar: [
      'سلّة خدمات مع مجموع حيّ للوقت والسعر',
      'خيارات طول الشعر تغيّر السعر والمدة',
      'اختيار المصففة حسب الاختصاص أو «أي مصففة متاحة»',
      'مواعيد محسوبة لتتّسع للسلّة كاملة',
      'مصمّم بطاقات هدايا رقمية بمعاينة حيّة',
      'باقات العرائس ونموذج استفسار',
      'اختبار للشعر والبشرة يكوّن سلّة خدمات جاهزة',
      'استوديو الألوان: جرّبي صبغة الشعر والأظافر على إطلالة مرسومة',
      'مقارنة باقات العروس مع خطة عدّ تنازلي حتى يوم العرس',
      'روتين عناية بعد كل خدمة مع تذكيرات يوماً بيوم',
      'لوحة إطلالات: احفظي الإطلالات مع ملاحظات للمصففة، واطبعيها',
      'فحص اختبار الحساسية: ينبّه إلى الاختبار قبل الصبغة أو الرموش',
      'مخطط الزيارة الجماعية: الصديقات والخدمات والمصففات معاً ووقت الانتهاء',
    ],
  },
  views: ['', 'services', 'team', 'gift', 'book', 'my', 'care', 'board', 'group'],
  pages: {
    en: ['Home', 'Services & bridal', 'Team', 'Gift cards', 'Book', 'My bookings', 'Aftercare', 'Look board', 'Group visit'],
    ar: ['الرئيسية', 'الخدمات والعرائس', 'الفريق', 'بطاقات الهدايا', 'الحجز', 'حجوزاتي', 'العناية بعد الزيارة', 'لوحة الإطلالات', 'زيارة جماعية'],
  },
  palette: [
    { name: { en: 'Plum ink', ar: 'برقوقي داكن' }, hex: '#4a1f3d' },
    { name: { en: 'Pearl', ar: 'لؤلؤي' }, hex: '#fbf6f1' },
    { name: { en: 'Blush', ar: 'وردي خجول' }, hex: '#efcfc8' },
    { name: { en: 'Champagne', ar: 'شامبانيا' }, hex: '#d6b47e' },
    { name: { en: 'Mauve', ar: 'موف' }, hex: '#9a6b84' },
  ],
  fonts: [
    { role: { en: 'Headings', ar: 'العناوين' }, family: 'Cormorant Garamond' },
    { role: { en: 'Body', ar: 'النصوص' }, family: 'Jost' },
    { role: { en: 'Arabic headings', ar: 'العناوين العربية' }, family: 'El Messiri' },
    { role: { en: 'Arabic body', ar: 'النصوص العربية' }, family: 'Almarai' },
  ],
  fontsUrl:
    'https://fonts.googleapis.com/css2?family=Almarai:wght@300;400;700;800&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600&family=El+Messiri:wght@400;500;600;700&family=Jost:wght@300;400;500;600&display=swap',
  themeColor: '#fbf6f1',
};
