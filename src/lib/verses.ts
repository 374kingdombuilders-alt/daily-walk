import { fromKey } from './dates';

const verses = [
  { text: 'This is the day that the Lord has made; let us rejoice and be glad in it.', ref: 'Psalm 118:24' },
  { text: 'I can do all things through him who strengthens me.', ref: 'Philippians 4:13' },
  { text: 'Do not be anxious about anything, but in everything by prayer and supplication with thanksgiving let your requests be made known to God.', ref: 'Philippians 4:6' },
  { text: 'Your word is a lamp to my feet and a light to my path.', ref: 'Psalm 119:105' },
  { text: 'Or do you not know that your body is a temple of the Holy Spirit within you?', ref: '1 Corinthians 6:19' },
  { text: 'Pray without ceasing.', ref: '1 Thessalonians 5:17' },
  { text: 'But they who wait for the Lord shall renew their strength.', ref: 'Isaiah 40:31' },
  { text: 'Whoever drinks of the water that I will give him will never be thirsty again.', ref: 'John 4:14' },
  { text: 'So, whether you eat or drink, or whatever you do, do all to the glory of God.', ref: '1 Corinthians 10:31' },
  { text: 'The steadfast love of the Lord never ceases; his mercies are new every morning.', ref: 'Lamentations 3:22–23' },
  { text: 'Commit your work to the Lord, and your plans will be established.', ref: 'Proverbs 16:3' },
  { text: 'Be still, and know that I am God.', ref: 'Psalm 46:10' },
  { text: 'For while bodily training is of some value, godliness is of value in every way.', ref: '1 Timothy 4:8' },
  { text: 'Trust in the Lord with all your heart, and do not lean on your own understanding.', ref: 'Proverbs 3:5' },
];

export function verseFor(key: string) {
  const dayNumber = Math.floor(fromKey(key).getTime() / 86_400_000);
  return verses[((dayNumber % verses.length) + verses.length) % verses.length];
}
