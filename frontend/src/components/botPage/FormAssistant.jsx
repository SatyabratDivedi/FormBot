import {useEffect, useRef, useState} from "react";
import PropTypes from "prop-types";
import {HiSparkles} from "react-icons/hi2";
import {FiArrowUp} from "react-icons/fi";
import {editableForm} from "./formTypes";
import style from "./botPage.module.css";

const examples = [
  {label: "Full stack developer application", prompt: "Create a job application form for a full stack developer."},
  {label: "Customer feedback", prompt: "Create a short customer feedback form for an online store."},
];

export default function FormAssistant({form, onApply, disabled, onViewForm}) {
  const [history, setHistory] = useState([]);
  const [prompt, setPrompt] = useState("");
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [applied, setApplied] = useState(false);
  const transcript = useRef(null);
  const request = useRef(null);
  const latest = useRef({form, onApply, disabled});
  latest.current = {form, onApply, disabled};
  const draftChanged = pending && (pending.source !== form.botArr || pending.sourceName !== form.botName);

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    const container = transcript.current;
    if (container) container.scrollTop = container.scrollHeight;
  }, [history, busy]);

  async function send(text) {
    if (!text.trim() || request.current || disabled) return;
    const controller = new AbortController();
    request.current = controller;
    const message = {role: "user", text: text.trim()};
    const previous = history;
    setHistory([...previous, message]);
    setPrompt("");
    setError("");
    setApplied(false);
    setBusy(true);

    const draft = {
      botName: form.botName,
      botArr: form.botArr.map(({category, type, value}) => ({category, type, value: value ?? ""})),
    };
    try {
      const response = await fetch("/api/form_assistant", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({prompt: message.text, history: previous.slice(-8), draft}),
        signal: controller.signal,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.msg);
      if (controller.signal.aborted) return;
      setHistory([...previous, message, {role: "assistant", text: result.reply}]);
      if (result.form) {
        const proposal = {form: result.form, source: form.botArr, sourceName: form.botName};
        const current = latest.current;
        if (!current.disabled && !draft.botArr.length && current.form.botArr === form.botArr && current.form.botName === form.botName) {
          current.onApply(proposal);
          setPending(null);
          setApplied(true);
        } else {
          setPending(proposal);
        }
      }
    } catch (failure) {
      if (controller.signal.aborted) return;
      setHistory(previous);
      setPrompt(message.text);
      setError(failure.message || "Could not reach Form Bot AI. Try again.");
    } finally {
      if (!controller.signal.aborted) {
        request.current = null;
        setBusy(false);
      }
    }
  }

  return (
    <section aria-labelledby="assistant-heading" className={style.assistant}>
      <div className={style.panelHeading}>
        <span className={style.assistantIcon}><HiSparkles aria-hidden="true" /></span>
        <div>
          <h2 id="assistant-heading">Form Bot AI</h2>
          <p>Draft a form or ask for changes.</p>
        </div>
      </div>
      <div ref={transcript} className={style.transcript} role="log" aria-label="Conversation with Form Bot AI">
        {!history.length && <p className={style.assistantMessage}>What kind of form would you like to build?</p>}
        {history.map(({role, text}, index) => (
          <p key={index} className={role === "assistant" ? style.assistantMessage : style.userMessage}>{text}</p>
        ))}
        {busy && <p className={style.assistantMessage}>Form Bot AI is drafting…</p>}
      </div>
      {!history.length && !busy && !prompt && (
        <div className={style.examples}>
          {examples.map(({label, prompt}) => (
            <button key={label} type="button" disabled={disabled} onClick={() => send(prompt)}>{label}</button>
          ))}
        </div>
      )}
      {pending && (
        <div className={style.proposal}>
          <details>
            <summary>Review proposed form · {pending.form.botArr.length} blocks</summary>
            <strong>{pending.form.botName}</strong>
            <ol>
              {pending.form.botArr.map((block, index) => (
                <li key={index}>{block.category === "Bubble" && block.type !== "Text" ? block.type : (block.value || block.type)}</li>
              ))}
            </ol>
          </details>
          {draftChanged && <p>The form changed after this draft was requested. Ask Form Bot AI to revise the latest version.</p>}
          <div>
            <button type="button" disabled={disabled || busy || draftChanged} onClick={() => {
              onApply(pending);
              setPending(null);
              setApplied(true);
            }}>Apply changes</button>
            <button type="button" onClick={() => setPending(null)}>Dismiss</button>
          </div>
        </div>
      )}
      {applied && (
        <p className={style.applied} role="status">
          Draft added to the editor. <button type="button" onClick={onViewForm}>View form</button>
        </p>
      )}
      {error && <p className={style.error} role="alert">{error}</p>}
      <form className={style.composer} onSubmit={(event) => {
        event.preventDefault();
        send(prompt);
      }}>
        <textarea
          aria-label="Message for Form Bot AI"
          placeholder="Describe your form…"
          rows={2}
          maxLength={2000}
          value={prompt}
          disabled={disabled || busy}
          onChange={(event) => setPrompt(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              send(prompt);
            }
          }}
        />
        <button type="submit" disabled={disabled || busy || !prompt.trim()} aria-label="Send message"><FiArrowUp /></button>
      </form>
    </section>
  );
}

FormAssistant.propTypes = {
  form: editableForm.isRequired,
  onApply: PropTypes.func.isRequired,
  disabled: PropTypes.bool.isRequired,
  onViewForm: PropTypes.func.isRequired,
};
