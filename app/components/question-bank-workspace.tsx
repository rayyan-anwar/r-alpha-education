"use client";

import { useMemo, useState } from "react";

type Question = { prompt: string; options: string[]; answer: number; explanation: string };
type Bank = { id: string; title: string; level: string; subject: string; questions: Question[] };

const banks: Bank[] = [
  { id: "class10-science", title: "Class 10 · Science", level: "School", subject: "Physics, Chemistry and Biology", questions: [
    { prompt: "Which process releases oxygen during photosynthesis?", options: ["Absorption of carbon dioxide", "Photolysis of water", "Glucose breakdown", "Transpiration"], answer: 1, explanation: "Light energy splits water molecules during the light reaction, releasing oxygen." },
    { prompt: "The SI unit of electric resistance is:", options: ["Volt", "Ampere", "Ohm", "Watt"], answer: 2, explanation: "Resistance is measured in ohms (Ω)." },
    { prompt: "Which pH value represents a neutral solution at 25°C?", options: ["0", "5", "7", "14"], answer: 2, explanation: "At 25°C, a neutral aqueous solution has pH 7." },
    { prompt: "Which part of the nephron filters blood?", options: ["Glomerulus", "Collecting duct", "Loop of Henle", "Ureter"], answer: 0, explanation: "Blood filtration takes place in the glomerulus into Bowman's capsule." },
    { prompt: "A concave mirror forms a virtual, erect and enlarged image when the object is:", options: ["Beyond centre of curvature", "At centre of curvature", "Between focus and pole", "At infinity"], answer: 2, explanation: "An object placed between the pole and focus of a concave mirror forms a virtual, erect, magnified image." }
  ]},
  { id: "bca-computer-science", title: "BCA · Computer Science", level: "Undergraduate", subject: "Programming, DBMS and Networks", questions: [
    { prompt: "Which data structure follows FIFO order?", options: ["Stack", "Queue", "Tree", "Graph"], answer: 1, explanation: "A queue removes elements in the same order they were inserted: first in, first out." },
    { prompt: "Which SQL command is used to retrieve rows?", options: ["UPDATE", "INSERT", "SELECT", "ALTER"], answer: 2, explanation: "SELECT retrieves data from one or more database tables." },
    { prompt: "What is the time complexity of binary search on a sorted array?", options: ["O(n)", "O(log n)", "O(n²)", "O(1) always"], answer: 1, explanation: "Binary search halves the remaining search interval at each step." },
    { prompt: "Which protocol provides reliable, ordered byte-stream delivery?", options: ["UDP", "IP", "TCP", "DNS"], answer: 2, explanation: "TCP provides connection-oriented, reliable and ordered delivery." },
    { prompt: "In object-oriented programming, bundling data with methods is called:", options: ["Inheritance", "Encapsulation", "Polymorphism", "Compilation"], answer: 1, explanation: "Encapsulation groups state and behaviour and controls access to internal state." }
  ]},
  { id: "upsc-foundation", title: "UPSC · General Studies Foundation", level: "Competitive exam", subject: "Polity, Geography, History and Economy", questions: [
    { prompt: "Fundamental Rights are primarily contained in which part of the Indian Constitution?", options: ["Part II", "Part III", "Part IV", "Part IVA"], answer: 1, explanation: "Part III, Articles 12–35, contains the Fundamental Rights." },
    { prompt: "The Tropic of Cancer passes through how many Indian states?", options: ["6", "7", "8", "9"], answer: 2, explanation: "It passes through eight states: Gujarat, Rajasthan, Madhya Pradesh, Chhattisgarh, Jharkhand, West Bengal, Tripura and Mizoram." },
    { prompt: "Who presides over a joint sitting of the two Houses of Parliament?", options: ["President", "Vice-President", "Speaker of Lok Sabha", "Chief Justice of India"], answer: 2, explanation: "The Speaker of the Lok Sabha presides over a joint sitting under Article 108." },
    { prompt: "Repo rate is the rate at which:", options: ["Banks lend to customers", "RBI lends short-term funds to banks against eligible securities", "Government borrows from the public", "Banks lend to one another without collateral"], answer: 1, explanation: "The policy repo rate is the rate at which RBI provides liquidity to banks against eligible collateral under the repo framework." },
    { prompt: "The Permanent Settlement of Bengal was introduced in 1793 by:", options: ["Lord Wellesley", "Lord Cornwallis", "Warren Hastings", "Lord Dalhousie"], answer: 1, explanation: "Lord Cornwallis implemented the Permanent Settlement in 1793." }
  ]},
  { id: "ssc-aptitude", title: "SSC · Quantitative & Reasoning", level: "Competitive exam", subject: "Arithmetic and logical reasoning", questions: [
    { prompt: "A train 120 m long crosses a pole in 6 seconds. Its speed is:", options: ["60 km/h", "72 km/h", "80 km/h", "90 km/h"], answer: 1, explanation: "Speed = 120/6 = 20 m/s. Converting: 20 × 18/5 = 72 km/h." },
    { prompt: "The average of five consecutive integers is 18. The largest integer is:", options: ["18", "19", "20", "21"], answer: 2, explanation: "The middle integer is the average, 18. The sequence is 16, 17, 18, 19, 20." },
    { prompt: "Find the next term: 4, 9, 19, 39, __", options: ["59", "69", "79", "89"], answer: 2, explanation: "Each term is previous term × 2 + 1. Therefore 39 × 2 + 1 = 79." },
    { prompt: "If 40% of a number is 72, the number is:", options: ["160", "170", "180", "190"], answer: 2, explanation: "Number = 72 ÷ 0.4 = 180." },
    { prompt: "Choose the odd one out:", options: ["Square", "Triangle", "Circle", "Cube"], answer: 3, explanation: "Cube is three-dimensional; the others are two-dimensional plane figures." }
  ]}
];

