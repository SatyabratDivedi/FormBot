import PropTypes from "prop-types";
import style from "./themePage.module.css";
import theme1 from "./../../assets/theme1.png";
import theme2 from "./../../assets/theme2.png";
import theme3 from "./../../assets/theme3.png";
import whatsappDarkImg from "./../../assets/darkImg.webp";
import whatsappLightImg from "./../../assets/lightWhatsappImg.png";
import whatsappBlueImg from "./../../assets/whatsappImg.webp";
import circleImg from "./../../assets/me-square.png.png";
const ThemePage = ({theme, onChange, disabled}) => {

  return (
    <>
      <div className={style.themeMainContainer}>
        <div className={style.leftContainer}>
          <div>
            <h3>Customize the theme</h3>
          </div>
          <div className={style.boxContainer}>
            <button type="button" disabled={disabled} onClick={() => onChange("light")} aria-pressed={theme === "light"} className={style.box}>
              <img src={theme1} alt="" />
              <span>Light</span>
            </button>
            <button type="button" disabled={disabled} onClick={() => onChange("dark")} aria-pressed={theme === "dark"} className={style.box}>
              <img src={theme2} alt="" />
              <span>Dark</span>
            </button>
            <button type="button" disabled={disabled} onClick={() => onChange("blue")} aria-pressed={theme === "blue"} className={style.box}>
              <img src={theme3} alt="" />
              <span>Tail Blue</span>
            </button>
          </div>
        </div>
        {/* right section */}
        <div className={style.chatContainer} style={{backgroundImage: (theme == "dark" && `url(${whatsappDarkImg})` ) || (theme == "light" && `url(${whatsappLightImg})`) || (theme == "blue" && `url(${whatsappBlueImg})`)}}>
          <div className={style.previewMessage}>
            <img src={circleImg} alt="" />
            <h2 className={style.welcomeSms}>Hello</h2>
          </div>
          <div className={style.chatBubble}>Hi!</div>
        </div>
      </div>
    </>
  );
};

ThemePage.propTypes = {
  theme: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool.isRequired,
};

export default ThemePage;
