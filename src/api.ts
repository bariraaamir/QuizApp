import { Question } from "./db/database";

// Open Trivia DB: 10 multiple-choice questions.
// encode=url3986 avoids HTML symbols like &quot; in the text.
const API_URL =
  "https://opentdb.com/api.php?amount=10&type=multiple&encode=url3986";

// Shape of one question returned by the API
type ApiQuestion = {
  category: string;
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
};

// Mix the options so the correct answer is not always first
function shuffle<T>(items: T[]): T[] {
  return [...items].sort(() => Math.random() - 0.5);
}

// Download questions from the internet and convert them to our Question shape
export async function fetchTriviaQuestions(): Promise<Question[]> {
  const response = await fetch(API_URL);
  if (!response.ok)
    throw new Error("Could not reach the server. Please try again.");

  const data = await response.json();

  // The API allows one request every 5 seconds
  if (data.response_code === 5)
    throw new Error("Too many requests. Please wait 5 seconds and try again.");
  if (data.response_code !== 0)
    throw new Error("No questions received. Please try again.");

  return (data.results as ApiQuestion[]).map((item) => {
    const correct = decodeURIComponent(item.correct_answer);
    const wrong = item.incorrect_answers.map((a) => decodeURIComponent(a));
    const options = shuffle([correct, ...wrong]);

    return {
      category: decodeURIComponent(item.category),
      text: decodeURIComponent(item.question),
      option1: options[0],
      option2: options[1],
      option3: options[2] ?? "",
      option4: options[3] ?? "",
      correctIndex: options.indexOf(correct), // position of the right answer after shuffling
    };
  });
}
