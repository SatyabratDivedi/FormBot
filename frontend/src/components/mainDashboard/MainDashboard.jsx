import {useEffect, useRef, useState} from "react";
import {FiArrowDown, FiArrowRight, FiCheck, FiLayers, FiLink2, FiList, FiSend} from "react-icons/fi";
import {Link} from "react-router-dom";
import toast from "react-hot-toast";
import companiesImg from "../../assets/companiesImg.png";
import easyImg from "../../assets/easyImg2.png";
import embedImg from "../../assets/embedImg2.png";
import heroImg from "../../assets/heroImg.png";
import icon from "../../assets/icon.png";
import avatar from "../../assets/me-square.png.png";
import chatBadge from "../../assets/right.png";
import closingArtLeft from "../../assets/rotateImg1.png";
import closingArtRight from "../../assets/rotateImg2.png";
import tryItOut from "../../assets/tryItOut.png";
import welcomeGif from "../../assets/welcomeGif.gif";
import formBadge from "../../assets/wrong.png";
import {authClient} from "../../lib/authClient";
import {featureDetails, teamImg} from "./featureDetails";
import style from "./mainDashboard.module.css";

const repositoryUrl = "https://github.com/SatyabratDivedi/FormBot";
const services = ["Website Dev", "Content Marketing", "Social Media", "UX/UI Design"];

const steps = [
  {
    title: "Build the flow",
    text: "Start with a draft from Form Bot AI or arrange question and answer blocks yourself.",
    icon: FiLayers,
  },
  {
    title: "Share a link",
    text: "Send a link that opens your form as a chat and asks each question in order.",
    icon: FiLink2,
  },
  {
    title: "Review responses",
    text: "Open the Responses tab to see what people submitted.",
    icon: FiList,
  },
];

