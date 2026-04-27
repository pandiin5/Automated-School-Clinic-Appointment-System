import { QuizQuestion } from './types';

export const quizQuestions: QuizQuestion[] = [
  {
    id: 1,
    question: 'What is the first step you should take when someone is choking?',
    options: [
      'Give them water immediately',
      'Encourage them to cough forcefully',
      'Perform the Heimlich maneuver right away',
      'Call for help and leave them alone',
    ],
    correctAnswer: 1,
    explanation:
      'If someone is choking but can still cough, encourage them to keep coughing as it may dislodge the object naturally.',
  },
  {
    id: 2,
    question: 'How long should you wash your hands to effectively remove germs?',
    options: ['5 seconds', '10 seconds', '20 seconds', '1 minute'],
    correctAnswer: 2,
    explanation:
      'The CDC recommends washing your hands for at least 20 seconds — about the time it takes to hum "Happy Birthday" twice.',
  },
  {
    id: 3,
    question: 'What does the acronym "RICE" stand for in first aid?',
    options: [
      'Run, Ice, Compress, Elevate',
      'Rest, Ice, Compression, Elevation',
      'Rest, Immobilize, Cool, Examine',
      'Recover, Ice, Check, Evaluate',
    ],
    correctAnswer: 1,
    explanation:
      'RICE stands for Rest, Ice, Compression, and Elevation — the standard treatment for sprains and strains.',
  },
  {
    id: 4,
    question: 'Which vitamin is produced when your skin is exposed to sunlight?',
    options: ['Vitamin A', 'Vitamin B12', 'Vitamin C', 'Vitamin D'],
    correctAnswer: 3,
    explanation:
      'Your body produces Vitamin D when exposed to sunlight. It is essential for bone health and immune function.',
  },
  {
    id: 5,
    question: 'What is the normal resting heart rate for a teenager?',
    options: [
      '40-60 bpm',
      '60-100 bpm',
      '100-120 bpm',
      '120-150 bpm',
    ],
    correctAnswer: 1,
    explanation:
      'A normal resting heart rate for teenagers and adults is between 60 and 100 beats per minute.',
  },
  {
    id: 6,
    question: 'How many hours of sleep do teenagers (13-18 years) need per night?',
    options: ['5-6 hours', '6-7 hours', '8-10 hours', '10-12 hours'],
    correctAnswer: 2,
    explanation:
      'The American Academy of Sleep Medicine recommends 8-10 hours of sleep per night for teenagers.',
  },
  {
    id: 7,
    question: 'What should you do if someone faints?',
    options: [
      'Pour cold water on their face',
      'Slap them to wake up',
      'Lay them down and elevate their legs',
      'Make them sit upright immediately',
    ],
    correctAnswer: 2,
    explanation:
      'When someone faints, lay them down on their back and elevate their legs about 12 inches to help blood flow to the brain.',
  },
  {
    id: 8,
    question: 'What is the most effective way to prevent the spread of flu?',
    options: [
      'Taking antibiotics',
      'Getting vaccinated',
      'Drinking hot water',
      'Wearing extra clothes',
    ],
    correctAnswer: 1,
    explanation:
      'Annual flu vaccination is the most effective way to prevent influenza. Antibiotics do not work against viruses.',
  },
  {
    id: 9,
    question: 'Which of the following is NOT a sign of dehydration?',
    options: [
      'Dark yellow urine',
      'Dizziness',
      'Excessive sweating',
      'Dry mouth',
    ],
    correctAnswer: 2,
    explanation:
      'Excessive sweating is actually a cause of dehydration, not a sign. Signs include dark urine, dizziness, and dry mouth.',
  },
  {
    id: 10,
    question: 'What is the correct way to treat a minor burn?',
    options: [
      'Apply butter or oil',
      'Cool it under running water for 10-20 minutes',
      'Pop any blisters that form',
      'Cover it tightly with a bandage',
    ],
    correctAnswer: 1,
    explanation:
      'Cool a minor burn under cool (not cold) running water for 10-20 minutes. Never apply butter, oil, or pop blisters.',
  },
  {
    id: 11,
    question: 'How many glasses of water should a teenager drink daily?',
    options: ['2-3 glasses', '4-5 glasses', '6-8 glasses', '12-15 glasses'],
    correctAnswer: 2,
    explanation:
      'Teenagers should drink 6-8 glasses (about 1.5-2 liters) of water daily, more during physical activity.',
  },
  {
    id: 12,
    question: 'Which nutrient is most important for building and repairing muscles?',
    options: ['Carbohydrates', 'Fats', 'Protein', 'Fiber'],
    correctAnswer: 2,
    explanation:
      'Protein is essential for building and repairing muscles. Good sources include lean meat, eggs, beans, and nuts.',
  },
  {
    id: 13,
    question: 'What does BMI stand for?',
    options: [
      'Body Mass Index',
      'Basic Metabolic Indicator',
      'Body Muscle Intake',
      'Biological Mass Indicator',
    ],
    correctAnswer: 0,
    explanation:
      'BMI stands for Body Mass Index, a measure used to assess whether a person has a healthy body weight.',
  },
  {
    id: 14,
    question: 'What is the emergency number in the Philippines?',
    options: ['911', '117', '112', '999'],
    correctAnswer: 0,
    explanation:
      'In the Philippines, 911 is the national emergency hotline for police, fire, and medical emergencies.',
  },
  {
    id: 15,
    question: 'Which of the following is a symptom of a panic attack?',
    options: [
      'Slow heart rate',
      'Extreme hunger',
      'Rapid heartbeat and shortness of breath',
      'Improved concentration',
    ],
    correctAnswer: 2,
    explanation:
      'Panic attacks often include rapid heartbeat, shortness of breath, dizziness, and a feeling of impending doom.',
  },
  {
    id: 16,
    question: 'What should you do if you get a nosebleed?',
    options: [
      'Tilt your head backward',
      'Lean forward and pinch your nose',
      'Lie down flat',
      'Blow your nose hard',
    ],
    correctAnswer: 1,
    explanation:
      'Lean slightly forward and pinch the soft part of your nose for 10-15 minutes. Tilting back can cause blood to flow into your throat.',
  },
  {
    id: 17,
    question: 'Which food group should make up the largest portion of your plate?',
    options: ['Meat', 'Dairy', 'Vegetables and fruits', 'Grains'],
    correctAnswer: 2,
    explanation:
      'Vegetables and fruits should make up about half of your plate at each meal for a balanced diet.',
  },
  {
    id: 18,
    question: 'What is the best way to manage stress as a student?',
    options: [
      'Skip meals to save time',
      'Stay up all night studying',
      'Exercise regularly and get enough sleep',
      'Isolate yourself from friends',
    ],
    correctAnswer: 2,
    explanation:
      'Regular exercise, adequate sleep, and maintaining social connections are proven ways to manage stress effectively.',
  },
  {
    id: 19,
    question: 'How often should you visit the dentist for a regular checkup?',
    options: [
      'Once a month',
      'Every 6 months',
      'Once a year',
      'Only when you have pain',
    ],
    correctAnswer: 1,
    explanation:
      'Dentists recommend visiting every 6 months for regular checkups and cleanings to maintain good oral health.',
  },
  {
    id: 20,
    question: 'What is an allergen?',
    options: [
      'A type of medicine',
      'A substance that causes an allergic reaction',
      'A type of vitamin',
      'A type of bacteria',
    ],
    correctAnswer: 1,
    explanation:
      'An allergen is a substance (like pollen, certain foods, or dust) that triggers an allergic reaction in sensitive individuals.',
  },
];

//make it dynamic or basically hybrid siya//