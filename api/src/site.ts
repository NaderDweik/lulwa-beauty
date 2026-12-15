// What can be booked here, when, for how many people and for how much.
export interface Item {
  id: string;
  name: { en: string; ar: string };
  about: { en: string; ar: string };
  minutes: number;
  /** people per session */
  places: number;
  /** price for one person, in fils (1000 fils = 1 JOD) */
  fils: number;
  /** 0 is Sunday */
  weekdays: number[];
  /** start times in Amman, HH:MM */
  times: string[];
}
export interface Site {
  /** first letters of every booking code */
  code: string;
  /** where the demo keeps its data in the browser */
  store: string;
  name: { en: string; ar: string };
  desk: { en: string; ar: string };
  items: Item[];
}
export const site: Site = {
  code: 'LU',
  store: 'lulwa:api:',
  name: { en: 'Lulwa Beauty Lounge', ar: 'لؤلؤة بيوتي لاونج' },
  desk: { en: 'Salon desk', ar: 'مكتب الصالون' },
  items: [
    {
      id: 'everyday',
      name: { en: 'Everyday make-up', ar: 'مكياج كل يوم' },
      about: { en: 'A ten-minute look you can repeat at home, step by step.', ar: 'إطلالة في عشر دقائق يسهل تكرارها في البيت، خطوة بخطوة.' },
      minutes: 75,
      places: 6,
      fils: 15000,
      weekdays: [1, 3, 6],
      times: ['11:00', '17:00'],
    },
    {
      id: 'hair-home',
      name: { en: 'Hair at home', ar: 'الشعر في البيت' },
      about: { en: 'Blow-dry and two styles on your own hair, with less heat.', ar: 'تجفيف الشعر وتسريحتان، بحرارة أقل.' },
      minutes: 60,
      places: 5,
      fils: 12000,
      weekdays: [0, 2, 4],
      times: ['12:00', '18:00'],
    },
    {
      id: 'skin-hour',
      name: { en: 'Skin hour', ar: 'ساعة البشرة' },
      about: { en: 'What your skin needs this season, and what it can do without.', ar: 'ما تحتاجه البشرة في هذا الموسم، وما يمكن الاستغناء عنه.' },
      minutes: 45,
      places: 8,
      fils: 0,
      weekdays: [3],
      times: ['16:00', '18:00'],
    },
  ],
};