function SampleForm() {
  const [answers, setAnswers] = useState([]);
  const [rating, setRating] = useState("3");
  const [comment, setComment] = useState("");
  const [showFollowUp, setShowFollowUp] = useState(false);
  const transcript = useRef(null);
  const typing = answers.length === 1 && !showFollowUp;
  const complete = answers.length === 2;

  useEffect(() => {
    if (!typing) return;
    const timer = setTimeout(() => setShowFollowUp(true), 560);
    return () => clearTimeout(timer);
  }, [typing]);

  useEffect(() => {
    const log = transcript.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [answers, showFollowUp]);

  function submit(event) {
    event.preventDefault();
    if (typing || complete) return;
    const value = showFollowUp ? comment.trim() : `${rating} out of 5`;
    if (value) setAnswers((previous) => [...previous, value]);
  }

  function restart() {
    setAnswers([]);
    setRating("3");
    setComment("");
    setShowFollowUp(false);
  }

  return (
    <section id="sample" className={style.sampleStage} aria-labelledby="sample-title" tabIndex={-1}>
      <div className={style.sample}>
        <header className={style.sampleHeader}>
          <div>
            <span>Interactive sample</span>
            <h2 id="sample-title">Onboarding feedback</h2>
          </div>
          <p className={style.sampleCount}>{answers.length + 1} of 3 answered</p>
        </header>

        <div ref={transcript} className={style.sampleTranscript} role="log" aria-label="Sample conversation" tabIndex={0}>
          <div className={style.sampleMessages}>
            <p className={style.question}>What did you set up today?</p>
            <p className={style.answer}>Team workspace</p>
            <p className={style.question}>How easy was it to get started?</p>
            {answers[0] && <p className={style.answer}>{answers[0]}</p>}
            {typing && (
              <div className={style.typing} role="status" aria-label="FormBot is typing">
                <span aria-hidden="true" /><span aria-hidden="true" /><span aria-hidden="true" />
              </div>
            )}
            {showFollowUp && <p className={style.question}>What would have made it easier?</p>}
            {complete && <p className={style.answer}>{answers[1]}</p>}
          </div>
        </div>

        {complete ? (
          <div className={style.sampleDone}>
            <p role="status"><FiCheck aria-hidden="true" /> Sample complete</p>
            <button type="button" onClick={restart}>Restart sample</button>
          </div>
        ) : (
          <form className={style.sampleForm} onSubmit={submit}>
            <div className={style.sampleLabel}>
              <label htmlFor="sample-answer">{showFollowUp ? "Suggestion" : "Ease of setup"}</label>
              {!showFollowUp && <output htmlFor="sample-answer">{rating} / 5</output>}
            </div>
            <div className={style.sampleInputRow}>
              {showFollowUp ? (
                <input id="sample-answer" required maxLength={160} value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Type a short answer" autoComplete="off" />
              ) : (
                <input id="sample-answer" type="range" min="1" max="5" value={rating} onChange={(event) => setRating(event.target.value)} disabled={typing} />
              )}
              <button className={style.sampleSend} type="submit" aria-label="Send sample answer" disabled={typing || (showFollowUp && !comment.trim())}>
                <FiSend aria-hidden="true" />
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

function FormComparison() {
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!submitted) return;
    const timer = setTimeout(() => setSubmitted(false), 2000);
    return () => clearTimeout(timer);
  }, [submitted]);

  return (
    <section className={style.contentSection} aria-labelledby="comparison-title">
      <div className={style.sectionIntro}>
        <h2 id="comparison-title">Replace your old school forms with chatbots</h2>
        <p>See how a single-page form, such as a Google Form, compares with a chat that asks one question at a time.</p>
      </div>
      <div className={style.comparison}>
        <div className={style.comparisonColumn}>
          <h3><img src={formBadge} alt="" width="28" height="28" loading="lazy" />Traditional form</h3>
          <div className={style.formPreview}>
            {submitted ? (
              <p className={style.formConfirmation} role="status">Sample form submitted.</p>
            ) : (
              <form onSubmit={(event) => {
                event.preventDefault();
                setSubmitted(true);
              }}>
                <label htmlFor="comparison-name">Full name</label>
                <input id="comparison-name" type="text" name="name" placeholder="Full name" required />
                <label htmlFor="comparison-email">Email</label>
                <input id="comparison-email" type="email" name="email" placeholder="Email" required />
                <fieldset className={style.services}>
                  <legend>What services are you interested in?</legend>
                  {services.map((service) => (
                    <label key={service}>
                      <input type="checkbox" name="services" value={service} />
                      {service}
                    </label>
                  ))}
                </fieldset>
                <label htmlFor="comparison-info">Additional information</label>
                <textarea id="comparison-info" name="additional-info" rows="3" />
                <button type="submit" className={style.primaryAction}>Submit</button>
              </form>
            )}
          </div>
        </div>

        <div className={style.comparisonColumn}>
          <h3><img src={chatBadge} alt="" width="28" height="28" loading="lazy" />Chat form</h3>
          <div className={style.comparisonChat}>
            <div className={style.chatPreview}>
              <img className={style.chatAvatar} src={avatar} alt="" width="36" height="36" loading="lazy" />
              <div className={style.previewMessages}>
                <p className={style.question}>Welcome to <strong>AA</strong> (Awesome Agency)</p>
                <img className={style.welcomeGif} src={welcomeGif} alt="" width="500" height="281" loading="lazy" />
                <p className={style.answer}>Hi!</p>
              </div>
            </div>
            <div className={style.comparisonAction}>
              <a href="#sample" className={style.primaryAction}>Try the sample <FiArrowRight aria-hidden="true" /></a>
              <img src={tryItOut} alt="" width="177" height="138" loading="lazy" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function MainDashboard() {
  const {data: session, isPending} = authClient.useSession();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function signOut() {
    setIsSigningOut(true);
    try {
      const {error} = await authClient.signOut();
      if (error) toast.error(error.message || "Could not sign out.");
      else toast.success("Signed out.");
    } catch {
      toast.error("Could not sign out. Please try again.");
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <div className={style.page}>
      <header className={style.header}>
        <div className={style.headerInner}>
          <Link to="/" className={style.brand}><img src={icon} alt="" />FormBot</Link>
          <nav className={style.headerNav} aria-label="Homepage">
            <a href="#how-it-works">How it works</a>
            <a href="#features">Features</a>
          </nav>
          <div className={style.accountActions}>
            {session && <button type="button" className={style.accountLink} disabled={isSigningOut} onClick={signOut}>{isSigningOut ? "Signing out…" : "Sign out"}</button>}
            {!isPending && !session && <Link to="/login" className={style.accountLink}>Sign in</Link>}
            <Link to="/folder/main" className={style.workspaceLink}>Workspace <FiArrowRight aria-hidden="true" /></Link>
          </div>
        </div>
      </header>

      <main>
        <section className={style.hero} aria-labelledby="home-title">
          <div className={style.heroCopy}>
            <h1 id="home-title" tabIndex={-1}>Build forms that <span>feel like chat.</span></h1>
            <p>Draft a form with AI or build it block by block. Share it as a chat link and review the answers in your workspace.</p>
            <div className={style.heroActions}>
              <Link to="/folder/main" className={style.primaryAction}>Build a form <FiArrowRight aria-hidden="true" /></Link>
              <a href="#sample" className={style.sampleLink}>Try the sample <FiArrowDown aria-hidden="true" /></a>
            </div>
          </div>
          <SampleForm />
        </section>

        <section id="how-it-works" className={style.workflow} aria-labelledby="workflow-title" tabIndex={-1}>
          <h2 id="workflow-title">From draft to responses</h2>
          <ol className={style.steps}>
            {steps.map(({title, text, icon: Icon}) => (
              <li key={title}>
                <Icon aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <div className={style.builderPreview}>
          <img src={heroImg} alt="Example of a chatbot flow with connected question and reply blocks" width="3454" height="1976" loading="lazy" />
        </div>

        <FormComparison />

        <section className={style.contentSection} id="features" aria-labelledby="features-title" tabIndex={-1}>
          <div className={style.featureRow}>
            <div>
              <h2 id="features-title">Easy building experience</h2>
              <p>Drag and drop blocks to build your form. Describe what you need to Form Bot AI to get an editable draft, then rearrange the blocks or ask for a revision.</p>
            </div>
            <img src={easyImg} alt="Chatbot builder showing draggable blocks" width="1718" height="1138" loading="lazy" />
          </div>

          <div className={`${style.featureRow} ${style.featureReverse}`}>
            <div>
              <h2>Share or embed your form</h2>
              <p>Copy your form’s share link from the workspace. Send it directly or embed the chat on a page that supports iframes.</p>
            </div>
            <img src={embedImg} alt="Examples of ways to share or display a chat form" width="1718" height="1138" loading="lazy" />
          </div>

          <div className={style.integration}>
            <div className={style.sectionIntro}>
              <h2>Integrate with your platform</h2>
              <p>Use the public chat link on your website, in an app, or anywhere you can share a URL.</p>
            </div>
            <img src={companiesImg} alt="Examples of platforms for publishing and sharing forms" width="1400" height="288" loading="lazy" />
          </div>
        </section>

        <section className={`${style.contentSection} ${style.results}`} aria-labelledby="results-title">
          <div>
            <h2 id="results-title">Collect results in real time</h2>
            <p>Answers from submitted chats appear in the Responses tab. Open a submission to review each answer in order.</p>
          </div>
          <div className={style.chatPreview}>
            <img className={style.chatAvatar} src={avatar} alt="" width="36" height="36" loading="lazy" />
            <div className={style.previewMessages}>
              <p className={style.question}>When you submit this chat, your answers appear in the workspace.</p>
              <p className={style.question}>You can think of it as a guestbook.</p>
              <p className={style.question}>Ready?</p>
              <p className={style.answer}>Yeah!</p>
            </div>
          </div>
        </section>

        <section className={style.contentSection} aria-labelledby="more-features-title">
          <div className={style.sectionIntro}>
            <h2 id="more-features-title">And many more features</h2>
            <p>Organize your forms with folders and explore ideas from the original feature showcase.</p>
          </div>
          <ul className={style.featureGrid}>
            {featureDetails.map(({title, description, image}) => (
              <li key={title}>
                <img src={image} alt="" width="48" height="48" loading="lazy" />
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className={`${style.contentSection} ${style.teams}`} aria-labelledby="teams-title">
          <h2 id="teams-title">For teams and creators around the world</h2>
          <div className={style.teamLogos}>
            {teamImg.map((image) => <img key={image} src={image} alt="" loading="lazy" />)}
          </div>
        </section>

        <section className={`${style.contentSection} ${style.closing}`} aria-labelledby="closing-title">
          <img src={closingArtLeft} alt="" width="386" height="386" loading="lazy" />
          <div>
            <h2 id="closing-title">Improve conversion and user engagement with FormBots</h2>
            <Link to="/folder/main" className={style.primaryAction}>Create a FormBot <FiArrowRight aria-hidden="true" /></Link>
            <p>Free to use.</p>
          </div>
          <img src={closingArtRight} alt="" width="300" height="350" loading="lazy" />
        </section>
      </main>

      <footer className={style.footer}>
        <div className={style.footerCredit}>
          <span>FormBot</span>
          <p>Made by <a href="https://skdivedi.dev/">Satyabrat Divedi</a></p>
        </div>
        <ul aria-label="Project resources">
          <li>Status</li>
          <li><a href={`${repositoryUrl}#readme`}>Documentation</a></li>
          <li>Roadmap</li>
          <li>Pricing</li>
        </ul>
        <ul aria-label="Community">
          <li>Discord</li>
          <li><a href={repositoryUrl}>GitHub repository</a></li>
          <li>Twitter</li>
          <li>LinkedIn</li>
          <li>OSS Friends</li>
        </ul>
        <ul aria-label="About and policies">
          <li><a href="#home-title">About</a></li>
          <li>Contact</li>
          <li>Terms of Service</li>
          <li>Privacy Policy</li>
        </ul>
      </footer>
    </div>
  );
}
