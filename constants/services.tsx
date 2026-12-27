import { legacyColorValues } from '../design-system/colors.generated';
import React from 'react';
import { 
  MapPin, 
  Flower, 
  Camera, 
  Utensils, 
  Music, 
  Scissors, 
  Car, 
  Gift, 
  Wine,
  Building2,
  CakeSlice,
  Video,
  Mic2,
  BedDouble,
  ClipboardList,
  Lightbulb,
  Mail,
  ShieldCheck,
  Sparkles,
  HeartHandshake,
} from 'lucide-react-native';

export interface ServiceMetadata {
  id: string;
  label: string;
  icon: any;
  color: string;
}

export const SERVICE_REGISTRY: Record<string, ServiceMetadata> = {
  'Venue': {
    id: 'venue',
    label: 'Venues',
    icon: Building2,
    color: legacyColorValues["palette-legacy-6f46d9113a"]
  },
  'Venue & Catering': {
    id: 'venue_catering',
    label: 'Venue & Catering',
    icon: MapPin,
    color: legacyColorValues["palette-legacy-7415e49f6a"] // Burgundy
  },
  'Decor & Lighting': {
    id: 'decor_lighting',
    label: 'Decor & Lighting',
    icon: Flower,
    color: legacyColorValues["palette-legacy-ab070ae310"] // Gold
  },
  'Photography': {
    id: 'photography',
    label: 'Photography',
    icon: Camera,
    color: legacyColorValues["palette-legacy-91834ee74a"] // Deep Pink
  },
  'Videography': {
    id: 'videography',
    label: 'Videography & Films',
    icon: Video,
    color: legacyColorValues["palette-legacy-c9617409c7"]
  },
  'Catering': {
    id: 'catering',
    label: 'Catering',
    icon: Utensils,
    color: legacyColorValues["palette-legacy-ed3fda7313"]
  },
  'Cake & Desserts': {
    id: 'cake_desserts',
    label: 'Cakes & Desserts',
    icon: CakeSlice,
    color: legacyColorValues["palette-legacy-43e5734910"]
  },
  'Bridal Wear': {
    id: 'bridal_wear',
    label: 'Bridal Wear',
    icon: Sparkles,
    color: legacyColorValues["palette-legacy-b9e3d58446"]
  },
  'Groom Wear': {
    id: 'groom_wear',
    label: 'Groom Wear',
    icon: Scissors,
    color: legacyColorValues["palette-legacy-2f295d0265"]
  },
  'Choreography': {
    id: 'choreography',
    label: 'Choreography',
    icon: Music,
    color: legacyColorValues["palette-legacy-4a9ae1446a"]
  },
  'Gifts': {
    id: 'gifts',
    label: 'Gifts & Favors',
    icon: Gift,
    color: legacyColorValues["palette-legacy-c052673b5d"]
  },
  'Makeup': {
    id: 'makeup',
    label: 'Makeup & Styling',
    icon: Scissors,
    color: legacyColorValues["palette-legacy-91834ee74a"]
  },
  'Mehendi': {
    id: 'mehendi',
    label: 'Mehendi Artists',
    icon: Sparkles,
    color: legacyColorValues["palette-legacy-606762bb5c"]
  },
  'Attire & Makeup': {
    id: 'attire_makeup',
    label: 'Attire & Makeup',
    icon: Scissors,
    color: legacyColorValues["palette-legacy-af96ac6227"] // Soft Pink
  },
  'Miscellaneous': {
    id: 'miscellaneous',
    label: 'Miscellaneous',
    icon: Gift,
    color: legacyColorValues["palette-legacy-2e4bf7e890"] // Grey
  },
  // Add new services here easily:
  'Entertainment': {
    id: 'entertainment',
    label: 'Music & DJ',
    icon: Music,
    color: legacyColorValues["palette-legacy-7b5309eeb9"] // Slate Blue
  },
  'DJ': {
    id: 'dj',
    label: 'DJ & Music',
    icon: Music,
    color: legacyColorValues["palette-legacy-374d852d1e"]
  },
  'Live Music': {
    id: 'live_music',
    label: 'Live Music',
    icon: Mic2,
    color: legacyColorValues["palette-legacy-b33ddd122e"]
  },
  'Bartending': {
    id: 'bartending',
    label: 'Drinks & Bar',
    icon: Wine,
    color: legacyColorValues["palette-legacy-cc5358f9e4"] // Tomato
  },
  'Transport': {
    id: 'transport',
    label: 'Fleet & Cars',
    icon: Car,
    color: legacyColorValues["palette-legacy-fada2eb868"] // Steel Blue
  },
  'Accommodation': {
    id: 'accommodation',
    label: 'Guest Accommodation',
    icon: BedDouble,
    color: legacyColorValues["palette-legacy-14fd44ef31"]
  },
  'Event Planning': {
    id: 'event_planning',
    label: 'Event Planners',
    icon: ClipboardList,
    color: legacyColorValues["palette-legacy-32544764b2"]
  },
  'Sound & Lighting': {
    id: 'sound_lighting',
    label: 'Sound & Lighting',
    icon: Lightbulb,
    color: legacyColorValues["palette-legacy-f2cc92b044"]
  },
  'Invitations': {
    id: 'invitations',
    label: 'Invitations & Printing',
    icon: Mail,
    color: legacyColorValues["palette-legacy-125fcda59b"]
  },
  'Security': {
    id: 'security',
    label: 'Security & Guest Safety',
    icon: ShieldCheck,
    color: legacyColorValues["palette-legacy-e5e9c99db4"]
  },
  'Ceremony Services': {
    id: 'ceremony_services',
    label: 'Ceremony Services',
    icon: HeartHandshake,
    color: legacyColorValues["palette-legacy-797a86d209"]
  },
  'Priest': {
    id: 'priest',
    label: 'Ceremony Services',
    icon: HeartHandshake,
    color: legacyColorValues["palette-legacy-797a86d209"]
  }
};

/**
 * Helper to get metadata for a category name, with a fallback.
 */
export function getServiceMetadata(categoryName: string): ServiceMetadata {
  const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '');
  const normalizedCategory = normalize(categoryName);
  const key = Object.keys(SERVICE_REGISTRY).find(k => {
    const normalizedKey = normalize(k);
    return normalizedCategory.includes(normalizedKey) || normalizedKey.includes(normalizedCategory);
  });

  return SERVICE_REGISTRY[key || 'Miscellaneous'] || SERVICE_REGISTRY['Miscellaneous'];
}
