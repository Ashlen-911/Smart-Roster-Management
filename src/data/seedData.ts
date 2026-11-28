import {
  Pod,
  Employee,
  Brand,
  PublicHoliday,
  EmployeeAvailability,
  Assignment,
} from '../types';

export const SEED_PODS: Pod[] = [
  {
    id: 'pod-1',
    name: 'Pod Alpha — Apparel & Fast Fashion',
    leadEmployeeId: 'emp-01',
    description: 'High-velocity apparel brands with intense abandoned cart recoveries and high-volume CS.',
  },
  {
    id: 'pod-2',
    name: 'Pod Beta — Beauty & Personal Care',
    leadEmployeeId: 'emp-09',
    description: 'Skincare, cosmetics, and wellness D2C brands with 24/7 and 365-day support expectations.',
  },
  {
    id: 'pod-3',
    name: 'Pod Gamma — Health & Nutraceuticals',
    leadEmployeeId: 'emp-17',
    description: 'Supplements, health foods, and subscription-based customer retention workflows.',
  },
  {
    id: 'pod-4',
    name: 'Pod Delta — Tech, Home & Lifestyle',
    leadEmployeeId: 'emp-25',
    description: 'Consumer electronics, modern home decor, and high NDR logistics resolution teams.',
  },
];

export const SEED_EMPLOYEES: Employee[] = [
  // --- Pod Alpha (emp-01 to emp-08) ---
  {
    id: 'emp-01',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@datastraw.io',
    podId: 'pod-1',
    role: 'POD_LEAD',
    weeklyOffPreference: 'WEDNESDAY', // Rotated to Wednesday so Lead is active Sunday/Monday to anchor 365-day ops
    skills: ['CUSTOMER_SUPPORT', 'ABANDONED_CART', 'RETENTION', 'NDR'],
    isBackupEligible: true,
    maxDailyHours: 8,
  },
  {
    id: 'emp-02',
    name: 'Ananya Deshmukh',
    email: 'ananya.d@datastraw.io',
    podId: 'pod-1',
    role: 'SENIOR_SPECIALIST',
    weeklyOffPreference: 'SUNDAY',
    skills: ['CUSTOMER_SUPPORT', 'ABANDONED_CART'],
    isBackupEligible: true,
    maxDailyHours: 8,
  },
  {
    id: 'emp-03',
    name: 'Rohan Mehta',
    email: 'rohan.m@datastraw.io',
    podId: 'pod-1',
    role: 'SPECIALIST',
    weeklyOffPreference: 'MONDAY',
    skills: ['CUSTOMER_SUPPORT', 'NDR'],
    isBackupEligible: true,
    maxDailyHours: 8,
  },
  {
    id: 'emp-04',
    name: 'Pooja Nair',
    email: 'pooja.n@datastraw.io',
    podId: 'pod-1',
    role: 'SPECIALIST',
    weeklyOffPreference: 'SUNDAY',
    skills: ['CUSTOMER_SUPPORT', 'RETENTION'],
    isBackupEligible: false,
    maxDailyHours: 8,
  },
  {
    id: 'emp-05',
    name: 'Vikram Joshi',
    email: 'vikram.j@datastraw.io',
    podId: 'pod-1',
    role: 'ASSOCIATE',
    weeklyOffPreference: 'SUNDAY',
    skills: ['CUSTOMER_SUPPORT', 'ABANDONED_CART', 'NDR'],
    isBackupEligible: true,
    maxDailyHours: 8,
  },
  {
    id: 'emp-06',
    name: 'Sneha Kulkarni',
    email: 'sneha.k@datastraw.io',
    podId: 'pod-1',
    role: 'SPECIALIST',
    weeklyOffPreference: 'SUNDAY',
    skills: ['CUSTOMER_SUPPORT', 'ABANDONED_CART'],
    isBackupEligible: false,
    maxDailyHours: 8,
  },
  {
    id: 'emp-07',
    name: 'Kabir Verma',
    email: 'kabir.v@datastraw.io',
    podId: 'pod-1',
    role: 'ASSOCIATE',
    weeklyOffPreference: 'SUNDAY',
    skills: ['CUSTOMER_SUPPORT', 'NDR'],
    isBackupEligible: true,
    maxDailyHours: 8,
  },
  {
    id: 'emp-08',
    name: 'Isha Singhal',
    email: 'isha.s@datastraw.io',
    podId: 'pod-1',
    role: 'SPECIALIST',
    weeklyOffPreference: 'SUNDAY',
    skills: ['CUSTOMER_SUPPORT', 'RETENTION', 'ABANDONED_CART'],
    isBackupEligible: true,
    maxDailyHours: 8,
  },

  // --- Pod Beta (emp-09 to emp-16) ---
  {
    id: 'emp-09',
    name: 'Priya Sundaram',
    email: 'priya.s@datastraw.io',
    podId: 'pod-2',
    role: 'POD_LEAD',
    weeklyOffPreference: 'WEDNESDAY', // Rotated to Wednesday to provide Sunday/Monday coverage anchor
    skills: ['CUSTOMER_SUPPORT', 'ABANDONED_CART', 'RETENTION', 'NDR'],
    isBackupEligible: true,
    maxDailyHours: 8,
  },
  {
    id: 'emp-10',
    name: 'Devansh Roy',
    email: 'devansh.r@datastraw.io',
    podId: 'pod-2',
    role: 'SENIOR_SPECIALIST',
    weeklyOffPreference: 'MONDAY',
    skills: ['CUSTOMER_SUPPORT', 'ABANDONED_CART'],
    isBackupEligible: true,
    maxDailyHours: 8,
  },
  {
    id: 'emp-11',
    name: 'Meera Patel',
    email: 'meera.p@datastraw.io',
    podId: 'pod-2',
    role: 'SPECIALIST',
    weeklyOffPreference: 'SUNDAY',
    skills: ['CUSTOMER_SUPPORT', 'NDR'],
    isBackupEligible: true,
    maxDailyHours: 8,
  },
  {
    id: 'emp-12',
    name: 'Arjun Nambiar',
    email: 'arjun.n@datastraw.io',
    podId: 'pod-2',
    role: 'SPECIALIST',
    weeklyOffPreference: 'SUNDAY',
    skills: ['CUSTOMER_SUPPORT', 'RETENTION'],
    isBackupEligible: true,
    maxDailyHours: 8,
  },
  {
    id: 'emp-13',
    name: 'Tanvi Agarwal',
    email: 'tanvi.a@datastraw.io',
    podId: 'pod-2',
    role: 'ASSOCIATE',
    weeklyOffPreference: 'SUNDAY',
    skills: ['CUSTOMER_SUPPORT', 'ABANDONED_CART'],
    isBackupEligible: false,
    maxDailyHours: 8,
  },
  {
    id: 'emp-14',
    name: 'Karan Malhotra',
    email: 'karan.m@datastraw.io',
    podId: 'pod-2',
    role: 'SPECIALIST',
    weeklyOffPreference: 'SUNDAY',
    skills: ['CUSTOMER_SUPPORT', 'NDR', 'RETENTION'],
    isBackupEligible: true,
    maxDailyHours: 8,
  },
  {
    id: 'emp-15',
    name: 'Riya Sen',
    email: 'riya.s@datastraw.io',
    podId: 'pod-2',
    role: 'ASSOCIATE',
    weeklyOffPreference: 'SUNDAY',
    skills: ['CUSTOMER_SUPPORT', 'ABANDONED_CART'],
    isBackupEligible: false,
    maxDailyHours: 8,
  },
  {
    id: 'emp-16',
    name: 'Aditya Chawla',
    email: 'aditya.c@datastraw.io',
    podId: 'pod-2',
    role: 'SPECIALIST',
    weeklyOffPreference: 'SATURDAY',
    skills: ['CUSTOMER_SUPPORT', 'RETENTION', 'NDR'],
    isBackupEligible: true,
    maxDailyHours: 8,
  },

  // --- Pod Gamma (emp-17 to emp-24) ---
  {
    id: 'emp-17',
    name: 'Siddharth Menon',
    email: 'siddharth.m@datastraw.io',
    podId: 'pod-3',
    role: 'POD_LEAD',
    weeklyOffPreference: 'SUNDAY',
    skills: ['CUSTOMER_SUPPORT', 'ABANDONED_CART', 'RETENTION', 'NDR'],
    isBackupEligible: true,
    maxDailyHours: 8,
  },
  {
    id: 'emp-18',
    name: 'Kavita Pillai',
    email: 'kavita.p@datastraw.io',
    podId: 'pod-3',
    role: 'SENIOR_SPECIALIST',
    weeklyOffPreference: 'SUNDAY',
    skills: ['CUSTOMER_SUPPORT', 'RETENTION'],
    isBackupEligible: true,
    maxDailyHours: 8,
  },
  {
    id: 'emp-19',
    name: 'Manish Tiwari',
    email: 'manish.t@datastraw.io',
    podId: 'pod-3',
    role: 'SPECIALIST',
    weeklyOffPreference: 'SUNDAY',
    skills: ['CUSTOMER_SUPPORT', 'ABANDONED_CART'],
    isBackupEligible: true,
    maxDailyHours: 8,
  },
  {
    id: 'emp-20',
    name: 'Divya Bhatnagar',
    email: 'divya.b@datastraw.io',
    podId: 'pod-3',
    role: 'SPECIALIST',
    weeklyOffPreference: 'SUNDAY',
    skills: ['CUSTOMER_SUPPORT', 'NDR'],
    isBackupEligible: false,
    maxDailyHours: 8,
  },
  {
    id: 'emp-21',
    name: 'Nikhil Saxena',
    email: 'nikhil.s@datastraw.io',
    podId: 'pod-3',
    role: 'ASSOCIATE',
    weeklyOffPreference: 'SUNDAY',
    skills: ['CUSTOMER_SUPPORT', 'ABANDONED_CART'],
    isBackupEligible: true,
    maxDailyHours: 8,
  },
  {
    id: 'emp-22',
    name: 'Anjali Rao',
    email: 'anjali.r@datastraw.io',
    podId: 'pod-3',
    role: 'SPECIALIST',
    weeklyOffPreference: 'SUNDAY',
    skills: ['CUSTOMER_SUPPORT', 'RETENTION'],
    isBackupEligible: false,
    maxDailyHours: 8,
  },
  {
    id: 'emp-23',
    name: 'Varun Reddy',
    email: 'varun.r@datastraw.io',
    podId: 'pod-3',
    role: 'ASSOCIATE',
    weeklyOffPreference: 'SUNDAY',
    skills: ['CUSTOMER_SUPPORT', 'NDR'],
    isBackupEligible: true,
    maxDailyHours: 8,
  },
  {
    id: 'emp-24',
    name: 'Pooja Hegde',
    email: 'pooja.h@datastraw.io',
    podId: 'pod-3',
    role: 'SPECIALIST',
    weeklyOffPreference: 'SUNDAY',
    skills: ['CUSTOMER_SUPPORT', 'ABANDONED_CART', 'RETENTION'],
    isBackupEligible: true,
    maxDailyHours: 8,
  },

  // --- Pod Delta (emp-25 to emp-33) ---
  {
    id: 'emp-25',
    name: 'Rajesh Khanna',
    email: 'rajesh.k@datastraw.io',
    podId: 'pod-4',
    role: 'POD_LEAD',
    weeklyOffPreference: 'WEDNESDAY', // Rotated to Wednesday to anchor Sunday/Monday coverage
    skills: ['CUSTOMER_SUPPORT', 'ABANDONED_CART', 'RETENTION', 'NDR'],
    isBackupEligible: true,
    maxDailyHours: 8,
  },
  {
    id: 'emp-26',
    name: 'Shruti Varma',
    email: 'shruti.v@datastraw.io',
    podId: 'pod-4',
    role: 'SENIOR_SPECIALIST',
    weeklyOffPreference: 'SUNDAY',
    skills: ['CUSTOMER_SUPPORT', 'NDR'],
    isBackupEligible: true,
    maxDailyHours: 8,
  },
  {
    id: 'emp-27',
    name: 'Gaurav Ghosh',
    email: 'gaurav.g@datastraw.io',
    podId: 'pod-4',
    role: 'SPECIALIST',
    weeklyOffPreference: 'MONDAY',
    skills: ['CUSTOMER_SUPPORT', 'ABANDONED_CART'],
    isBackupEligible: true,
    maxDailyHours: 8,
  },
  {
    id: 'emp-28',
    name: 'Deepika Iyer',
    email: 'deepika.i@datastraw.io',
    podId: 'pod-4',
    role: 'SPECIALIST',
    weeklyOffPreference: 'SUNDAY',
    skills: ['CUSTOMER_SUPPORT', 'RETENTION'],
    isBackupEligible: false,
    maxDailyHours: 8,
  },
  {
    id: 'emp-29',
    name: 'Harsh Vardhan',
    email: 'harsh.v@datastraw.io',
    podId: 'pod-4',
    role: 'ASSOCIATE',
    weeklyOffPreference: 'SUNDAY',
    skills: ['CUSTOMER_SUPPORT', 'NDR'],
    isBackupEligible: true,
    maxDailyHours: 8,
  },
  {
    id: 'emp-30',
    name: 'Nisha Gupta',
    email: 'nisha.g@datastraw.io',
    podId: 'pod-4',
    role: 'SPECIALIST',
    weeklyOffPreference: 'SUNDAY',
    skills: ['CUSTOMER_SUPPORT', 'ABANDONED_CART'],
    isBackupEligible: false,
    maxDailyHours: 8,
  },
  {
    id: 'emp-31',
    name: 'Sameer Khan',
    email: 'sameer.k@datastraw.io',
    podId: 'pod-4',
    role: 'ASSOCIATE',
    weeklyOffPreference: 'SATURDAY',
    skills: ['CUSTOMER_SUPPORT', 'NDR'],
    isBackupEligible: true,
    maxDailyHours: 8,
  },
  {
    id: 'emp-32',
    name: 'Kriti Sanon',
    email: 'kriti.s@datastraw.io',
    podId: 'pod-4',
    role: 'SPECIALIST',
    weeklyOffPreference: 'SUNDAY',
    skills: ['CUSTOMER_SUPPORT', 'RETENTION', 'ABANDONED_CART'],
    isBackupEligible: true,
    maxDailyHours: 8,
  },
  {
    id: 'emp-33',
    name: 'Zaid Alvi',
    email: 'zaid.a@datastraw.io',
    podId: 'pod-4',
    role: 'SPECIALIST',
    weeklyOffPreference: 'FRIDAY',
    skills: ['CUSTOMER_SUPPORT', 'ABANDONED_CART', 'NDR'],
    isBackupEligible: true,
    maxDailyHours: 8,
  },
];

