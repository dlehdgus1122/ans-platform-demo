import rules from "./visa-rules.json";

export type QuestionId =
  | "purpose"
  | "age"
  | "education"
  | "occupation"
  | "experience"
  | "english"
  | "currentVisa";

export interface Question {
  id: QuestionId;
  title: string;
  subtitle?: string;
  options: { value: string; label: string }[];
}

export const questions: Question[] = [
  {
    id: "purpose",
    title: "What brings you to Australia?",
    subtitle: "Pick the goal that matters most to you right now.",
    options: [
      { value: "work", label: "Work — find a job in Australia" },
      { value: "study", label: "Study — enrol in a course" },
      { value: "migrate", label: "Migrate — permanent residency" },
      { value: "whv", label: "Working Holiday — work & travel" },
    ],
  },
  {
    id: "age",
    title: "How old are you?",
    options: [
      { value: "18-24", label: "18–24" },
      { value: "25-32", label: "25–32" },
      { value: "33-44", label: "33–44" },
      { value: "45+", label: "45 or older" },
    ],
  },
  {
    id: "education",
    title: "What is your highest qualification?",
    options: [
      { value: "highschool", label: "High school" },
      { value: "diploma", label: "Diploma / Associate degree" },
      { value: "bachelor", label: "Bachelor's degree" },
      { value: "masters", label: "Master's degree or higher" },
    ],
  },
  {
    id: "occupation",
    title: "Which field do you work in?",
    options: [
      { value: "it", label: "IT & Software" },
      { value: "nursing", label: "Nursing & Healthcare" },
      { value: "trades", label: "Construction & Trades" },
      { value: "engineering", label: "Engineering" },
      { value: "hospitality", label: "Hospitality & Culinary" },
      { value: "finance", label: "Finance & Business" },
      { value: "other", label: "Other" },
    ],
  },
  {
    id: "experience",
    title: "How many years of work experience do you have?",
    subtitle: "In your main occupation.",
    options: [
      { value: "none", label: "None yet" },
      { value: "1-2", label: "1–2 years" },
      { value: "3-5", label: "3–5 years" },
      { value: "5-8", label: "5–8 years" },
      { value: "8+", label: "More than 8 years" },
    ],
  },
  {
    id: "english",
    title: "What is your English level?",
    subtitle: "IELTS or equivalent.",
    options: [
      { value: "none", label: "Limited English" },
      { value: "5.0-5.5", label: "IELTS 5.0–5.5" },
      { value: "6.0-6.5", label: "IELTS 6.0–6.5" },
      { value: "7.0+", label: "IELTS 7.0 or higher" },
      { value: "not-taken", label: "Haven't taken a test" },
    ],
  },
  {
    id: "currentVisa",
    title: "What is your current visa status?",
    options: [
      { value: "offshore", label: "Outside Australia" },
      { value: "whv", label: "Working Holiday (417/462)" },
      { value: "student", label: "Student visa (500)" },
      { value: "other-temp", label: "Other temporary visa" },
    ],
  },
];

export type Answers = Partial<Record<QuestionId, string>>;

export interface PathwayResult {
  id: string;
  code: string;
  name: string;
  summary: string;
  timeline: string;
  requirements: string[];
  score: number;
  fit: "High" | "Medium" | "Low";
}

export function scoreAnswers(answers: Answers): PathwayResult[] {
  const pathways = rules.pathways as Record<
    string,
    { code: string; name: string; summary: string; timeline: string; requirements: string[]; base: number }
  >;
  const weights = rules.weights as Record<string, Record<string, Record<string, number>>>;

  const scores: Record<string, number> = {};
  for (const id of Object.keys(pathways)) scores[id] = pathways[id].base;

  for (const [qid, answer] of Object.entries(answers)) {
    if (!answer) continue;
    const table = weights[qid]?.[answer];
    if (!table) continue;
    for (const [pid, w] of Object.entries(table)) {
      scores[pid] = (scores[pid] ?? 0) + w;
    }
  }

  return Object.entries(scores)
    .map(([id, score]) => ({
      id,
      ...pathways[id],
      score,
      fit: (score >= 70 ? "High" : score >= 45 ? "Medium" : "Low") as PathwayResult["fit"],
    }))
    .filter((p) => p.score > 20)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

export const DISCLAIMER =
  "This result is a general guide only. An accurate assessment of your visa options requires a consultation with a professional.";
