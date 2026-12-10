import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Check, Copy, Sparkles, BookOpen, ListChecks, X, Trophy, ChevronLeft, ChevronRight, Layers, Download, RotateCcw } from "lucide-react";
import "./ResultRenderer.css";

function splitCells(line) {
  return line.trim().replace(/^\|/, "").replace(/\|$/, "").split(/(?<!\\)\|/).map((cell) => cell.trim().replace(/\\\|/g, "|"));
}
function isDivider(line) {
  const cells = splitCells(line);
  return cells.length > 1 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}
function parseBlocks(content) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let textLines = [];
  let i = 0;
  const flushText = () => {
    if (textLines.some((line) => line.trim())) blocks.push({ type: "text", value: textLines.join("\n").replace(/<br\s*\/?>/gi, "  \n") });
    textLines = [];
  };
  while (i < lines.length) {
    if (lines[i].includes("|") && i + 1 < lines.length && isDivider(lines[i + 1])) {
      flushText();
      const headers = splitCells(lines[i]);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes("|")) {
        const cells = splitCells(lines[i]);
        if (cells.length === headers.length) rows.push(cells);
        i++;
      }
      blocks.push({ type: "table", headers, rows });
    } else {
      textLines.push(lines[i]);
      i++;
    }
  }
  flushText();
  return blocks;
}
function cleanCell(value = "") {
  return value.replace(/<br\s*\/?>/gi, "\n").replace(/\\n/g, "\n").trim();
}
function parseOptions(raw) {
  const source = cleanCell(raw);
  const matches = [...source.matchAll(/(?:^|[\n\r]|\s)([A-D])\s*[\.\)]\s+/gi)];
  if (matches.length) return matches.map((match, index) => {
    const start = match.index + match[0].length;
    const end = matches[index + 1]?.index ?? source.length;
    return { letter: match[1].toUpperCase(), text: source.slice(start, end).trim() };
  }).filter((option) => option.text);
  return source.split(/\n/).map((text, index) => ({ letter: String.fromCharCode(65 + index), text: text.trim() })).filter((option) => option.text);
}
function normalizeAnswer(raw, options) {
  const plain = cleanCell(raw).replace(/[*_\x60]/g, "").trim();
  const letterMatch = plain.match(/\b(?:option\s*)?([A-D])\b/i);
  if (letterMatch) return letterMatch[1].toUpperCase();
  const match = options.find((option) => plain.toLowerCase().includes(option.text.replace(/[*_]/g, "").toLowerCase()));
  return match?.letter || "";
}

