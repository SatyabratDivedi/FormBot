import {useEffect, useState} from "react";
import style from "./themePage.module.css";
import theme1 from "./../../assets/theme1.png";
import theme2 from "./../../assets/theme2.png";
import theme3 from "./../../assets/theme3.png";
import whatsappDarkImg from "./../../assets/darkImg.webp";
import whatsappLightImg from "./../../assets/lightWhatsappImg.png";
import whatsappBlueImg from "./../../assets/whatsappImg.webp";
import circleImg from "./../../assets/me-square.png.png";
import {useDispatch, useSelector} from "react-redux";
import {setBot} from "../../redux/botSlice";
import {setBotUpdate} from "../../redux/botUpdateSlice";

const ThemePage = ({botDetails, isBotSaved}) => {
  const updateData = useSelector((store) => store?.botUpdateReducer?.updateData);
  const arrData = JSON.parse(localStorage.getItem("storeBot"));
  const draftTheme = arrData?.theme;
  const [theme, setTheme] = useState(updateData.theme);
  const dispatch = useDispatch();

  const themeHandler = (themeName) => {
    setTheme(themeName);
    if (isBotSaved) {
        dispatch(setBotUpdate({...updateData, theme: themeName}));
    }
    if (arrData || !isBotSaved) {
      dispatch(setBot({...arrData, theme: themeName}));
    }
  };

  useEffect(() => {
    setTheme((isBotSaved ? updateData.theme : draftTheme) || "light");
  }, [isBotSaved, botDetails, draftTheme, updateData.theme]);

  return (
    <>
      <div className={style.themeMainContainer}>
        <div className={style.leftContainer}>
          <div>
            <h3>Customize the theme</h3>
          </div>
          <div className={style.boxContainer}>
            <button type="button" onClick={() => themeHandler("light")} aria-pressed={theme === "light"} className={style.box}>
              <img src={theme1} alt="" />
              <span>Light</span>
            </button>
            <button type="button" onClick={() => themeHandler("dark")} aria-pressed={theme === "dark"} className={style.box}>
              <img src={theme2} alt="" />
              <span>Dark</span>
            </button>
            <button type="button" onClick={() => themeHandler("blue")} aria-pressed={theme === "blue"} className={style.box}>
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

export default ThemePage;