// Brands configuration:
// 15 Brands total.
// ~80% (12 brands) dedicated single employee handling all assigned processes.
// ~20% (3 brands) multi-staff high-volume with process split, multi-staff sharing, and cross-brand.
export const SEED_BRANDS: Brand[] = [
  // Multi-Staff Brand 1 (Pod Alpha): Velvet Threads Apparel
  {
    id: 'brand-01',
    name: 'Velvet Threads',
    podId: 'pod-1',
    tier: 'HIGH_VOLUME_MULTI_STAFF',
    description: 'Premier fast-fashion apparel brand. High order volume requiring 365-day CS and dedicated ACC.',
    processConfigs: [
      {
        id: 'bp-01-cs',
        brandId: 'brand-01',
        processType: 'CUSTOMER_SUPPORT',
        operatingCalendarType: 'ALL_365', // 365 days operations
        minDailyStaff: 2, // Needs 2 staff daily
        dailyShiftHours: 8,
      },
      {
        id: 'bp-01-acc',
        brandId: 'brand-01',
        processType: 'ABANDONED_CART',
        operatingCalendarType: 'MON_SAT_EXCEPT_HOLIDAYS',
        minDailyStaff: 1,
        dailyShiftHours: 8,
      },
      {
        id: 'bp-01-ndr',
        brandId: 'brand-01',
        processType: 'NDR',
        operatingCalendarType: 'MON_SAT_EXCEPT_HOLIDAYS',
        minDailyStaff: 1,
        dailyShiftHours: 8,
      },
    ],
  },

  // Multi-Staff Brand 2 (Pod Beta): GlowBotanica Skincare
  {
    id: 'brand-02',
    name: 'GlowBotanica',
    podId: 'pod-2',
    tier: 'HIGH_VOLUME_MULTI_STAFF',
    description: 'Luxury organic beauty & skincare. 365-day CS with heavy retention & cart follow-ups.',
    processConfigs: [
      {
        id: 'bp-02-cs',
        brandId: 'brand-02',
        processType: 'CUSTOMER_SUPPORT',
        operatingCalendarType: 'ALL_365',
        minDailyStaff: 2,
        dailyShiftHours: 8,
      },
      {
        id: 'bp-02-ret',
        brandId: 'brand-02',
        processType: 'RETENTION',
        operatingCalendarType: 'MON_SAT_EXCEPT_HOLIDAYS',
        minDailyStaff: 1,
        dailyShiftHours: 8,
      },
      {
        id: 'bp-02-acc',
        brandId: 'brand-02',
        processType: 'ABANDONED_CART',
        operatingCalendarType: 'MON_SAT_EXCEPT_HOLIDAYS',
        minDailyStaff: 1,
        dailyShiftHours: 8,
      },
    ],
  },

  // Multi-Staff Brand 3 (Pod Delta): BoltAcoustics Audio
  {
    id: 'brand-03',
    name: 'BoltAcoustics',
    podId: 'pod-4',
    tier: 'HIGH_VOLUME_MULTI_STAFF',
    description: 'Consumer audio & wearable brand with heavy logistics NDR & customer support operations.',
    processConfigs: [
      {
        id: 'bp-03-cs',
        brandId: 'brand-03',
        processType: 'CUSTOMER_SUPPORT',
        operatingCalendarType: 'ALL_365',
        minDailyStaff: 2,
        dailyShiftHours: 8,
      },
      {
        id: 'bp-03-ndr',
        brandId: 'brand-03',
        processType: 'NDR',
        operatingCalendarType: 'MON_SAT_EXCEPT_HOLIDAYS',
        minDailyStaff: 1,
        dailyShiftHours: 8,
      },
    ],
  },

  // Dedicated Single-Staff Brands (12 Brands = 80%)
  {
    id: 'brand-04',
    name: 'Urban Denim Co.',
    podId: 'pod-1',
    tier: 'DEDICATED_SINGLE_STAFF',
    description: 'Sustainable denim brand with dedicated one-person operations.',
    processConfigs: [
      {
        id: 'bp-04-all',
        brandId: 'brand-04',
        processType: 'CUSTOMER_SUPPORT',
        operatingCalendarType: 'MON_SAT_EXCEPT_HOLIDAYS',
        minDailyStaff: 1,
        dailyShiftHours: 8,
      },
      {
        id: 'bp-04-acc',
        brandId: 'brand-04',
        processType: 'ABANDONED_CART',
        operatingCalendarType: 'MON_SAT_EXCEPT_HOLIDAYS',
        minDailyStaff: 1,
        dailyShiftHours: 8,
      },
    ],
  },
  {
    id: 'brand-05',
    name: 'SoleCraft Footwear',
    podId: 'pod-1',
    tier: 'DEDICATED_SINGLE_STAFF',
    description: 'Handcrafted leather sneakers with single dedicated operator.',
    processConfigs: [
      {
        id: 'bp-05-cs',
        brandId: 'brand-05',
        processType: 'CUSTOMER_SUPPORT',
        operatingCalendarType: 'MON_SAT_EXCEPT_HOLIDAYS',
        minDailyStaff: 1,
        dailyShiftHours: 8,
      },
    ],
  },
  {
    id: 'brand-06',
    name: 'Linen & Loom',
    podId: 'pod-1',
    tier: 'DEDICATED_SINGLE_STAFF',
    description: 'Minimalist linen resortwear. Single-owner dedicated support.',
    processConfigs: [
      {
        id: 'bp-06-cs',
        brandId: 'brand-06',
        processType: 'CUSTOMER_SUPPORT',
        operatingCalendarType: 'MON_SAT_EXCEPT_HOLIDAYS',
        minDailyStaff: 1,
        dailyShiftHours: 8,
      },
    ],
  },
  {
    id: 'brand-07',
    name: 'DermaPure Lab',
    podId: 'pod-2',
    tier: 'DEDICATED_SINGLE_STAFF',
    description: 'Active dermaceutical serums & treatments.',
    processConfigs: [
      {
        id: 'bp-07-cs',
        brandId: 'brand-07',
        processType: 'CUSTOMER_SUPPORT',
        operatingCalendarType: 'MON_SAT_EXCEPT_HOLIDAYS',
        minDailyStaff: 1,
        dailyShiftHours: 8,
      },
    ],
  },
  {
    id: 'brand-08',
    name: 'AromaThera Scents',
    podId: 'pod-2',
    tier: 'DEDICATED_SINGLE_STAFF',
    description: 'Artisanal perfumes and aromatic home diffusers.',
    processConfigs: [
      {
        id: 'bp-08-cs',
        brandId: 'brand-08',
        processType: 'CUSTOMER_SUPPORT',
        operatingCalendarType: 'MON_SAT_EXCEPT_HOLIDAYS',
        minDailyStaff: 1,
        dailyShiftHours: 8,
      },
    ],
  },
  {
    id: 'brand-09',
    name: 'KeshAyur Herbals',
    podId: 'pod-2',
    tier: 'DEDICATED_SINGLE_STAFF',
    description: 'Ayurvedic hair care formulations.',
    processConfigs: [
      {
        id: 'bp-09-cs',
        brandId: 'brand-09',
        processType: 'CUSTOMER_SUPPORT',
        operatingCalendarType: 'MON_FRI_EXCEPT_HOLIDAYS',
        minDailyStaff: 1,
        dailyShiftHours: 8,
      },
    ],
  },
  {
    id: 'brand-10',
    name: 'NutriPulse Superfoods',
    podId: 'pod-3',
    tier: 'DEDICATED_SINGLE_STAFF',
    description: 'Clean plant protein powders & daily superfood blends.',
    processConfigs: [
      {
        id: 'bp-10-cs',
        brandId: 'brand-10',
        processType: 'CUSTOMER_SUPPORT',
        operatingCalendarType: 'MON_SAT_EXCEPT_HOLIDAYS',
        minDailyStaff: 1,
        dailyShiftHours: 8,
      },
      {
        id: 'bp-10-ret',
        brandId: 'brand-10',
        processType: 'RETENTION',
        operatingCalendarType: 'MON_SAT_EXCEPT_HOLIDAYS',
        minDailyStaff: 1,
        dailyShiftHours: 8,
      },
    ],
  },
  {
    id: 'brand-11',
    name: 'ProVitality Vitamins',
    podId: 'pod-3',
    tier: 'DEDICATED_SINGLE_STAFF',
    description: 'Gummy vitamins and effervescent electrolytes.',
    processConfigs: [
      {
        id: 'bp-11-cs',
        brandId: 'brand-11',
        processType: 'CUSTOMER_SUPPORT',
        operatingCalendarType: 'MON_SAT_EXCEPT_HOLIDAYS',
        minDailyStaff: 1,
        dailyShiftHours: 8,
      },
    ],
  },
  {
    id: 'brand-12',
    name: 'MatchaOrigins Direct',
    podId: 'pod-3',
    tier: 'DEDICATED_SINGLE_STAFF',
    description: 'Ceremonial grade Japanese matcha tea.',
    processConfigs: [
      {
        id: 'bp-12-cs',
        brandId: 'brand-12',
        processType: 'CUSTOMER_SUPPORT',
        operatingCalendarType: 'MON_FRI_EXCEPT_HOLIDAYS',
        minDailyStaff: 1,
        dailyShiftHours: 8,
      },
    ],
  },
  {
    id: 'brand-13',
    name: 'Zenith Smart Watches',
    podId: 'pod-4',
    tier: 'DEDICATED_SINGLE_STAFF',
    description: 'Budget fitness bands and AMOLED smartwatches.',
    processConfigs: [
      {
        id: 'bp-13-cs',
        brandId: 'brand-13',
        processType: 'CUSTOMER_SUPPORT',
        operatingCalendarType: 'MON_SAT_EXCEPT_HOLIDAYS',
        minDailyStaff: 1,
        dailyShiftHours: 8,
      },
      {
        id: 'bp-13-ndr',
        brandId: 'brand-13',
        processType: 'NDR',
        operatingCalendarType: 'MON_SAT_EXCEPT_HOLIDAYS',
        minDailyStaff: 1,
        dailyShiftHours: 8,
      },
    ],
  },
  {
    id: 'brand-14',
    name: 'Lumina Home Living',
    podId: 'pod-4',
    tier: 'DEDICATED_SINGLE_STAFF',
    description: 'Smart ambient lighting and ergonomic workspace accessories.',
    processConfigs: [
      {
        id: 'bp-14-cs',
        brandId: 'brand-14',
        processType: 'CUSTOMER_SUPPORT',
        operatingCalendarType: 'MON_SAT_EXCEPT_HOLIDAYS',
        minDailyStaff: 1,
        dailyShiftHours: 8,
      },
    ],
  },
  {
    id: 'brand-15',
    name: 'TerraCook Stoneware',
    podId: 'pod-4',
    tier: 'DEDICATED_SINGLE_STAFF',
    description: 'Non-toxic ceramic cookware and culinary essentials.',
    processConfigs: [
      {
        id: 'bp-15-cs',
        brandId: 'brand-15',
        processType: 'CUSTOMER_SUPPORT',
        operatingCalendarType: 'MON_FRI_EXCEPT_HOLIDAYS',
        minDailyStaff: 1,
        dailyShiftHours: 8,
      },
    ],
  },
];