function QuizTable({ headers, rows }) {
  const questionIndex = headers.findIndex((h) => /question/i.test(h));
  const optionsIndex = headers.findIndex((h) => /options/i.test(h));
  const answerIndex = headers.findIndex((h) => /correct answer|answer key/i.test(h));
  const explanationIndex = headers.findIndex((h) => /explanation/i.test(h));
  const questions = useMemo(() => rows.map((row, index) => {
    const options = parseOptions(row[optionsIndex >= 0 ? optionsIndex : 1]);
    return {
      id: index,
      question: cleanCell(row[questionIndex >= 0 ? questionIndex : 0]),
      options,
      answer: normalizeAnswer(row[answerIndex >= 0 ? answerIndex : 2], options),
      answerRaw: cleanCell(row[answerIndex >= 0 ? answerIndex : 2]),
      explanation: cleanCell(row[explanationIndex >= 0 ? explanationIndex : 3]),
    };
  }), [rows, questionIndex, optionsIndex, answerIndex, explanationIndex]);

  const [selected, setSelected] = useState({});
  const [revealed, setRevealed] = useState({});
  const [view, setView] = useState("quiz");
  const [flashIndex, setFlashIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const answeredCount = Object.keys(selected).length;
  const score = questions.reduce((total, item) => total + (selected[item.id] && selected[item.id] === item.answer ? 1 : 0), 0);
  const current = questions[flashIndex];

  function chooseOption(questionId, letter) {
    if (selected[questionId] || revealed[questionId]) return;
    setSelected((previous) => ({ ...previous, [questionId]: letter }));
  }
  function revealAnswer(questionId) {
    setRevealed((previous) => ({ ...previous, [questionId]: true }));
  }
  function resetQuiz() {
    setSelected({});
    setRevealed({});
    setFlashIndex(0);
    setFlipped(false);
    setView("quiz");
  }

  return (
    <section className="quiz-result">
      <div className="quiz-result-heading">
        <span className="quiz-heading-icon"><ListChecks size={18} /></span>
        <div className="quiz-heading-copy"><h3>Practice quiz</h3><p>{questions.length} questions · Choose an option to check your knowledge</p></div>
        <span className="quiz-count">{questions.length} Qs</span>
      </div>
      <div className="quiz-dashboard">
        <div className="quiz-dashboard-stats">
          <div><strong>{answeredCount}/{questions.length}</strong><span>Attempted</span></div>
          <div><strong>{score}</strong><span>Correct</span></div>
          <div><strong>{answeredCount ? Math.round((score / answeredCount) * 100) : 0}%</strong><span>Accuracy</span></div>
        </div>
        <div className="quiz-progress-track"><span style={{ width: (questions.length ? (answeredCount / questions.length) * 100 : 0) + "%" }} /></div>
        <div className="quiz-mode-actions">
          <button type="button" className={view === "quiz" ? "active" : ""} onClick={() => setView("quiz")}><ListChecks size={14} /> Quiz</button>
          <button type="button" className={view === "flashcards" ? "active" : ""} onClick={() => { setView("flashcards"); setFlipped(false); }}><Layers size={14} /> Flashcards</button>
          <button type="button" className="quiz-reset-action" onClick={resetQuiz}><RotateCcw size={14} /> Reset</button>
        </div>
      </div>

      {view === "quiz" ? (
        <>
          <div className="quiz-question-list">
            {questions.map((item, index) => {
              const chosen = selected[item.id];
              const isRevealed = Boolean(revealed[item.id]);
              const isLocked = Boolean(chosen || isRevealed);
              const isCorrect = chosen && chosen === item.answer;
              return (
                <article className={"quiz-question-card " + (chosen ? (isCorrect ? "quiz-card-correct" : "quiz-card-incorrect") : "")} key={item.id}>
                  <div className="quiz-question-top">
                    <span className="quiz-number">QUESTION {String(index + 1).padStart(2, "0")}</span>
                    {chosen && <span className={"quiz-result-chip " + (isCorrect ? "correct" : "incorrect")}>{isCorrect ? <><Check size={12} /> Correct</> : <><X size={12} /> Incorrect</>}</span>}
                    {!chosen && isRevealed && <span className="quiz-result-chip revealed">Answer revealed</span>}
                  </div>
                  <div className="quiz-question-text"><ReactMarkdown>{item.question}</ReactMarkdown></div>
                  <div className="quiz-options">
                    {item.options.map((option) => {
                      const isChosen = chosen === option.letter;
                      const isRight = item.answer === option.letter;
                      let stateClass = "";
                      if (isLocked && isRight) stateClass = "option-correct";
                      else if (isChosen && !isRight) stateClass = "option-incorrect";
                      else if (isLocked) stateClass = "option-muted";
                      return (
                        <button type="button" className={"quiz-option " + stateClass} key={option.letter} onClick={() => chooseOption(item.id, option.letter)} disabled={isLocked} aria-pressed={isChosen}>
                          <span className="quiz-option-letter">{option.letter}</span>
                          <span className="quiz-option-copy"><ReactMarkdown>{option.text}</ReactMarkdown></span>
                          {isLocked && isRight && <Check className="quiz-option-state-icon" size={16} />}
                          {isChosen && !isRight && <X className="quiz-option-state-icon" size={16} />}
                        </button>
                      );
                    })}
                  </div>
                  {chosen && <div className={"quiz-feedback " + (isCorrect ? "feedback-correct" : "feedback-incorrect")} role="status">
                    {isCorrect ? <Check size={17} /> : <X size={17} />}
                    <div><strong>{isCorrect ? "That's correct!" : "Not quite — that's incorrect."}</strong><span>{isCorrect ? "Great work. Keep going!" : "The correct answer is highlighted above."}</span></div>
                  </div>}
                  {!isLocked && <button type="button" className="quiz-answer-toggle" onClick={() => revealAnswer(item.id)}>Reveal correct answer <span>+</span></button>}
                  {(chosen || isRevealed) && <div className="quiz-answer-panel">
                    <div className="quiz-correct-answer"><Check size={16} /><div><small>CORRECT ANSWER</small><strong>{item.answer ? item.answer + ". " + (item.options.find((option) => option.letter === item.answer)?.text || "") : item.answerRaw || "Not provided in generated content"}</strong></div></div>
                    {item.explanation && <div className="quiz-explanation"><strong><BookOpen size={15} /> Explanation</strong><ReactMarkdown>{item.explanation}</ReactMarkdown></div>}
                  </div>}
                </article>
              );
            })}
          </div>
          {answeredCount === questions.length && questions.length > 0 && <div className="quiz-completion">
            <span className="quiz-completion-icon"><Trophy size={22} /></span>
            <div><strong>Quiz completed!</strong><p>You scored {score} out of {questions.length} ({Math.round((score / questions.length) * 100)}% accuracy).</p></div>
            <button type="button" onClick={resetQuiz}>Try again</button>
          </div>}
        </>
      ) : (
        <div className="flashcard-workspace">
          <div className="flashcard-topline"><span>FLASHCARD {flashIndex + 1} OF {questions.length}</span><span>Tap the card to flip</span></div>
          <button type="button" className={"study-flashcard " + (flipped ? "flipped" : "")} onClick={() => setFlipped((value) => !value)}>
            <span className="flashcard-label">{flipped ? "ANSWER" : "QUESTION"}</span>
            <span className="flashcard-main">{flipped ? (current.answer ? current.answer + ". " + (current.options.find((option) => option.letter === current.answer)?.text || "") : current.answerRaw || "Answer not provided") : current.question}</span>
            {flipped && current.explanation && <span className="flashcard-explanation">{current.explanation}</span>}
            <span className="flashcard-flip-hint">{flipped ? "Click to see question" : "Click to reveal answer"}</span>
          </button>
          <div className="flashcard-controls">
            <button type="button" disabled={flashIndex === 0} onClick={() => { setFlashIndex((i) => i - 1); setFlipped(false); }}><ChevronLeft size={16} /> Previous</button>
            <button type="button" disabled={flashIndex === questions.length - 1} onClick={() => { setFlashIndex((i) => i + 1); setFlipped(false); }}>Next <ChevronRight size={16} /></button>
          </div>
        </div>
      )}
    </section>
  );
}

function DataTable({ headers, rows }) {
  return <div className="ai-table-wrap"><table className="ai-table">
    <thead><tr>{headers.map((header, index) => <th key={index}><ReactMarkdown>{cleanCell(header)}</ReactMarkdown></th>)}</tr></thead>
    <tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => <td key={cellIndex}><ReactMarkdown>{cleanCell(cell).replace(/\n/g, "  \n")}</ReactMarkdown></td>)}</tr>)}</tbody>
  </table></div>;
}

