export const TIME_SLOTS = [
  '08:00 AM - 08:30 AM',
  '08:30 AM - 09:00 AM',
  '09:00 AM - 09:30 AM',
  '09:30 AM - 10:00 AM',
  '10:00 AM - 10:30 AM',
  '10:30 AM - 11:00 AM',
  '11:00 AM - 11:30 AM',
  '11:30 AM - 12:00 PM',
  '01:00 PM - 01:30 PM',
  '01:30 PM - 02:00 PM',
  '02:00 PM - 02:30 PM',
  '02:30 PM - 03:00 PM',
  '03:00 PM - 03:30 PM',
  '03:30 PM - 04:00 PM',
];

export const ACTIVITY_TYPES = [
  'Sports / Athletics',
  'Physical Education (PE)',
  'Field Trip',
  'Swimming',
  'Dance / Cheerleading',
  'Laboratory Activity',
  'Community Service',
  'Other',
];

export const APPOINTMENT_REASONS = [
  'General Checkup',
  'Headache / Migraine',
  'Stomach Ache',
  'Fever / Flu Symptoms',
  'Injury / Wound',
  'Allergic Reaction',
  'Dizziness / Fainting',
  'Eye / Vision Issues',
  'Dental Pain',
  'Mental Health / Stress',
  'Medication Administration',
  'Other',
];

export const SYMPTOM_OPTIONS = [
  'Headache',
  'Nausea',
  'Dizziness',
  'Fever',
  'Cough',
  'Sore Throat',
  'Body Pain',
  'Fatigue',
  'Difficulty Breathing',
  'Skin Rash',
  'Stomach Pain',
  'Vomiting',
];

export const GRADE_SECTIONS = [
  'Grade 7 - Section A',
  'Grade 7 - Section B',
  'Grade 7 - Section C',
  'Grade 8 - Section A',
  'Grade 8 - Section B',
  'Grade 8 - Section C',
  'Grade 9 - Section A',
  'Grade 9 - Section B',
  'Grade 9 - Section C',
  'Grade 10 - Section A',
  'Grade 10 - Section B',
  'Grade 10 - Section C',
  'Grade 11 - STEM',
  'Grade 11 - ABM',
  'Grade 11 - HUMSS',
  'Grade 12 - STEM',
  'Grade 12 - ABM',
  'Grade 12 - HUMSS',
];

export const STATUS_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  pending: { bg: 'bg-amber-500/10', text: 'text-amber-400', dot: 'bg-amber-400' },
  confirmed: { bg: 'bg-blue-500/10', text: 'text-blue-400', dot: 'bg-blue-400' },
  completed: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', dot: 'bg-emerald-400' },
  cancelled: { bg: 'bg-red-500/10', text: 'text-red-400', dot: 'bg-red-400' },
  approved: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', dot: 'bg-emerald-400' },
  denied: { bg: 'bg-red-500/10', text: 'text-red-400', dot: 'bg-red-400' },
};
