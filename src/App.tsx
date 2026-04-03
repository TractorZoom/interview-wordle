import React, { useState, useEffect, useCallback } from "react";

const WORD_LENGTH = 5;
const MAX_GUESSES = 6;
const SOLUTION = "REACT";

type LetterStatus = "correct" | "present" | "absent" | "empty";

interface FormattedLetter {
  key: string;
  status: LetterStatus;
}

const useWordle = (solution: string) => {
  const [guesses, setGuesses] = useState<FormattedLetter[][]>([]);
  const [currentGuess, setCurrentGuess] = useState<string>("");
  const [isGameOver, setIsGameOver] = useState<boolean>(false);

  const addNewGuess = useCallback(
    async (guess: string) => {
      const response = await fetch("/api/format-guess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guess }),
      });
      const formatted = (await response.json()) as FormattedLetter[];
      setGuesses((prev) => [...prev, formatted]);
      setCurrentGuess("");

      if (guess === solution || guesses.length + 1 === MAX_GUESSES) {
        setIsGameOver(true);
      }
    },
    [solution, guesses.length],
  );

  const handleKeyup = useCallback(
    ({ key }: KeyboardEvent) => {
      if (isGameOver) return;

      if (key === "Enter") {
        if (currentGuess.length !== WORD_LENGTH) return;
        addNewGuess(currentGuess);
      }

      if (key === "Backspace") {
        setCurrentGuess((prev) => prev.slice(0, -1));
        return;
      }

      if (/^[A-Za-z]$/.test(key)) {
        if (currentGuess.length < WORD_LENGTH) {
          setCurrentGuess((prev) => (prev + key).toUpperCase());
        }
      }
    },
    [currentGuess, isGameOver, addNewGuess],
  );

  useEffect(() => {
    window.addEventListener("keyup", handleKeyup);
    return () => window.removeEventListener("keyup", handleKeyup);
  }, [handleKeyup]);

  return { guesses, currentGuess, isGameOver };
};

const Row = ({
  guess,
  currentGuess,
}: {
  guess?: FormattedLetter[];
  currentGuess?: string;
}) => {
  // Render submitted guess
  if (guess) {
    return (
      <div style={styles.row}>
        {guess.map((l, i) => (
          <div key={i} style={{ ...styles.box, ...styles[l.status] }}>
            {l.key}
          </div>
        ))}
      </div>
    );
  }

  // Render currently typing guess
  if (currentGuess !== undefined) {
    const letters = currentGuess.split("");
    const emptyBoxes = Array.from({ length: WORD_LENGTH - letters.length });

    return (
      <div style={styles.row}>
        {letters.map((letter, i) => (
          <div key={i} style={{ ...styles.box, ...styles.active }}>
            {" "}
            {letter}{" "}
          </div>
        ))}
        {emptyBoxes.map((_, i) => (
          <div key={`empty-${i}`} style={styles.box}>
            {" "}
          </div>
        ))}
      </div>
    );
  }

  // Render empty row
  return (
    <div style={styles.row}>
      {Array.from({ length: WORD_LENGTH }).map((_, i) => (
        <div key={i} style={styles.box}>
          {" "}
        </div>
      ))}
    </div>
  );
};

export default function WordleClone() {
  const { guesses, currentGuess, isGameOver } = useWordle(SOLUTION);

  // Calculate empty rows needed to fill the grid
  const empties =
    guesses.length < MAX_GUESSES - 1
      ? Array.from({ length: MAX_GUESSES - 1 - guesses.length })
      : [];

  return (
    <div style={styles.container}>
      <h1>Wordle Starter </h1>
      <div style={styles.grid}>
        {/* Past Guesses */}
        {guesses.map((g, i) => (
          <Row key={i} guess={g} />
        ))}

        {/* Current Guess */}
        {!isGameOver && <Row currentGuess={currentGuess} />}

        {/* Empty Rows */}
        {empties.map((_, i) => (
          <Row key={`empty-row-${i}`} />
        ))}
      </div>

      {isGameOver && (
        <div style={styles.gameOver}>
          {guesses[guesses.length - 1]?.map((g) => g.key).join("") === SOLUTION
            ? "Great job! You won! 🎉"
            : `Game Over. The word was ${SOLUTION}.`}
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: "flex",
    flexDirection: "column",
    fontFamily: "sans-serif",
    marginTop: "2rem",
  },
  grid: { display: "flex", flexDirection: "column", gap: "5px" },
  row: { display: "flex", gap: "5px" },
  box: {
    width: "50px",
    height: "50px",
    border: "2px solid #d3d6da",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "2rem",
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  active: { borderColor: "#878a8c" },
  correct: {
    backgroundColor: "#6aaa64",
    borderColor: "#6aaa64",
    color: "#fff",
  },
  present: {
    backgroundColor: "#c9b458",
    borderColor: "#c9b458",
    color: "#fff",
  },
  absent: { backgroundColor: "#787c7e", borderColor: "#787c7e", color: "#fff" },
  gameOver: { marginTop: "20px", fontWeight: "bold", fontSize: "1.2rem" },
};
