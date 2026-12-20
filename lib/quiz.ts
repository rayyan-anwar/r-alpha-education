export type QuizQuestion = {
  topic: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
};

export const starterQuizKey = "mixed-aptitude-starter-v1";
export const starterQuizDurationSeconds = 15 * 60;

export const starterQuestions: QuizQuestion[] = [
  { topic: "Quantitative aptitude", prompt: "A number is increased by 20% and becomes 240. What was the original number?", options: ["180", "190", "200", "220"], answer: 2, explanation: "Original × 1.20 = 240, so the original is 240 ÷ 1.20 = 200." },
  { topic: "Reasoning", prompt: "Find the next number: 3, 6, 12, 24, __", options: ["30", "36", "42", "48"], answer: 3, explanation: "Each term is twice the previous term. 24 × 2 = 48." },
  { topic: "English", prompt: "Choose the grammatically correct sentence.", options: ["She have completed the work.", "She has completed the work.", "She having completed the work.", "She complete the work yesterday."], answer: 1, explanation: "The singular subject 'she' takes 'has' in the present perfect tense." },
  { topic: "General awareness", prompt: "Which part of the Indian Constitution deals with Fundamental Rights?", options: ["Part I", "Part II", "Part III", "Part IV"], answer: 2, explanation: "Fundamental Rights are set out in Part III of the Constitution." },
  { topic: "Quantitative aptitude", prompt: "What is 15% of 360?", options: ["36", "45", "54", "60"], answer: 2, explanation: "0.15 × 360 = 54." },
  { topic: "Reasoning", prompt: "If all roses are flowers and some flowers fade quickly, which statement must be true?", options: ["All roses fade quickly.", "Some roses fade quickly.", "All roses are flowers.", "No flowers are roses."], answer: 2, explanation: "Only the first premise guarantees that every rose belongs to the set of flowers." },
  { topic: "English", prompt: "Choose the closest meaning of 'concise'.", options: ["Brief and clear", "Confusing", "Unnecessarily long", "Uncertain"], answer: 0, explanation: "'Concise' means expressing something clearly in few words." },
  { topic: "General awareness", prompt: "The Reserve Bank of India began operations in which year?", options: ["1925", "1935", "1947", "1950"], answer: 1, explanation: "The Reserve Bank of India commenced operations on 1 April 1935." },
  { topic: "Quantitative aptitude", prompt: "The ratio of two numbers is 3:5 and their sum is 64. What is the smaller number?", options: ["20", "24", "32", "40"], answer: 1, explanation: "There are 8 equal parts. Each part is 64 ÷ 8 = 8, so the smaller number is 3 × 8 = 24." },
  { topic: "Quantitative aptitude", prompt: "What simple interest is earned on ₹5,000 at 8% per year for 2 years?", options: ["₹600", "₹700", "₹800", "₹900"], answer: 2, explanation: "Simple interest = principal × rate × time ÷ 100 = 5,000 × 8 × 2 ÷ 100 = ₹800." },
  { topic: "Quantitative aptitude", prompt: "An item marked at ₹800 is sold at a 10% discount. What is its selling price?", options: ["₹700", "₹710", "₹720", "₹740"], answer: 2, explanation: "The discount is ₹80, so the selling price is ₹800 − ₹80 = ₹720." },
  { topic: "Quantitative aptitude", prompt: "What is the average of 12, 15, 18 and 21?", options: ["15", "16", "16.5", "17"], answer: 2, explanation: "The sum is 66. Dividing by 4 gives an average of 16.5." },
  { topic: "Reasoning", prompt: "Find the next number: 2, 5, 10, 17, 26, __", options: ["34", "35", "36", "37"], answer: 3, explanation: "The differences are 3, 5, 7 and 9. The next difference is 11, giving 37." },
  { topic: "Reasoning", prompt: "Find the next letter: C, E, H, L, Q, __", options: ["U", "V", "W", "X"], answer: 2, explanation: "The forward steps increase by one: +2, +3, +4, +5, then +6. Q + 6 is W." },
  { topic: "Reasoning", prompt: "If today is Monday, what day will it be 45 days from today?", options: ["Tuesday", "Wednesday", "Thursday", "Friday"], answer: 2, explanation: "45 days is 6 weeks and 3 days. Three days after Monday is Thursday." },
  { topic: "Reasoning", prompt: "A is taller than B, B is taller than C, and C is taller than D. Who is tallest?", options: ["A", "B", "C", "D"], answer: 0, explanation: "The given comparisons establish A > B > C > D." },
  { topic: "English", prompt: "Choose the correct passive form: 'The team completed the report.'", options: ["The report completed the team.", "The report was completed by the team.", "The report has completing by the team.", "The team was completed by the report."], answer: 1, explanation: "The object becomes the subject, and the simple past passive uses 'was completed'." },
  { topic: "English", prompt: "Choose the closest meaning of 'mitigate'.", options: ["Increase", "Ignore", "Reduce in severity", "Predict"], answer: 2, explanation: "To mitigate something is to make it less severe, harmful or serious." },
  { topic: "English", prompt: "Choose the grammatically correct sentence.", options: ["Neither of the answers are correct.", "Neither of the answers is correct.", "Neither answers is correct.", "Neither of answers are correct."], answer: 1, explanation: "'Neither' is singular in this construction, so it takes 'is'." },
  { topic: "English", prompt: "Choose the correctly spelled word.", options: ["Accomodation", "Acommodation", "Accommodation", "Accommadation"], answer: 2, explanation: "The correct spelling is 'accommodation', with double c and double m." },
  { topic: "General awareness", prompt: "Which bodies, together with the President of India, constitute Parliament?", options: ["Supreme Court and Lok Sabha", "Lok Sabha and Rajya Sabha", "Cabinet and Rajya Sabha", "Election Commission and Lok Sabha"], answer: 1, explanation: "The Constitution defines Parliament as consisting of the President and two Houses: Lok Sabha and Rajya Sabha." },
  { topic: "General awareness", prompt: "The Directive Principles of State Policy are contained in which part of the Indian Constitution?", options: ["Part II", "Part III", "Part IV", "Part V"], answer: 2, explanation: "Directive Principles of State Policy are set out in Part IV." },
  { topic: "General awareness", prompt: "In which year was the Reserve Bank of India nationalised?", options: ["1935", "1947", "1949", "1951"], answer: 2, explanation: "The Reserve Bank of India was nationalised on 1 January 1949." },
  { topic: "General awareness", prompt: "Which Constitutional Amendment added the Fundamental Duties?", options: ["24th Amendment", "42nd Amendment", "44th Amendment", "52nd Amendment"], answer: 1, explanation: "The 42nd Constitutional Amendment Act, 1976 added Fundamental Duties." },
];

