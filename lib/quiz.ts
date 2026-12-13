export type QuizQuestion = {
  topic: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
};

export const starterQuizKey = "mixed-aptitude-starter-v1";
export const starterQuizDurationSeconds = 10 * 60;

export const starterQuestions: QuizQuestion[] = [
  { topic: "Quantitative aptitude", prompt: "A number is increased by 20% and becomes 240. What was the original number?", options: ["180", "190", "200", "220"], answer: 2, explanation: "Original × 1.20 = 240, so the original is 240 ÷ 1.20 = 200." },
  { topic: "Reasoning", prompt: "Find the next number: 3, 6, 12, 24, __", options: ["30", "36", "42", "48"], answer: 3, explanation: "Each term is twice the previous term. 24 × 2 = 48." },
  { topic: "English", prompt: "Choose the grammatically correct sentence.", options: ["She have completed the work.", "She has completed the work.", "She having completed the work.", "She complete the work yesterday."], answer: 1, explanation: "The singular subject 'she' takes 'has' in the present perfect tense." },
  { topic: "General awareness", prompt: "Which part of the Indian Constitution deals with Fundamental Rights?", options: ["Part I", "Part II", "Part III", "Part IV"], answer: 2, explanation: "Fundamental Rights are set out in Part III of the Constitution." },
  { topic: "Quantitative aptitude", prompt: "What is 15% of 360?", options: ["36", "45", "54", "60"], answer: 2, explanation: "0.15 × 360 = 54." },
  { topic: "Reasoning", prompt: "If all roses are flowers and some flowers fade quickly, which statement must be true?", options: ["All roses fade quickly.", "Some roses fade quickly.", "All roses are flowers.", "No flowers are roses."], answer: 2, explanation: "Only the first premise guarantees that every rose belongs to the set of flowers." },
  { topic: "English", prompt: "Choose the closest meaning of 'concise'.", options: ["Brief and clear", "Confusing", "Unnecessarily long", "Uncertain"], answer: 0, explanation: "'Concise' means expressing something clearly in few words." },
  { topic: "General awareness", prompt: "The Reserve Bank of India began operations in which year?", options: ["1925", "1935", "1947", "1950"], answer: 1, explanation: "The Reserve Bank of India commenced operations on 1 April 1935." },
];
