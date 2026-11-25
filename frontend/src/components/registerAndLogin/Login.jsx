import {useState} from "react";
import style from "./register.module.css";
import {Link, useNavigate} from "react-router-dom";
import {IoMdArrowBack} from "react-icons/io";
import Ellipse2 from "./../../assets/Ellipse2.png";
import Ellipse1 from "./../../assets/Ellipse1.png";
import tringle from "./../../assets/tringle.png";
import toast from "react-hot-toast";
import {useDispatch} from "react-redux";
import {storeIsLogin} from "../../redux/isLoginSlice";
import Cookies from 'js-cookie';

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!email) newErrors.email = "Email is required";
    if (!password) newErrors.password = "Password is required";
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
    } else {
      setErrors({});
      const toastId = toast.loading("Verifying....");
      try {
        const res = await fetch("https://form-bot-backend1.vercel.app/api/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({email, password}),
          credentials: "include",
        });
        const result = await res.json();
        if (res.ok) {
          Cookies.set('tokenId', result.tokenId, { expires: 1 });
          navigate("/");
          dispatch(storeIsLogin(true));
          toast.success(result.msg, {id: toastId});
        } else {
          toast.error(result.msg, {id: toastId});
        }
      } catch (error) {
        toast.error(error.message, {id: toastId});
      }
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
        <div className={style.formGroup}>
          <label htmlFor="email">Email</label>
          <input
            type="email"
            placeholder="Enter your email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`${errors.email && style.borderError} ${style.formGroupBorder}`}
          />
          {errors.email && <p className={style.error}>{errors.email}</p>}
        </div>
        <div className={style.formGroup}>
          <label htmlFor="password">Password</label>
          <input
            type="password"
            placeholder="***********"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`${errors.password && style.borderError} ${style.formGroupBorder}`}
          />
          {errors.password && <p className={style.error}>{errors.password}</p>}
        </div>
        <button type="submit" className={style.signUpButton}>
          Sign In
        </button>
        <p className={style.loginLink}>
          Don't have an account? <Link to={"/register"}>Register Now</Link>
        </p>
      </form>
    </div>
  );
};

export default Login;
