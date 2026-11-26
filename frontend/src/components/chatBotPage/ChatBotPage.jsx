import {useEffect, useRef, useState} from "react";
import PropTypes from "prop-types";
import {FiCheckCircle, FiMessageSquare, FiSend} from "react-icons/fi";
import {useParams} from "react-router-dom";
import styles from "./chatBotPage.module.css";

const inputTypes = {
  Email: "email",
  Date: "date",
  Number: "number",
  Phone: "tel",
  Rating: "range",
  URL: "url",
};

const inputPlaceholders = {
  Email: "name@example.com",
  URL: "https://example.com",
};

function youtubeVideoId(value) {
  try {
    const url = new URL(value);
    if (url.hostname === "youtu.be") return url.pathname.split("/")[1];
    if (["youtube.com", "www.youtube.com", "m.youtube.com"].includes(url.hostname)) {
      return url.searchParams.get("v") || url.pathname.split("/")[2];
    }
  } catch {
    return null;
  }
  return null;
}

function Question({type, value}) {
  if (type === "Image" || type === "GIF") return <img src={value} alt="Question" width={240} className={styles.imageQuestion} />;
  if (type !== "Video") return value;

  const videoId = youtubeVideoId(value);
  return videoId ? (
    <iframe src={`https://www.youtube.com/embed/${encodeURIComponent(videoId)}`} width={240} className={styles.videoQuestion} title="YouTube video" allowFullScreen />
  ) : (
    <video src={value} controls width={240} className={styles.videoQuestion} />
  );
}

Question.propTypes = {type: PropTypes.string, value: PropTypes.string};

function BotMessage({children}) {
  return (
    <div className={styles.botMessage}>
      <span className={styles.botIcon} aria-hidden="true"><FiMessageSquare /></span>
      <div className={styles.botBubble}>{children}</div>
    </div>
  );
}

BotMessage.propTypes = {children: PropTypes.node};

function Typing({label = "Loading question"}) {
  return (
    <BotMessage>
      <div className={styles.typing} role="status" aria-label={label}>
        <span aria-hidden="true" /><span aria-hidden="true" /><span aria-hidden="true" />
      </div>
    </BotMessage>
  );
}

Typing.propTypes = {label: PropTypes.string};

