import {useState} from "react";
import style from "./register.module.css";
import {Link, useNavigate} from "react-router-dom";
import {IoMdArrowBack} from "react-icons/io";
import {FcGoogle} from "react-icons/fc";
import Ellipse2 from "./../../assets/Ellipse2.png";
import Ellipse1 from "./../../assets/Ellipse1.png";
import tringle from "./../../assets/tringle.png";
import toast from "react-hot-toast";
import {authClient} from "../../lib/authClient";
import {useGoogleAuth} from "./useGoogleAuth";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSigningIn, setIsSigningIn] = useState(false);
  const google = useGoogleAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSigningIn(true);
    try {
      const {error} = await authClient.signIn.email({email: email.trim(), password});
      if (error) {
        toast.error(error.message || "Could not sign in.");
        return;
      }
      navigate("/");
    } catch {
      toast.error("Could not sign in. Please try again.");
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <div className={style.signUpFormContainer}>
      <button type="button" className={style.backIcon} onClick={() => navigate("/")} aria-label="Back to home">
        <IoMdArrowBack size={28} />
      </button>
      <img className={style.tringleImg} src={tringle} alt="" />
      <img className={style.Ellipse1} src={Ellipse1} alt="" />
      <img className={style.Ellipse2} src={Ellipse2} alt="" />
      <form onSubmit={handleSubmit} className={style.signUpForm}>
        <h1 className={style.authTitle}>Sign in</h1>
        <button type="button" className={style.googleButton} onClick={google.continueWithGoogle} disabled={google.isPending || isSigningIn}>
          <FcGoogle size={20} aria-hidden="true" /> {google.isPending ? "Connecting…" : "Sign in with Google"}
        </button>
        {google.error && <p className={style.error} role="alert">{google.error}</p>}
        <p className={style.separator}>or sign in with email</p>
        <div className={style.formGroup}>
          <label htmlFor="email">Email</label>
          <input
            type="email"
            placeholder="Enter your email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
            className={style.formGroupBorder}
          />
        </div>
        <div className={style.formGroup}>
          <label htmlFor="password">Password</label>
          <input
            type="password"
            placeholder="***********"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
            className={style.formGroupBorder}
          />
        </div>
        <button type="submit" className={style.signUpButton} disabled={isSigningIn || google.isPending}>
          {isSigningIn ? "Signing in…" : "Sign in"}
        </button>
        <p className={style.loginLink}>
          New to FormBot? <Link to="/register">Sign up</Link>
        </p>
      </form>
    </div>
  );
};

export default Login;
