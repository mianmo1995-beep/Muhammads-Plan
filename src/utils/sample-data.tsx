// Pakistani localized sample data for EventManager and other components
export interface Event {
  id: string;
  title: string;
  type: string;
  date: Date;
  budget: number;
  guests: number;
  location: string;
  status: 'draft' | 'planning' | 'confirmed' | 'completed';
  description?: string;
  vendors: VendorBooking[];
  tasks: Task[];
  progress: number;
}

export interface VendorBooking {
  id: string;
  vendorName: string;
  category: string;
  packageName: string;
  price: number;
  status: 'pending' | 'confirmed' | 'cancelled';
  notes?: string;
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  dueDate?: Date;
  priority: 'low' | 'medium' | 'high';
  category: string;
}

export interface ServicePackage {
  id: string;
  name: string;
  vendor: string;
  category: string;
  price: number;
  duration: string;
  description: string;
  features: string[];
  popular?: boolean;
}

export const sampleEvents: Event[] = [
  {
    id: 'event-1',
    title: 'Ayesha & Ahmed ki Shaadi',
    type: 'Wedding',
    date: new Date('2024-08-15'),
    budget: 2500000, // PKR
    guests: 350,
    location: 'Karachi, Sindh',
    status: 'planning',
    description: 'Traditional Pakistani wedding with mehendi, baraat and valima functions',
    vendors: [
      {
        id: 'booking-1',
        vendorName: 'Zara Malik Photography',
        category: 'Photography',
        packageName: 'Premium Wedding Package',
        price: 250000, // PKR
        status: 'confirmed'
      },
      {
        id: 'booking-2',
        vendorName: 'Royal Garden Marquee',
        category: 'Venue',
        packageName: 'Grand Wedding Hall',
        price: 450000, // PKR
        status: 'confirmed'
      }
    ],
    tasks: [
      {
        id: 'task-1',
        title: 'Photographer book kar lein',
        completed: true,
        priority: 'high',
        category: 'Vendors'
      },
      {
        id: 'task-2',
        title: 'Wedding cards bhijwayein',
        completed: false,
        dueDate: new Date('2024-06-01'),
        priority: 'high',
        category: 'Planning'
      }
    ],
    progress: 65
  },
  {
    id: 'event-2',
    title: 'Fatima ki 25th Birthday',
    type: 'Birthday',
    date: new Date('2024-07-20'),
    budget: 300000, // PKR
    guests: 80,
    location: 'Lahore, Punjab',
    status: 'draft',
    description: 'Modern birthday celebration with family and friends',
    vendors: [],
    tasks: [],
    progress: 15
  }
];

export const samplePackages: ServicePackage[] = [
  {
    id: 'package-1',
    name: 'Basic Wedding Photography',
    vendor: 'Zara Malik Photography',
    category: 'Photography',
    price: 180000, // PKR
    duration: '6 hours',
    description: 'Professional wedding photography with essential coverage for your special day',
    features: ['6 hours coverage', 'Digital gallery', '100+ edited photos', 'Online gallery access'],
    popular: false
  },
  {
    id: 'package-2',
    name: 'Premium Wedding Photography',
    vendor: 'Zara Malik Photography',
    category: 'Photography',
    price: 250000, // PKR
    duration: '8 hours',
    description: 'Complete wedding photography with extended coverage including mehendi and baraat',
    features: ['8 hours coverage', 'Engagement shoot', 'Digital gallery', '200+ edited photos', 'Print release', 'Album design'],
    popular: true
  },
  {
    id: 'package-3',
    name: 'Grand Wedding Venue',
    vendor: 'Royal Garden Marquee',
    category: 'Venue',
    price: 450000, // PKR
    duration: 'Full day',
    description: 'Elegant banquet hall with beautiful garden setting perfect for Pakistani weddings',
    features: ['AC banquet hall', 'Garden ceremony area', 'Bridal room', 'Tables & chairs setup', 'Sound system', 'Parking facility'],
    popular: true
  },
  {
    id: 'package-4',
    name: 'Traditional Catering',
    vendor: 'Royal Catering Services',
    category: 'Catering',
    price: 2500, // PKR per person
    duration: 'Per event',
    description: 'Authentic Pakistani cuisine with desi and continental menu options',
    features: ['Desi menu', 'Continental options', 'Professional staff', 'Crockery & cutlery', 'Setup & cleanup'],
    popular: true
  }
];