// Assignments demonstrate:
// 1. ~80% brands have 1 dedicated employee handling all processes
// 2. ~20% brands have 2-3 employees split across processes or sharing CS
// 3. Some employees assigned across multiple brands for cross-brand testing
export const SEED_ASSIGNMENTS: Assignment[] = [
  // Brand 1: Velvet Threads (Multi-staff)
  // Shared CS coverage: emp-02 and emp-03 both work CS
  { id: 'asg-01', employeeId: 'emp-02', brandId: 'brand-01', processType: 'CUSTOMER_SUPPORT', role: 'PRIMARY', allocatedFTE: 1.0 },
  { id: 'asg-02', employeeId: 'emp-03', brandId: 'brand-01', processType: 'CUSTOMER_SUPPORT', role: 'PRIMARY', allocatedFTE: 1.0 },
  // Process split: emp-05 handles ACC
  { id: 'asg-03', employeeId: 'emp-05', brandId: 'brand-01', processType: 'ABANDONED_CART', role: 'PRIMARY', allocatedFTE: 1.0 },
  // emp-07 handles NDR
  { id: 'asg-04', employeeId: 'emp-07', brandId: 'brand-01', processType: 'NDR', role: 'PRIMARY', allocatedFTE: 1.0 },
  // Cross-brand backup: emp-01 (Lead) is BACKUP for Brand 1 CS
  { id: 'asg-05', employeeId: 'emp-01', brandId: 'brand-01', processType: 'CUSTOMER_SUPPORT', role: 'BACKUP', allocatedFTE: 0.5 },

  // Brand 2: GlowBotanica (Multi-staff)
  // Shared CS coverage: emp-10 and emp-11 both work CS
  { id: 'asg-06', employeeId: 'emp-10', brandId: 'brand-02', processType: 'CUSTOMER_SUPPORT', role: 'PRIMARY', allocatedFTE: 1.0 },
  { id: 'asg-07', employeeId: 'emp-11', brandId: 'brand-02', processType: 'CUSTOMER_SUPPORT', role: 'PRIMARY', allocatedFTE: 1.0 },
  // Process split: emp-12 handles Retention
  { id: 'asg-08', employeeId: 'emp-12', brandId: 'brand-02', processType: 'RETENTION', role: 'PRIMARY', allocatedFTE: 1.0 },
  // emp-14 handles ACC
  { id: 'asg-09', employeeId: 'emp-14', brandId: 'brand-02', processType: 'ABANDONED_CART', role: 'PRIMARY', allocatedFTE: 1.0 },
  // Cross-brand backup: emp-09 (Lead) is BACKUP
  { id: 'asg-10', employeeId: 'emp-09', brandId: 'brand-02', processType: 'CUSTOMER_SUPPORT', role: 'BACKUP', allocatedFTE: 0.5 },

  // Brand 3: BoltAcoustics (Multi-staff)
  // Shared CS coverage: emp-26 and emp-27 both work CS
  { id: 'asg-11', employeeId: 'emp-26', brandId: 'brand-03', processType: 'CUSTOMER_SUPPORT', role: 'PRIMARY', allocatedFTE: 1.0 },
  { id: 'asg-12', employeeId: 'emp-27', brandId: 'brand-03', processType: 'CUSTOMER_SUPPORT', role: 'PRIMARY', allocatedFTE: 1.0 },
  // emp-29 handles NDR
  { id: 'asg-13', employeeId: 'emp-29', brandId: 'brand-03', processType: 'NDR', role: 'PRIMARY', allocatedFTE: 1.0 },
  // Cross-brand backup: emp-25 (Lead) is BACKUP
  { id: 'asg-14', employeeId: 'emp-25', brandId: 'brand-03', processType: 'CUSTOMER_SUPPORT', role: 'BACKUP', allocatedFTE: 0.5 },

  // Dedicated single-owner brands:
  // Brand 4: Urban Denim Co. -> emp-04 handles CS + ACC
  { id: 'asg-15', employeeId: 'emp-04', brandId: 'brand-04', processType: 'CUSTOMER_SUPPORT', role: 'PRIMARY', allocatedFTE: 1.0 },
  { id: 'asg-16', employeeId: 'emp-04', brandId: 'brand-04', processType: 'ABANDONED_CART', role: 'PRIMARY', allocatedFTE: 1.0 },

  // Brand 5: SoleCraft Footwear -> emp-06 handles CS
  { id: 'asg-17', employeeId: 'emp-06', brandId: 'brand-05', processType: 'CUSTOMER_SUPPORT', role: 'PRIMARY', allocatedFTE: 1.0 },

  // Brand 6: Linen & Loom -> emp-08 handles CS (also cross-assigned backup to Brand 4)
  { id: 'asg-18', employeeId: 'emp-08', brandId: 'brand-06', processType: 'CUSTOMER_SUPPORT', role: 'PRIMARY', allocatedFTE: 1.0 },
  { id: 'asg-19', employeeId: 'emp-08', brandId: 'brand-04', processType: 'CUSTOMER_SUPPORT', role: 'BACKUP', allocatedFTE: 0.5 },

  // Brand 7: DermaPure Lab -> emp-13 handles CS
  { id: 'asg-20', employeeId: 'emp-13', brandId: 'brand-07', processType: 'CUSTOMER_SUPPORT', role: 'PRIMARY', allocatedFTE: 1.0 },

  // Brand 8: AromaThera Scents -> emp-15 handles CS
  { id: 'asg-21', employeeId: 'emp-15', brandId: 'brand-08', processType: 'CUSTOMER_SUPPORT', role: 'PRIMARY', allocatedFTE: 1.0 },

  // Brand 9: KeshAyur Herbals -> emp-16 handles CS
  { id: 'asg-22', employeeId: 'emp-16', brandId: 'brand-09', processType: 'CUSTOMER_SUPPORT', role: 'PRIMARY', allocatedFTE: 1.0 },

  // Brand 10: NutriPulse Superfoods -> emp-18 handles CS + Retention
  { id: 'asg-23', employeeId: 'emp-18', brandId: 'brand-10', processType: 'CUSTOMER_SUPPORT', role: 'PRIMARY', allocatedFTE: 1.0 },
  { id: 'asg-24', employeeId: 'emp-18', brandId: 'brand-10', processType: 'RETENTION', role: 'PRIMARY', allocatedFTE: 1.0 },

  // Brand 11: ProVitality Vitamins -> emp-19 handles CS
  { id: 'asg-25', employeeId: 'emp-19', brandId: 'brand-11', processType: 'CUSTOMER_SUPPORT', role: 'PRIMARY', allocatedFTE: 1.0 },

  // Brand 12: MatchaOrigins Direct -> emp-20 handles CS
  { id: 'asg-26', employeeId: 'emp-20', brandId: 'brand-12', processType: 'CUSTOMER_SUPPORT', role: 'PRIMARY', allocatedFTE: 1.0 },

  // Pod Gamma cross-support & reserve specialists
  { id: 'asg-27', employeeId: 'emp-21', brandId: 'brand-10', processType: 'CUSTOMER_SUPPORT', role: 'BACKUP', allocatedFTE: 0.5 },
  { id: 'asg-28', employeeId: 'emp-22', brandId: 'brand-11', processType: 'CUSTOMER_SUPPORT', role: 'BACKUP', allocatedFTE: 0.5 },
  { id: 'asg-29', employeeId: 'emp-23', brandId: 'brand-12', processType: 'CUSTOMER_SUPPORT', role: 'BACKUP', allocatedFTE: 0.5 },
  { id: 'asg-30', employeeId: 'emp-24', brandId: 'brand-10', processType: 'RETENTION', role: 'BACKUP', allocatedFTE: 0.5 },

  // Brand 13: Zenith Smart Watches -> emp-28 handles CS + NDR
  { id: 'asg-31', employeeId: 'emp-28', brandId: 'brand-13', processType: 'CUSTOMER_SUPPORT', role: 'PRIMARY', allocatedFTE: 1.0 },
  { id: 'asg-32', employeeId: 'emp-28', brandId: 'brand-13', processType: 'NDR', role: 'PRIMARY', allocatedFTE: 1.0 },

  // Brand 14: Lumina Home Living -> emp-30 handles CS
  { id: 'asg-33', employeeId: 'emp-30', brandId: 'brand-14', processType: 'CUSTOMER_SUPPORT', role: 'PRIMARY', allocatedFTE: 1.0 },

  // Brand 15: TerraCook Stoneware -> emp-31 handles CS
  { id: 'asg-34', employeeId: 'emp-31', brandId: 'brand-15', processType: 'CUSTOMER_SUPPORT', role: 'PRIMARY', allocatedFTE: 1.0 },

  // Cross-brand & reserve for Pod Delta
  { id: 'asg-35', employeeId: 'emp-32', brandId: 'brand-14', processType: 'CUSTOMER_SUPPORT', role: 'BACKUP', allocatedFTE: 0.5 },
  { id: 'asg-36', employeeId: 'emp-33', brandId: 'brand-13', processType: 'NDR', role: 'BACKUP', allocatedFTE: 0.5 },
  // Cross-brand impact test: emp-33 also acts as secondary ACC specialist for Brand 1 in Pod 1
  { id: 'asg-37', employeeId: 'emp-33', brandId: 'brand-01', processType: 'ABANDONED_CART', role: 'SHARED', allocatedFTE: 0.5 },
];

