import style from "./register.module.css";
import {Link, useNavigate} from "react-router-dom";
import {IoMdArrowBack} from "react-icons/io";
import {FcGoogle} from "react-icons/fc";
import Ellipse2 from "./../../assets/Ellipse2.png";
import Ellipse1 from "./../../assets/Ellipse1.png";
import {useGoogleAuth} from "./useGoogleAuth";

const Register = () => {
  const navigate = useNavigate();
  const google = useGoogleAuth({signUp: true});

  return (
    <div className={style.signUpFormContainer}>
      <button type="button" className={style.backIcon} onClick={() => navigate("/")} aria-label="Back to home">
        <IoMdArrowBack size={28} />
      </button>
      <img className={style.Ellipse1} src={Ellipse1} alt="" />
      <img className={style.Ellipse2} src={Ellipse2} alt="" />
      <section className={style.signUpForm}>
        <h1 className={style.authTitle}>Create your FormBot account</h1>
        <button type="button" className={style.googleButton} onClick={google.continueWithGoogle} disabled={google.isPending}>
          <FcGoogle size={20} aria-hidden="true" /> {google.isPending ? "Connecting…" : "Sign up with Google"}
        </button>
        {google.error && <p className={style.error} role="alert">{google.error}</p>}
        <p className={style.loginLink}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </section>
    </div>
  );
};

export default Register;
