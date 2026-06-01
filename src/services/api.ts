export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  reviews: number;
  distance: number;
  fee: number;
  nextAvailable: string;
  image: string;
}

export interface TimeSlot {
  id: string;
  time: string;
  available: boolean;
}

const mockDoctors: Doctor[] = [
  {
    id: 'd1',
    name: 'Dr. Sarah Chen',
    specialty: 'Cardiology',
    rating: 4.8,
    reviews: 124,
    distance: 2.3,
    fee: 120,
    nextAvailable: 'Today, 3:00 PM',
    image: 'https://i.pravatar.cc/150?u=sarah',
  },
  {
    id: 'd2',
    name: 'Dr. James Wilson',
    specialty: 'Dermatology',
    rating: 4.9,
    reviews: 89,
    distance: 4.1,
    fee: 100,
    nextAvailable: 'Tomorrow, 10:00 AM',
    image: 'https://i.pravatar.cc/150?u=james',
  },
  {
    id: 'd3',
    name: 'Dr. Emily Rodriguez',
    specialty: 'General Practice',
    rating: 4.7,
    reviews: 210,
    distance: 1.2,
    fee: 80,
    nextAvailable: 'Today, 1:30 PM',
    image: 'https://i.pravatar.cc/150?u=emily',
  },
  {
    id: 'd4',
    name: 'Dr. Michael Chang',
    specialty: 'Neurology',
    rating: 4.9,
    reviews: 156,
    distance: 3.5,
    fee: 150,
    nextAvailable: 'Tomorrow, 2:00 PM',
    image: 'https://i.pravatar.cc/150?u=michael',
  },
  {
    id: 'd5',
    name: 'Dr. Olivia Martinez',
    specialty: 'Pediatrics',
    rating: 4.8,
    reviews: 320,
    distance: 5.0,
    fee: 90,
    nextAvailable: 'Today, 4:00 PM',
    image: 'https://i.pravatar.cc/150?u=olivia',
  },
  {
    id: 'd6',
    name: 'Dr. Robert Taylor',
    specialty: 'Orthopedics',
    rating: 4.6,
    reviews: 98,
    distance: 6.2,
    fee: 130,
    nextAvailable: 'Next Monday, 9:00 AM',
    image: 'https://i.pravatar.cc/150?u=robert',
  }
];

export const getDoctors = async (): Promise<Doctor[]> => {
  return new Promise((resolve) => setTimeout(() => resolve(mockDoctors), 500));
};

export const getTimeSlots = async (doctorId: string, date: string): Promise<TimeSlot[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: 't1', time: '9:00 AM', available: true },
        { id: 't2', time: '9:30 AM', available: false },
        { id: 't3', time: '10:00 AM', available: true },
        { id: 't4', time: '10:30 AM', available: true },
        { id: 't5', time: '11:00 AM', available: true },
        { id: 't6', time: '1:00 PM', available: false },
        { id: 't7', time: '1:30 PM', available: true },
        { id: 't8', time: '2:00 PM', available: true },
      ]);
    }, 300);
  });
};

export const bookAppointment = async (appointmentData: any): Promise<{success: boolean, id: string}> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ success: true, id: Math.random().toString(36).substr(2, 9) });
    }, 1000);
  });
};