export const SEED_PUBLIC_HOLIDAYS: PublicHoliday[] = [
  {
    date: '2026-11-09',
    name: 'Diwali Festival (Deepavali)',
    description: 'Major national public holiday.',
  },
  {
    date: '2026-11-10',
    name: 'Diwali Balipratipada / New Year',
    description: 'Festive regional bank holiday.',
  },
  {
    date: '2026-11-24',
    name: 'Guru Nanak Jayanti',
    description: 'Gazetted public holiday.',
  },
];

export const SEED_AVAILABILITIES: EmployeeAvailability[] = [
  // Intentional realistic leaves to demonstrate hard/soft conflicts and conflict resolution:
  // 1. emp-06 (Single owner of Brand 5 SoleCraft Footwear) takes planned leave on 2026-11-12 & 2026-11-13
  // Since Brand 5 has no assigned backup, this surfaces UNCOVERED_SINGLE_OWNER!
  {
    id: 'avail-01',
    employeeId: 'emp-06',
    date: '2026-11-12',
    type: 'PLANNED_LEAVE',
    reason: 'Family wedding out of town',
  },
  {
    id: 'avail-02',
    employeeId: 'emp-06',
    date: '2026-11-13',
    type: 'PLANNED_LEAVE',
    reason: 'Family wedding out of town',
  },

  // 2. emp-02 (Brand 1 CS) takes medical leave on 2026-11-16
  // Brand 1 CS requires 2 staff daily. emp-03 is scheduled, but with emp-02 on leave, coverage drops to 1 < 2!
  // Actionable suggestion: reassign backup emp-01 (Lead) or emp-05!
  {
    id: 'avail-03',
    employeeId: 'emp-02',
    date: '2026-11-16',
    type: 'PLANNED_LEAVE',
    reason: 'Dental surgery recovery',
  },

  // 3. emp-18 (Single owner of Brand 10 NutriPulse) has Comp-Off earned from working earlier holiday
  {
    id: 'avail-04',
    employeeId: 'emp-18',
    date: '2026-11-18',
    type: 'COMP_OFF',
    reason: 'Compensatory off earned from Diwali support shift',
  },

  // 4. emp-28 (Brand 13 CS+NDR) takes planned leave on 2026-11-20
  {
    id: 'avail-05',
    employeeId: 'emp-28',
    date: '2026-11-20',
    type: 'PLANNED_LEAVE',
    reason: 'Personal leave',
  },

  // 5. emp-11 (GlowBotanica Brand 2 CS) takes planned leave on 2026-11-27
  {
    id: 'avail-06',
    employeeId: 'emp-11',
    date: '2026-11-27',
    type: 'PLANNED_LEAVE',
    reason: 'Personal travel',
  },
];