export default function ResultRenderer({ content }) {
  const [copied, setCopied] = useState(false);
  const blocks = parseBlocks(content || "");
  const isQuizTable = (block) => {
    if (block.type !== "table") return false;
    const headings = block.headers.join(" ").toLowerCase();
    return headings.includes("question") && headings.includes("option") && headings.includes("answer") && headings.includes("explanation");
  };
  async function copyResult() {
    try {
      await navigator.clipboard.writeText(content || "");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch { setCopied(false); }
  }
  function downloadNotes() {
    const blob = new Blob([content || ""], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "docmate-study-notes.md";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }
  return <div className="ai-result">
    <div className="ai-result-toolbar">
      <span><Sparkles size={15} /> AI GENERATED CONTENT</span>
      <div className="ai-result-actions">
        <button type="button" onClick={downloadNotes}><Download size={15} /> Download notes</button>
        <button type="button" onClick={copyResult}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? "Copied" : "Copy result"}</button>
      </div>
    </div>
    <div className="ai-result-body">{blocks.map((block, index) => {
      if (isQuizTable(block)) return <QuizTable key={index} headers={block.headers} rows={block.rows} />;
      if (block.type === "table") return <DataTable key={index} headers={block.headers} rows={block.rows} />;
      return <div className="ai-markdown" key={index}><ReactMarkdown>{block.value}</ReactMarkdown></div>;
    })}</div>
  </div>;
}
