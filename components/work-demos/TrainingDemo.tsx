"use client";

import { useState } from "react";
import { DemoHeading, DemoStatus, useTrace } from "./Shared";

const exercises: {
  title: string;
  prompt: string;
  code: string;
  answers: string[];
  correct: string;
  explanation: string;
  wrong: Record<string, string>;
}[] = [
  {
    title: "Inspect before you commit",
    prompt:
      "You changed a file. Which command tells you what is modified or staged?",
    code: "$ git status\nOn branch feature/course-update\nChanges not staged for commit:\n  modified: lesson.md",
    answers: ["git status", "git push --force", "git clone"],
    correct: "git status",
    explanation:
      "git status shows the working tree and staging area. It does not publish or discard your changes.",
    wrong: {
      "git push --force":
        "It overwrites the remote branch and still tells you nothing about local changes.",
      "git clone": "It copies a repository you already have.",
    },
  },
  {
    title: "Undo only the mistake",
    prompt:
      "You edited wrong-file.md by accident. The change is not staged and your other edits are good. How do you discard just that change?",
    code: "$ git status\nChanges not staged for commit:\n  modified: lesson.md\n  modified: wrong-file.md",
    answers: ["git reset --hard", "git restore wrong-file.md", "git push --force"],
    correct: "git restore wrong-file.md",
    explanation:
      "git restore puts that one file back to its last committed state. Your edit to lesson.md stays.",
    wrong: {
      "git reset --hard":
        "It discards every uncommitted change, including the good edit to lesson.md, and there is no undo.",
      "git push --force":
        "It rewrites the remote branch. The accidental edit stays in your working tree.",
    },
  },
  {
    title: "Give the change its own branch",
    prompt:
      "You are about to start a new change. How do you create and switch to a feature branch?",
    code: "$ git switch -c feature/course-update\nSwitched to a new branch\n'feature/course-update'",
    answers: [
      "git reset --hard",
      "git switch -c feature/course-update",
      "git log",
    ],
    correct: "git switch -c feature/course-update",
    explanation:
      "A dedicated branch keeps the change separate while you work and gives a reviewer a focused comparison.",
    wrong: {
      "git reset --hard": "It throws away uncommitted work and creates no branch.",
      "git log": "It shows history. It does not create or switch branches.",
    },
  },
  {
    title: "Make the review useful",
    prompt: "Your change is ready. What should accompany the merge request?",
    code: "Change: clarify the setup exercise\nReason: make the next action explicit\nChecked: lesson, quiz and links",
    answers: [
      "Only a title",
      "A description of the change and what you checked",
      "A request to merge without review",
    ],
    correct: "A description of the change and what you checked",
    explanation:
      "Explain the change and the checks you ran so a reviewer can judge both intent and behavior.",
    wrong: {
      "Only a title": "A title alone leaves the reviewer guessing what you checked.",
      "A request to merge without review":
        "Skipping review removes the second pair of eyes the process depends on.",
    },
  },
];

export default function TrainingDemo() {
  const trace = useTrace();
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState(false);
  const [finished, setFinished] = useState(false);
  const exercise = exercises[step];
  const correct = answer === exercise.correct;
  return (
    <div className="demo-split">
      <div className="demo-main">
        <DemoHeading
          title={finished ? "Exercise complete" : exercise.title}
          detail={`Original sample lesson · Step ${step + 1} of ${exercises.length}`}
        />
        {finished ? (
          <>
            <DemoStatus tone="success">
              You inspected a change, undid only the mistake, chose a branch
              workflow and prepared a useful review. This sample does not
              record a course completion.
            </DemoStatus>
            <button
              className="demo-secondary"
              onClick={() => {
                trace("course", "Exercise restarted at step 1.", "info");
                setStep(0);
                setAnswer("");
                setChecked(false);
                setFinished(false);
              }}
            >
              Try the exercise again
            </button>
          </>
        ) : (
          <>
            <p>{exercise.prompt}</p>
            <fieldset className="demo-answer-options">
              <legend className="sr-only">Choose an answer</legend>
              {exercise.answers.map((value) => (
                <label key={value} data-selected={answer === value}>
                  <input
                    type="radio"
                    name="training-answer"
                    checked={answer === value}
                    onChange={() => {
                      setAnswer(value);
                      setChecked(false);
                    }}
                  />
                  {value}
                </label>
              ))}
            </fieldset>
            <div className="demo-actions">
              <button
                className="demo-button"
                disabled={!answer}
                onClick={() => {
                  setChecked(true);
                  if (correct)
                    trace("course", `Step ${step + 1} answered correctly. The explanation is shown before moving on.`, "ok");
                  else {
                    trace("course", `Step ${step + 1}: wrong answer. Feedback explains why; the learner stays on this step.`, "warn");
                  }
                }}
              >
                Check answer
              </button>
              {checked && correct && (
                <button
                  className="demo-secondary"
                  onClick={() => {
                    if (step === exercises.length - 1) {
                      setFinished(true);
                      trace("course", "All steps finished in the browser.", "ok");
                      trace("course", "No completion was sent to a learning record.", "info");
                    }
                    else {
                      setStep(step + 1);
                      setAnswer("");
                      setChecked(false);
                    }
                  }}
                >
                  {step === exercises.length - 1
                    ? "Finish exercise"
                    : "Next step"}
                </button>
              )}
            </div>
            {checked && (
              <DemoStatus tone={correct ? "success" : "warning"}>
                {correct
                  ? exercise.explanation
                  : `That does not solve this step. ${exercise.wrong[answer] ?? "Read the example and try another answer."}`}
              </DemoStatus>
            )}
          </>
        )}
      </div>
      <div className="demo-aside">
        <h4>An example to reason about</h4>
        <pre
          className="demo-code"
          role="region"
          aria-label="Example"
          tabIndex={0}
        >
          <code>{exercise.code}</code>
        </pre>
        <p className="demo-caption">
          The lesson and examples were written for this portfolio. No commands
          are executed.
        </p>
      </div>
    </div>
  );
}
