import {useState} from "react";
import {Link, useSearchParams} from "react-router-dom";
import {IoMdArrowBack} from "react-icons/io";
import {FcGoogle} from "react-icons/fc";
import Ellipse2 from "./../../assets/Ellipse2.png";
import Ellipse1 from "./../../assets/Ellipse1.png";
import tringle from "./../../assets/tringle.png";
import {authClient} from "../../lib/authClient";
import style from "./login.module.css";

const failureMessage = "Could not sign in with Google. Please try again.";
const callbackErrors = new Map([
  ["account_not_linked", "Could not link this Google account to your FormBot workspace. Use the Gmail or Google Workspace address associated with your account."],
  ["access_denied", "Google sign-in was canceled. You can try again."],
]);

const Login = () => {
  const [searchParams] = useSearchParams();
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [error, setError] = useState(() => {
    const callbackError = searchParams.get("error");
    return callbackError ? callbackErrors.get(callbackError) ?? failureMessage : "";
  });

  async function signInWithGoogle() {
    setIsSigningIn(true);
    setError("");
    try {
      const origin = window.location.origin;
      const {error: signInError} = await authClient.signIn.social({
        provider: "google",
        callbackURL: new URL("/", origin).href,
        newUserCallbackURL: new URL("/folder/main", origin).href,
        errorCallbackURL: new URL("/login", origin).href,
      });
      if (!signInError) return;
      setError(signInError.code === "PROVIDER_NOT_FOUND" ? "Google sign-in is currently unavailable." : failureMessage);
    } catch {
      setError(failureMessage);
    }
    setIsSigningIn(false);
  }

  return (
    <main className={style.loginPage}>
      <Link to="/" className={style.backIcon} aria-label="Back to home">
        <IoMdArrowBack size={28} />
      </Link>
      <img className={style.tringleImg} src={tringle} alt="" />
      <img className={style.Ellipse1} src={Ellipse1} alt="" />
      <img className={style.Ellipse2} src={Ellipse2} alt="" />
      <div className={style.loginContent}>
        <h1 className={style.authTitle}>Sign in to FormBot</h1>
        <button type="button" className={style.googleButton} onClick={signInWithGoogle} disabled={isSigningIn}>
          <FcGoogle size={20} aria-hidden="true" /> {isSigningIn ? "Connecting…" : "Sign in with Google"}
        </button>
        {error && <p className={style.error} role="alert">{error}</p>}
      </div>
    </main>
  );
};

export default Login;