export function QuestionBankWorkspace() {
  const [bankId, setBankId] = useState(banks[0].id);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const bank = useMemo(() => banks.find((item) => item.id === bankId) ?? banks[0], [bankId]);
  const correct = bank.questions.reduce((count, question, index) => count + (answers[index] === question.answer ? 1 : 0), 0);
  const answered = Object.keys(answers).length;
  const changeBank = (value: string) => { setBankId(value); setAnswers({}); setSubmitted(false); };
  return <section className="question-bank">
    <div className="question-bank-heading"><span className="eyebrow">QUESTION BANK · ORIGINAL PRACTICE</span><h2>Choose your <em>subject.</em></h2><p>Practice by class, degree or competitive-exam pathway. These are original learning questions, not official PYQs. Exam-specific official papers will be labelled separately after source verification.</p></div>
    <div className="question-bank-controls">
      <label>Practice track<select value={bankId} onChange={(event) => changeBank(event.target.value)}>{banks.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
      <div><small>{bank.level}</small><strong>{bank.subject}</strong></div>
      <div><small>QUESTION PROGRESS</small><strong>{answered} / {bank.questions.length} answered</strong></div>
    </div>
    {bank.questions.map((question, index) => <fieldset className="bank-question" key={bank.id + index} disabled={submitted}>
      <legend><span>{String(index + 1).padStart(2, "0")}</span>{question.prompt}</legend>
      <div className="bank-options">{question.options.map((option, optionIndex) => <label key={option} className={submitted && optionIndex === question.answer ? "is-correct" : submitted && answers[index] === optionIndex ? "is-wrong" : ""}><input type="radio" name={bank.id + "-q" + index} checked={answers[index] === optionIndex} onChange={() => setAnswers((current) => ({ ...current, [index]: optionIndex }))}/><span>{option}</span></label>)}</div>
      {submitted && <p className="bank-explanation"><strong>{answers[index] === question.answer ? "Correct" : "Correct answer: " + question.options[question.answer]}</strong> · {question.explanation}</p>}
    </fieldset>)}
    <div className="question-bank-actions">{!submitted ? <button className="button button-dark" type="button" disabled={answered === 0} onClick={() => setSubmitted(true)}>Check answers <span>↗</span></button> : <><p className="practice-result">Score <strong>{correct} / {bank.questions.length}</strong></p><button className="button button-dark" type="button" onClick={() => {setAnswers({});setSubmitted(false);}}>Retry set <span>↻</span></button></>}</div>
    <p className="roadmap-footnote">Current bank: {banks.length} tracks · {banks.reduce((sum, item) => sum + item.questions.length, 0)} original questions. This first release checks answers in the browser; account-wide attempt analytics and verified PYQ imports are separate pending work.</p>
  </section>;
}