function ChatBot({botId}) {
  const [form, setForm] = useState(null);
  const [responses, setResponses] = useState([]);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [submission, setSubmission] = useState({busy: false, error: "", id: ""});
  const [loadError, setLoadError] = useState("");
  const transcriptRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(`/api/bot_form_details/${botId}`, {signal: controller.signal});
        const result = await response.json();
        if (!response.ok) throw new Error(result.msg);
        setForm(result);
      } catch {
        if (!controller.signal.aborted) setLoadError("This form could not be loaded.");
      }
    }
    load();
    return () => controller.abort();
  }, [botId]);

  const current = form?.botArr[index];
  const label = current?.category === "Input" ? current.value?.trim() : "";
  const isRating = current?.type === "Rating";
  const finished = form?.botArr.length > 0 && !current;
  const totalInputs = form?.botArr.filter(({category}) => category === "Input").length ?? 0;
  const answered = responses.filter(({category}) => category === "Input").length;

  useEffect(() => {
    if (current?.category !== "Bubble") return;
    const timer = setTimeout(() => {
      setResponses((previous) => [...previous, {category: "Bubble", type: current.type, value: current.value}]);
      setIndex((previous) => previous + 1);
    }, 650);
    return () => clearTimeout(timer);
  }, [current]);

  useEffect(() => {
    const transcript = transcriptRef.current;
    if (transcript) transcript.scrollTop = transcript.scrollHeight;
  }, [form, index]);

  function submitAnswer(event) {
    event.preventDefault();
    const value = answer.trim() || (isRating ? "3" : "");
    if (!value) return;
    setResponses((previous) => [...previous, {category: "Input", value, label: label || undefined}]);
    setAnswer("");
    setIndex((previous) => previous + 1);
  }

  async function finish() {
    if (submission.busy || submission.id) return;
    setSubmission({busy: true, error: "", id: ""});
    try {
      const response = await fetch(`/api/bot_response_save/${botId}`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({responses}),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.msg);
      setSubmission({busy: false, error: "", id: result.formId});
    } catch {
      setSubmission({busy: false, error: "Your response could not be submitted. Try again.", id: ""});
    }
  }

  return (
    <div className={styles.chatPage} data-theme={form?.theme || "light"}>
      <main className={styles.chatContainer} aria-labelledby="chat-title">
        <header className={styles.chatHeader}>
          <span className={styles.headerIcon} aria-hidden="true"><FiMessageSquare /></span>
          <div className={styles.heading}>
            <h1 className={styles.formName} id="chat-title">{form?.botName || "Form"}</h1>
            {totalInputs > 0 && <p className={styles.progressText}>{answered} of {totalInputs} answered</p>}
          </div>
          {totalInputs > 0 && <progress className={styles.progressBar} value={answered} max={totalInputs} aria-hidden="true" />}
        </header>
        <div className={styles.transcript} ref={transcriptRef} role="log" aria-label="Form conversation" tabIndex={0}>
          <div className={styles.messages}>
            {loadError && <p role="alert" className={styles.error}>{loadError}</p>}
            {!form && !loadError && <Typing label="Loading form" />}
            {form && !form.botArr.length && <p className={styles.empty}>This form has no questions yet.</p>}
            {responses.map((item, i) => item.category === "Bubble" ? (
              <BotMessage key={i}><Question {...item} /></BotMessage>
            ) : (
              <div key={i} className={styles.userBubble}>
                {item.label && <span className={styles.answerLabel}>{item.label}</span>}
                <p className={styles.userAnswer}>{item.value}</p>
              </div>
            ))}
            {current?.category === "Bubble" && <Typing />}
          </div>
        </div>
        {current?.category === "Input" && (
          <form onSubmit={submitAnswer} className={styles.composer} key={index}>
            <div className={styles.composerHeading}>
              <label className={styles.inputLabel} htmlFor="form-answer">{label || "Your answer"}</label>
              {isRating && <output className={styles.ratingValue} htmlFor="form-answer">{answer || "3"} / 5</output>}
            </div>
            <div className={styles.inputRow}>
              {current.type === "Paragraph" ? (
                <textarea id="form-answer" placeholder="Type your answer…" rows={2} required value={answer} onChange={(event) => setAnswer(event.target.value)} className={styles.inputBox} />
              ) : (
                <input
                  id="form-answer"
                  type={inputTypes[current.type] || "text"}
                  required
                  value={isRating ? answer || "3" : answer}
                  onChange={(event) => setAnswer(event.target.value)}
                  placeholder={inputPlaceholders[current.type] || "Type your answer…"}
                  min={isRating ? 1 : undefined}
                  max={isRating ? 5 : undefined}
                  className={styles.inputBox}
                />
              )}
              <button type="submit" className={styles.sendButton} aria-label="Send answer" disabled={!isRating && !answer.trim()}><FiSend aria-hidden="true" /></button>
            </div>
          </form>
        )}
        {finished && (
          <footer className={styles.composer}>
            {submission.id ? (
              <div className={styles.success} role="status">
                <FiCheckCircle aria-hidden="true" />
                <div>
                  <strong>Response submitted</strong>
                  <p>Response ID {submission.id}</p>
                </div>
              </div>
            ) : (
              <div className={styles.finishActions}>
                {submission.error && <p role="alert" className={styles.error}>{submission.error}</p>}
                <button type="button" className={styles.finishButton} disabled={submission.busy} onClick={finish}>
                  {submission.busy ? "Submitting…" : "Finish"}
                </button>
              </div>
            )}
          </footer>
        )}
      </main>
    </div>
  );
}

ChatBot.propTypes = {botId: PropTypes.string.isRequired};

export default function ChatBotPage() {
  const {botId} = useParams();
  return <ChatBot key={botId} botId={botId} />;
}
