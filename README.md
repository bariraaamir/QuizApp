# Quiz App

A mobile quiz app built with React Native (Expo). Users can create their own questions, import questions from the internet, play a quiz, and see their score history. All data is stored on the phone, so it stays after the app is closed.

## Features

- Add, edit, delete and list quiz questions (full CRUD)
- Play a quiz with questions in random order, with a progress bar
- Score is saved after every quiz, with a score history screen
- Input validation with error messages (empty question, missing options, no correct answer selected, no answer chosen while playing)
- Local storage with SQLite, so data stays after the app is closed
- Search questions by text or category
- Dark mode and light mode (toggle on the Home screen)
- Import questions from the internet using the Open Trivia DB API
- Clean card-based design with icons

## Screenshots

| Home (Light)                   | Home (Dark)                    | Add Question                 |
| ------------------------------ | ------------------------------ | ---------------------------- |
| ![Home](screenshots/home.jpeg) | ![Dark](screenshots/dark.jpeg) | ![Add](screenshots/add.jpeg) |

| Play Quiz                      | Result                             | Light Mode                       |
| ------------------------------ | ---------------------------------- | -------------------------------- |
| ![Play](screenshots/play.jpeg) | ![Result](screenshots/result.jpeg) | ![Light](screenshots/light.jpeg) |

## Screens

1. **Home**: list of questions, search bar, and buttons to add, import, play, view history and switch theme
2. **Add / Edit Question**: form with validation (one screen used for both adding and editing)
3. **Play Quiz**: one question at a time with a progress bar
4. **Result**: final score and score history

## Tech Stack

- React Native with Expo and TypeScript
- Expo Router (navigation)
- expo-sqlite (local database)
- @expo/vector-icons (icons)
- Open Trivia DB (free public API, no key needed)

## Project Structure

```
src/
  app/
    _layout.tsx     navigation and theme setup
    index.tsx       Home screen
    edit.tsx        Add / Edit screen
    play.tsx        Quiz screen
    result.tsx      Result and history screen
  components/
    AppButton.tsx   reusable button
  db/
    database.ts     SQLite setup and all database functions
  api.ts            fetches questions from Open Trivia DB
  theme.tsx         light and dark colors
```

## Data Storage

Data is saved in a local SQLite database (`quiz.db`) with two tables:

- `questions`: id, category, text, option1 to option4, correctIndex
- `scores`: id, date, score, total

## Input Validation

- A question cannot be saved without question text
- Option 1 and Option 2 are required
- A correct answer must be selected, and it cannot be an empty option
- During a quiz, an answer must be selected before moving on
- Import shows a clear message if there is no internet connection

## How to Run

1. Install [Node.js](https://nodejs.org) (LTS version) and the **Expo Go** app on your phone.
2. Clone the project and install the packages:
   ```bash
   git clone https://github.com/bariraaamir/QuizApp.git
   cd QuizApp
   npm install
   ```
3. Start the app:
   ```bash
   npx expo start
   ```
4. Scan the QR code with Expo Go. The phone and the computer must be on the same WiFi.

## APK

Download the APK: [(https://expo.dev/accounts/bariraaamir/projects/QuizApp/builds/a827fd0e-9816-4fe9-ae65-1608fffd5603)]

## Demo Video

Watch the demo: (https://drive.google.com/file/d/1lKRfSrbk60n1qGgeYLzXEocdNITbuOJP/view?usp=drivesdk)

## Author

Barira Aamir
