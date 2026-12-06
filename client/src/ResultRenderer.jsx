import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Check, Copy, Sparkles, BookOpen, ListChecks } from "lucide-react";
import "./ResultRenderer.css";

function splitCells(line) {
  return line.trim().replace(/^\|/, "").replace(/\|$/, "")
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim().replace(/\\\|/g, "|"));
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
    if (textLines.some((line) => line.trim())) blocks.push({
      type: "text",
      value: textLines.join("\n").replace(/<br\s*\/?>/gi, "  \n"),
    });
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

function QuizTable({ headers, rows }) {
  const questionIndex = headers.findIndex((h) => /question/i.test(h));
  const optionsIndex = headers.findIndex((h) => /options/i.test(h));
  const answerIndex = headers.findIndex((h) => /correct answer|answer key/i.test(h));
  const explanationIndex = headers.findIndex((h) => /explanation/i.test(h));
  const [revealed, setRevealed] = useState(() => new Set());
  const toggleAnswer = (index) => setRevealed((previous) => {
    const next = new Set(previous);
    if (next.has(index)) next.delete(index); else next.add(index);
    return next;
  });

  return (
    <section className="quiz-result">
      <div className="quiz-result-heading">
        <span className="quiz-heading-icon"><ListChecks size={18} /></span>
        <div><h3>Practice quiz</h3><p>{rows.length} questions · Reveal answers when ready</p></div>
        <span className="quiz-count">{rows.length} Qs</span>
      </div>
      <div className="quiz-question-list">
        {rows.map((row, index) => {
          const question = cleanCell(row[questionIndex >= 0 ? questionIndex : 0]);
          const optionsRaw = cleanCell(row[optionsIndex >= 0 ? optionsIndex : 1]);
          const answer = cleanCell(row[answerIndex >= 0 ? answerIndex : 2]);
          const explanation = cleanCell(row[explanationIndex >= 0 ? explanationIndex : 3]);
          const options = optionsRaw.split(/\n|(?=\s*[A-D]\s*[\.\)])\s*/i)
            .map((option) => option.trim()).filter(Boolean);
          const isOpen = revealed.has(index);
          return (
            <article className="quiz-question-card" key={index}>
              <div className="quiz-question-top"><span className="quiz-number">QUESTION {String(index + 1).padStart(2, "0")}</span><span className="quiz-topic-dot" /></div>
              <div className="quiz-question-text"><ReactMarkdown>{question}</ReactMarkdown></div>
              {options.length > 0 && <div className="quiz-options">
                {options.map((option, optionIndex) => {
                  const match = option.match(/^\s*([A-D])\s*[\.\)]\s*/i);
                  const letter = match ? match[1].toUpperCase() : String.fromCharCode(65 + optionIndex);
                  const text = match ? option.slice(match[0].length) : option;
                  return <div className="quiz-option" key={optionIndex}><span className="quiz-option-letter">{letter}</span><span><ReactMarkdown>{text}</ReactMarkdown></span></div>;
                })}
              </div>}
              <button className={"quiz-answer-toggle" + (isOpen ? " is-open" : "")} onClick={() => toggleAnswer(index)}>
                {isOpen ? "Hide answer" : "Reveal correct answer"}<span>{isOpen ? "−" : "+"}</span>
              </button>
              {isOpen && <div className="quiz-answer-panel">
                <div className="quiz-correct-answer"><Check size={16} /><div><small>CORRECT ANSWER</small><strong>{answer || "See explanation"}</strong></div></div>
                {explanation && <div className="quiz-explanation"><strong><BookOpen size={15} /> Explanation</strong><ReactMarkdown>{explanation}</ReactMarkdown></div>}
              </div>}
            </article>
          );
        })}
      </div>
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
  return <div className="ai-result">
    <div className="ai-result-toolbar"><span><Sparkles size={15} /> AI GENERATED CONTENT</span>
      <button type="button" onClick={copyResult}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? "Copied" : "Copy result"}</button>
    </div>
    <div className="ai-result-body">{blocks.map((block, index) => {
      if (isQuizTable(block)) return <QuizTable key={index} headers={block.headers} rows={block.rows} />;
      if (block.type === "table") return <DataTable key={index} headers={block.headers} rows={block.rows} />;
      return <div className="ai-markdown" key={index}><ReactMarkdown>{block.value}</ReactMarkdown></div>;
    })}</div>
  </div>;
}
