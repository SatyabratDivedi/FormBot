import {useEffect, useRef, useState} from "react";
import PropTypes from "prop-types";
import {FiArrowUp, FiArrowUpRight, FiChevronDown} from "react-icons/fi";
import {editableForm} from "./formTypes";
import style from "./botPage.module.css";

const draftPrompts = [
  {label: "Full stack developer application", prompt: "Create a job application form for a full stack developer."},
  {label: "Customer feedback", prompt: "Create a short customer feedback form for an online store."},
];
const revisionPrompts = [
  {label: "Make the questions clearer", prompt: "Rewrite the existing questions in plain language. Keep the answer fields and their order."},
  {label: "Add a thank-you message", prompt: "Add a short thank-you message after the final answer, or improve the closing message if there is already one."},
];

export default function FormAssistant({form, onApply, active, disabled, onViewForm}) {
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
  const hasForm = form.botArr.length > 0;
  const examples = hasForm ? revisionPrompts : draftPrompts;

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    const container = transcript.current;
    if (!active || !container) return;
    container.scrollTop = container.scrollHeight;

    if (document.fonts?.status !== "loading") return;
    const scrollTop = container.scrollTop;
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled && Math.abs(container.scrollTop - scrollTop) <= 2) container.scrollTop = container.scrollHeight;
    });
    return () => { cancelled = true; };
  }, [active, history, busy, pending, applied]);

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
    <section aria-label="Form Bot AI" className={style.assistant}>
      <div ref={transcript} className={style.assistantScroll} role="region" aria-label="Assistant conversation" tabIndex={history.length ? 0 : undefined}>
        {!history.length && !disabled && (
          <div className={style.assistantStart}>
            <h2>{hasForm ? "Revise this form" : "Draft a form"}</h2>
            <p>{hasForm ? "Edit the questions, answer fields, or their order." : "Describe what you want the form to collect."}</p>
            <div className={style.examples}>
              {examples.map(({label, prompt}) => (
                <button key={label} type="button" onClick={() => send(prompt)}>
                  {label}<FiArrowUpRight aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        )}
        <div className={style.messages} role="log" aria-label="Messages">
          {history.map(({role, text}, index) => (
            <p key={index} className={role === "assistant" ? style.assistantMessage : style.userMessage}>
              <span className={style.speaker}>{role === "assistant" ? "Form Bot AI. " : "You. "}</span>{text}
            </p>
          ))}
        </div>
        {busy && <div className={style.drafting} role="status"><span aria-hidden="true"><i /><i /><i /></span>Drafting…</div>}
        {pending && (
          <div className={style.proposal}>
            <details>
              <summary>
                <span>
                  <strong>{pending.form.botName}</strong>
                  <small>Review proposal · {pending.form.botArr.length} {pending.form.botArr.length === 1 ? "block" : "blocks"}</small>
                </span>
                <FiChevronDown aria-hidden="true" />
              </summary>
              <ol>
                {pending.form.botArr.map((block, index) => (
                  <li key={index}>
                    <span>{block.type} {block.category === "Input" ? "input" : "question"}</span>
                    {(block.category === "Input" || block.type === "Text") && block.value && <p>{block.value}</p>}
                  </li>
                ))}
              </ol>
            </details>
            {draftChanged && <p className={style.proposalNotice}>The form changed while this proposal was being prepared. Ask for a revision to the current form.</p>}
            <div className={style.proposalActions}>
              <button type="button" className={style.applyButton} disabled={disabled || busy || draftChanged} onClick={() => {
                onApply(pending);
                setPending(null);
                setApplied(true);
              }}>Apply changes</button>
              <button type="button" className={style.quietButton} onClick={() => setPending(null)}>Dismiss</button>
            </div>
          </div>
        )}
        {applied && (
          <div className={style.applied}>
            <p role="status">Changes added to the form</p>
            <button type="button" className={style.quietButton} onClick={onViewForm}>View form</button>
          </div>
        )}
      </div>
      {error && <p className={style.assistantError} role="alert">{error}</p>}
      <form className={style.composer} onSubmit={(event) => {
        event.preventDefault();
        send(prompt);
      }}>
        <textarea
          aria-label="Message for Form Bot AI"
          placeholder={hasForm ? "Ask for a change" : "Describe your form"}
          rows={2}
          maxLength={2000}
          value={prompt}
          disabled={disabled}
          readOnly={busy}
          onChange={(event) => setPrompt(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              send(prompt);
            }
          }}
        />
        <button className={style.sendButton} type="submit" disabled={disabled || busy || !prompt.trim()} aria-label="Send message"><FiArrowUp aria-hidden="true" /></button>
      </form>
    </section>
  );
}

FormAssistant.propTypes = {
  form: editableForm.isRequired,
  onApply: PropTypes.func.isRequired,
  active: PropTypes.bool.isRequired,
  disabled: PropTypes.bool.isRequired,
  onViewForm: PropTypes.func.isRequired,
};
