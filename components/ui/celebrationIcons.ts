import { Baby, BookOpen, BriefcaseBusiness, Cake, CalendarHeart, Flower2, Gem, GraduationCap, HandHeart, HeartHandshake, House, Music, PartyPopper, Sparkles, Gift, Droplets, MoonStar, Church, Lamp, Heart, Drum, Handshake, CircleDot, createLucideIcon, type LucideIcon } from 'lucide-react-native';

/** Original line icon: sacred fire on crossed wood in a stepped havan kund. */
const HavanKund = createLucideIcon('HavanKund', [
 ['path',{d:'M12 2c2 3 4 5 4 8a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 1-2 1-4 0-7Z',key:'flame'}],
 ['path',{d:'m8 14 8 3m0-3-8 3M4 17h16l-2 4H6l-2-4Z',key:'wood-kund'}],
]);
const RamayanPath = createLucideIcon('RamayanPath', [
 ['path',{d:'M12 13c-3-2-6-2-9-1v8c3-1 6-1 9 1 3-2 6-2 9-1v-8c-3-1-6-1-9 1v8',key:'book'}],
 ['path',{d:'M12 2c1.8 2.4 3 3.4 3 5a3 3 0 0 1-6 0c0-1.4.8-2.4 1.5-3.1.2 1 .7 1.6 1.5 2.1.6-1.2.6-2.6 0-4Z',key:'flame'}],
]);
const GrihaPravesh = createLucideIcon('GrihaPravesh', [
 ['path',{d:'m3 10 9-7 9 7M5 9v12h14V9M9 21v-5h6v5',key:'house'}],
 ['path',{d:'M12 7c1 1 2 2 2 3a2 2 0 0 1-4 0c0-1 1-2 2-3Z',key:'flame'}],
]);
const HaldiBowl = createLucideIcon('HaldiBowl', [ ['path',{d:'M3 13h18c0 5-4 8-9 8s-9-3-9-8ZM8 13c0-2 1-4 4-4 2 0 2 1 4 1 1-3 2-5 5-7M7 5l2 2m4-4 1 3',key:'bowl-paste'}] ]);
const SikhKirtan = createLucideIcon('SikhKirtan', [ ['path',{d:'M3 9c3-1 6-1 9 1 3-2 6-2 9-1v11c-3-1-6-1-9 1-3-2-6-2-9-1V9ZM12 10v11M12 2v5m0-5 4 1v3',key:'book-music'}] ]);
/** Latin cross: longer lower stem, deliberately not the equal-armed first-aid symbol. */
export const ChristianCross = createLucideIcon('LatinCross', [['path',{d:'M12 2v20M5.5 8h13',key:'latin-cross'}]]);
const icons: Readonly<Record<string, LucideIcon>> = {
 wedding:CalendarHeart, engagement:Gem, haldi:HaldiBowl, mehndi:HandHeart, sangeet:Music, reception:PartyPopper,
 birthday:Cake, anniversary:HeartHandshake, 'baby-shower':Baby, 'naming-ceremony':BookOpen,
 housewarming:House, graduation:GraduationCap, retirement:Sparkles, corporate:BriefcaseBusiness,
 roka:Handshake, 'shagun-tilak':Gift, jaggo:Drum, chooda:CircleDot, 'anand-karaj':HeartHandshake, nikah:Heart, 'christian-wedding':Church,
 'satyanarayan-katha':BookOpen, jagran:Music, 'bhagwat-katha':BookOpen, mundan:Baby, 'akhand-path':BookOpen, 'sukhmani-sahib-path':BookOpen, gurpurab:Lamp, 'sikh-kirtan':SikhKirtan, aqiqah:Baby, 'eid-gathering':MoonStar, milad:MoonStar, baptism:Droplets, 'first-communion':ChristianCross, 'christmas-gathering':Gift,
 havan:HavanKund, 'ramayan-path':RamayanPath, 'griha-pravesh':GrihaPravesh, generic:Sparkles,
};
/** iconKey is API presentation metadata; the ID fallback supports older catalogue records. Never creates an option. */
export function getCelebrationIcon(iconKey?:string,id?:string):LucideIcon {
 return (iconKey && Object.prototype.hasOwnProperty.call(icons,iconKey) ? icons[iconKey] : undefined) || (id && Object.prototype.hasOwnProperty.call(icons,id) ? icons[id] : undefined) || Sparkles;
}
