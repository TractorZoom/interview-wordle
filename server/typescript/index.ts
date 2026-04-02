import { createServer } from "http";

const SOLUTION = "REACT";
const PORT = 3001;

type LetterStatus = "correct" | "present" | "absent" | "empty";

interface FormattedLetter {
	key: string;
	status: LetterStatus;
}

const formatGuess = (guess: string): FormattedLetter[] => {
	// TODO: implement formatGuess
	return [];
};

const server = createServer((req, res) => {
	res.setHeader("Access-Control-Allow-Origin", "*");
	res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
	res.setHeader("Access-Control-Allow-Headers", "Content-Type");

	if (req.method === "OPTIONS") {
		res.writeHead(204);
		res.end();
		return;
	}

	if (req.method === "POST" && req.url === "/api/format-guess") {
		let body = "";
		req.on("data", (chunk: Buffer) => {
			body += chunk.toString();
		});
		req.on("end", () => {
			try {
				const { guess } = JSON.parse(body) as { guess: string };
				const result = formatGuess(guess.toUpperCase());
				res.writeHead(200, { "Content-Type": "application/json" });
				res.end(JSON.stringify(result));
			} catch {
				res.writeHead(400, { "Content-Type": "application/json" });
				res.end(JSON.stringify({ error: "Invalid request body" }));
			}
		});
		return;
	}

	res.writeHead(404);
	res.end();
});

server.listen(PORT, () => {
	console.log(`Server running on http://localhost:${PORT}`);
});