export const eventTypes = [
  'Wedding',
  'Mehendi',
  'Baraat',
  'Valima',
  'Birthday Party',
  'Corporate Event',
  'Anniversary',
  'Graduation',
  'Aqiqah',
  'Engagement',
  'Other'
];

export const budgetRanges = [
  { min: 0, max: 100000, label: 'Under ₨1 Lakh' },
  { min: 100000, max: 500000, label: '₨1 - 5 Lakh' },
  { min: 500000, max: 1000000, label: '₨5 - 10 Lakh' },
  { min: 1000000, max: 2500000, label: '₨10 - 25 Lakh' },
  { min: 2500000, max: 5000000, label: '₨25 - 50 Lakh' },
  { min: 5000000, max: Infinity, label: '₨50 Lakh+' }
];

// Pakistani cities for location selection
export const pakistaniCities = [
  'Karachi, Sindh',
  'Lahore, Punjab',
  'Islamabad, Federal Capital',
  'Rawalpindi, Punjab',
  'Faisalabad, Punjab',
  'Multan, Punjab',
  'Peshawar, Khyber Pakhtunkhwa',
  'Quetta, Balochistan',
  'Sialkot, Punjab',
  'Gujranwala, Punjab',
  'Hyderabad, Sindh',
  'Sargodha, Punjab',
  'Bahawalpur, Punjab',
  'Sukkur, Sindh',
  'Larkana, Sindh',
  'Mardan, Khyber Pakhtunkhwa',
  'Mingora, Khyber Pakhtunkhwa',
  'Kasur, Punjab',
  'Rahim Yar Khan, Punjab',
  'Sahiwal, Punjab'
];

// Pakistani wedding/event categories
export const serviceCategories = [
  'Photography',
  'Videography',
  'Venue',
  'Catering',
  'Decoration',
  'Music & DJ',
  'Mehndi Artist',
  'Makeup Artist',
  'Flowers',
  'Transportation',
  'Wedding Planner',
  'Bridal Wear',
  'Groom Wear',
  'Jewelry',
  'Invitations',
  'Sound System',
  'Lighting',
  'Security',
  'Other'
];

// Common Pakistani wedding tasks
export const commonWeddingTasks = [
  { title: 'Venue book karein', category: 'Venue', priority: 'high' as const },
  { title: 'Photographer finalize karein', category: 'Photography', priority: 'high' as const },
  { title: 'Catering menu decide karein', category: 'Catering', priority: 'high' as const },
  { title: 'Wedding cards design karwayein', category: 'Planning', priority: 'medium' as const },
  { title: 'Mehendi artist book karein', category: 'Beauty', priority: 'medium' as const },
  { title: 'Decoration theme choose karein', category: 'Decoration', priority: 'medium' as const },
  { title: 'Music/DJ arrange karein', category: 'Entertainment', priority: 'medium' as const },
  { title: 'Bridal dress select karein', category: 'Attire', priority: 'high' as const },
  { title: 'Guest list finalize karein', category: 'Planning', priority: 'medium' as const },
  { title: 'Transportation arrange karein', category: 'Logistics', priority: 'low' as const }
];

// Utility function to format Pakistani currency
export const formatPKR = (amount: number): string => {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

// Utility function to format numbers in Pakistani style (lakhs/crores)
export const formatPakistaniNumber = (amount: number): string => {
  if (amount >= 10000000) { // 1 crore
    return `₨${(amount / 10000000).toFixed(1)} Crore`;
  } else if (amount >= 100000) { // 1 lakh
    return `₨${(amount / 100000).toFixed(1)} Lakh`;
  } else if (amount >= 1000) { // 1 thousand
    return `₨${(amount / 1000).toFixed(0)}K`;
  } else {
    return `₨${amount.toLocaleString()}`;
  }
};