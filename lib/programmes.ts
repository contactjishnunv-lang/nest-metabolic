import { CARE_PLAN_SUPPORT } from "./care-plans";

export type Programme = {
  id: string;
  name: string;
  strapline: string;
  description: string;
  services: readonly string[];
  icon: "activity" | "thyroid" | "metabolic" | "women" | "bone" | "pituitary" | "male";
  image?: {
    src: string;
    alt: string;
    position?: string;
  };
  featured?: boolean;
  currentCareNote?: string;
};

export const programmes: readonly Programme[] = [
  {
    id: "diabetes-prediabetes",
    name: "Diabetes & Prediabetes Care",
    strapline: "Personalised Care for Better Diabetes Management",
    description: "Planned clinician-led care focused on blood glucose management, treatment review and ongoing metabolic health.",
    services: [
      "Type 2 Diabetes Management & Follow-up",
      "Prediabetes Assessment & Care",
      "Blood Glucose & CGM Review",
      "Medication Review & Optimisation",
      "Gestational Diabetes Follow-up",
      "Diabetes Complication Screening Guidance",
    ],
    icon: "activity",
    image: {
      src: "/programme-diabetes.png",
      alt: "A clinician and patient reviewing an unbranded glucose trend chart together",
      position: "center 45%",
    },
    featured: true,
  },
  {
    id: "thyroid-disorders",
    name: "Thyroid Disorders",
    strapline: "Comprehensive Thyroid Care",
    description: "Planned assessment, treatment review and ongoing monitoring for thyroid conditions.",
    services: [
      "Hypothyroidism Management",
      "Stable Hyperthyroidism Follow-up",
      "Thyroid Function Test Interpretation",
      "Medication Review & Monitoring",
      "Thyroid Disorders During Pregnancy",
    ],
    icon: "thyroid",
    image: {
      src: "/programme-thyroid.png",
      alt: "A clinician explaining a thyroid scan to a patient",
      position: "center 46%",
    },
  },
  {
    id: "obesity-metabolic-health",
    name: "Obesity & Metabolic Health",
    strapline: "Personalised Weight & Metabolic Care",
    description: "Expanded metabolic-health services under development, complementing ObeNext's existing metabolic-care focus.",
    services: [
      "Medical Weight Management",
      "GLP-1 Therapy Assessment & Follow-up",
      "Insulin Resistance Evaluation",
      "Fatty Liver Management",
      "Dyslipidaemia Assessment & Follow-up",
      "Long-term Metabolic Health Monitoring",
    ],
    icon: "metabolic",
    image: {
      src: "/programme-metabolic-health.png",
      alt: "A woman completing a guided resistance exercise in a bright wellness studio",
      position: "center 45%",
    },
    currentCareNote: `ObeNext's current Initial Metabolic Assessment, ObeNext Start and ObeNext Progress with ${CARE_PLAN_SUPPORT}, and GLP-1 care remain available. The expanded services listed here are planned additions.`,
  },
  {
    id: "womens-hormonal-health",
    name: "Women’s Hormonal Health",
    strapline: "Care Through Every Stage of Life",
    description: "Planned endocrine care addressing reproductive and metabolic hormonal concerns.",
    services: [
      "PCOS Assessment & Follow-up",
      "Menstrual & Hormonal Irregularities",
      "Hormonal Investigation & Report Review",
      "Menopause Management",
      "Preconception Endocrine Counselling",
    ],
    icon: "women",
    image: {
      src: "/programme-womens-hormones.png",
      alt: "A woman discussing hormonal health with a clinician in a private consultation",
      position: "center 42%",
    },
  },
  {
    id: "bone-mineral-metabolism",
    name: "Bone & Mineral Metabolism",
    strapline: "Supporting Long-term Bone Health",
    description: "Planned consultations addressing bone strength, calcium balance and mineral metabolism.",
    services: [
      "Vitamin D Deficiency Management",
      "Osteoporosis Assessment & Follow-up",
      "Calcium & Parathyroid Report Review",
      "Bone & Mineral Health Monitoring",
      "Long-term Bone Health Guidance",
    ],
    icon: "bone",
    image: {
      src: "/programme-bone-health.png",
      alt: "An older woman and clinician reviewing a bone density image",
      position: "center 44%",
    },
  },
  {
    id: "pituitary-disorders",
    name: "Pituitary Disorders",
    strapline: "Specialist Hormonal Follow-up",
    description: "Planned review and follow-up for established, stable pituitary-related hormonal conditions.",
    services: [
      "Stable Hyperprolactinaemia Follow-up",
      "Pituitary Hormone Report Review",
    ],
    icon: "pituitary",
    image: {
      src: "/programme-pituitary.png",
      alt: "A clinician showing the pituitary region on an unbranded brain scan",
      position: "center 44%",
    },
  },
  {
    id: "male-hormonal-health",
    name: "Male Hormonal Health",
    strapline: "Personalised Male Endocrine Care",
    description: "Planned assessment and follow-up of male hormonal concerns.",
    services: [
      "Testosterone & Hormonal Report Review",
      "Hormonal Imbalance Assessment",
      "Follow-up of Established Hormonal Disorders",
      "Treatment Review & Monitoring",
    ],
    icon: "male",
    image: {
      src: "/programme-male-hormones.png",
      alt: "A man and endocrinologist reviewing a hormone trend report together",
      position: "center 44%",
    },
    featured: true,
  },
] as const;
