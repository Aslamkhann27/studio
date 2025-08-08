export interface Worker {
  id: string;
  name: string;
  photoUrl: string;
  jobType: string;
  location: string;
  city: string;
  pincode: string;
  hourlyRate: number;
  rating: number;
  phone: string;
  availableInMinutes: number; // 0 for immediately available
  experience: number; // in years
  skills: string[];
  reviews: { reviewer: string; comment: string; rating: number }[];
  coords: {
    lat: number;
    lng: number;
  };
  workMode: 'on-site' | 'remote' | 'hybrid';
}

export interface AppUser {
    uid: string;
    email: string | null;
    displayName: string | null;
    photoURL: string | null;
    isWorker?: boolean;
}

    