export type MockTestSection = {
  id: string;
  title: string;
  topic: string;
};

export type MockTestConfig = {
  quizKey: string;
  title: string;
  durationSeconds: number;
  marksPerCorrect: number;
  negativeMarkPerWrong: number;
  sections: MockTestSection[];
};

export type MockTestResult = {
  score: number;
  maxScore: number;
  correct: number;
  wrong: number;
  unanswered: number;
  sectionBreakdown: Record<string, { correct: number; wrong: number; unanswered: number; score: number; maxScore: number }>;
};

export const starterQuizConfig: MockTestConfig = {
  quizKey: starterQuizKey,
  title: "Mixed aptitude starter",
  durationSeconds: starterQuizDurationSeconds,
  marksPerCorrect: 1,
  negativeMarkPerWrong: 0,
  sections: [
    { id: "quantitative", title: "Quantitative aptitude", topic: "Quantitative aptitude" },
    { id: "reasoning", title: "Logical reasoning", topic: "Reasoning" },
    { id: "english", title: "English language", topic: "English" },
    { id: "general-awareness", title: "General awareness", topic: "General awareness" },
  ],
};

export function calculateMockTestResult(
  answers: Array<number | null>,
  config: MockTestConfig = starterQuizConfig,
  questions: QuizQuestion[] = starterQuestions,
): MockTestResult {
  if (answers.length !== questions.length) throw new Error("Answer count must match the mock-test question count.");
  if (!Number.isFinite(config.marksPerCorrect) || config.marksPerCorrect <= 0
      || !Number.isFinite(config.negativeMarkPerWrong) || config.negativeMarkPerWrong < 0) {
    throw new Error("Mock-test marking configuration is invalid.");
  }

  const sectionBreakdown: MockTestResult["sectionBreakdown"] = Object.fromEntries(
    config.sections.map((section) => [section.id, {
      correct: 0,
      wrong: 0,
      unanswered: 0,
      score: 0,
      maxScore: 0,
    }]),
  );

  let correct = 0;
  let wrong = 0;
  let unanswered = 0;

  questions.forEach((question, index) => {
    const answer = answers[index] ?? null;
    const section = config.sections.find((item) => item.topic === question.topic);
    if (!section) throw new Error(`Question topic "${question.topic}" is not mapped to a mock-test section.`);
    const stats = sectionBreakdown[section.id];
    stats.maxScore += config.marksPerCorrect;
    if (answer === null) {
      unanswered += 1;
      stats.unanswered += 1;
    } else if (answer === question.answer) {
      correct += 1;
      stats.correct += 1;
      stats.score += config.marksPerCorrect;
    } else {
      wrong += 1;
      stats.wrong += 1;
      stats.score -= config.negativeMarkPerWrong;
    }
  });

  const maxScore = questions.length * config.marksPerCorrect;
  const score = Math.max(0, Number((correct * config.marksPerCorrect - wrong * config.negativeMarkPerWrong).toFixed(2)));
  for (const stats of Object.values(sectionBreakdown)) {
    stats.score = Math.max(0, Number(stats.score.toFixed(2)));
  }

  return { score, maxScore, correct, wrong, unanswered, sectionBreakdown };
}
