/* eslint-disable react-hooks/exhaustive-deps */
import {useCallback, useEffect, useRef, useState} from "react";
import {MdOutlineTextsms} from "react-icons/md";
import {CiImageOn} from "react-icons/ci";
import {FiVideo} from "react-icons/fi";
import {MdGif} from "react-icons/md";
import {PiTextTBold} from "react-icons/pi";
import {MdOutlineNumbers} from "react-icons/md";
import {MdAlternateEmail} from "react-icons/md";
import {IoCallOutline} from "react-icons/io5";
import {CiCalendarDate} from "react-icons/ci";
import {FaRegStar} from "react-icons/fa";
import {RiDeleteBin6Line} from "react-icons/ri";
import flag from "./../../assets/flag.png";
import style from "./botPage.module.css";
import {useLocation, useNavigate} from "react-router-dom";
import {useDispatch, useSelector} from "react-redux";
import {setBot} from "../../redux/botSlice";
import Skeleton, {SkeletonTheme} from "react-loading-skeleton";
import {setBotUpdate} from "../../redux/botUpdateSlice";
import toast from "react-hot-toast";
import Cookies from 'js-cookie';

const BotPage = ({isBotSaved, skeleton, botDetails}) => {
  const tokenId = Cookies.get('tokenId');
  const updateData = useSelector((store) => store?.botUpdateReducer?.updateData);
  const location = useLocation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const mainFolder = location.pathname.split("/")[2];
  let botName = decodeURI(location.pathname.split("/")[4]);
  const localData = JSON.parse(localStorage.getItem("storeBot")) || {};
  const [botArr, setBotArr] = useState(updateData.botArr || []);
  const [botData, setBotData] = useState({botName: "", theme: "light", botArr});
  const lastBlockRef = useRef(null);
  const blockAdded = useRef(false);

  const fetchFolderFn = useCallback(async () => {
    try {
      const res = await fetch(`https://form-bot-backend1.vercel.app/api/bot_details/${mainFolder}/${botName}`, {
        method: "GET",
        headers: {
          'Authorization': tokenId,
        },
        credentials: "include",
      });
      const result = await res.json();
      if (res.ok) {
        if (Object.keys(updateData)?.length == 0) {
          setBotArr(result.botArr);
          dispatch(setBotUpdate(result));
        }
      } else {
        toast.error(result.msg);
        navigate(`/folder/${mainFolder}`);
      }
    } catch (error) {
      console.log(error);
    }
  }, [mainFolder, botName]);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (isBotSaved) fetchFolderFn();
  }, [fetchFolderFn]);

  const botClkHandler = (type, category) => {
    blockAdded.current = true;
    setBotArr([...botArr, {type, category, value: ""}]);
  };
  const deleteBotHandler = (i) => {
    setBotArr(botArr.filter((_, index) => index !== i));
  };

  const botInputHandler = (event, i) => {
    setBotArr((prevBot) => {
      return prevBot.map((bot, innerIndex) => {
        if (innerIndex !== i) return bot;
        return {
          ...bot,
          value: event.target.value,
        };
      });
    });
  };

  useEffect(() => {
    if (!isBotSaved) {
      const data = {...botData, botArr};
      data.botName = localData.botName || "";
      dispatch(setBot(data));
    } else {
      const updatedData = {...updateData, botArr};
      dispatch(setBotUpdate(updatedData));
    }
  }, [botArr, botData]);

  useEffect(() => {
    if (!isBotSaved) {
      setBotArr(localData.botArr || []);
      setBotData({
        botName: localData.botName || "",
        theme: localData.theme || "light",
        botArr: localData.botArr || [],
      });
    }
  }, [mainFolder]);

  useEffect(() => {
    if (!blockAdded.current) return;
    blockAdded.current = false;
    lastBlockRef.current?.querySelector("textarea")?.focus({preventScroll: true});
    lastBlockRef.current?.scrollIntoView({block: "nearest"});
  }, [botArr]);

  let occurrenceCounter = {};
  function countWithSequence(type, category) {
    const key = `${type}-${category}`;
    !occurrenceCounter[key] ? (occurrenceCounter[key] = 1) : (occurrenceCounter[key] += 1);
    return occurrenceCounter[key];
  }

  return (
    <>
      <div className={style.mainContainer}>
        <div className={style.leftChooseContainer}>
          <div className={style.bubblesBox}>
            <h3>Questions</h3>
            <div className={style.box}>
              <button type="button" onClick={() => botClkHandler("Text", "Bubble")}>
                <MdOutlineTextsms className={style.icon1} /> Text
              </button>
              <button type="button" onClick={() => botClkHandler("Image", "Bubble")}>
                <CiImageOn className={style.icon1} /> Image
              </button>
              <button type="button" onClick={() => botClkHandler("Video", "Bubble")}>
                <FiVideo className={style.icon1} /> Video
              </button>
              <button type="button" onClick={() => botClkHandler("GIF", "Bubble")}>
                <MdGif className={style.iconGif} /> GIF
              </button>
            </div>
          </div>
          <div className={style.bubblesBox}>
            <h3>Inputs</h3>
            <div className={style.box}>
              <button type="button" onClick={() => botClkHandler("Text", "Input")}>
                <PiTextTBold className={style.icon2} /> Text
              </button>
              <button type="button" onClick={() => botClkHandler("Number", "Input")}>
                <MdOutlineNumbers className={style.icon2} /> Number
              </button>
              <button type="button" onClick={() => botClkHandler("Email", "Input")}>
                <MdAlternateEmail className={style.icon2} /> Email
              </button>
              <button type="button" onClick={() => botClkHandler("Phone", "Input")}>
                <IoCallOutline className={style.icon2} /> Phone
              </button>
              <button type="button" onClick={() => botClkHandler("Date", "Input")}>
                <CiCalendarDate className={style.icon2} /> Date
              </button>
              <button type="button" onClick={() => botClkHandler("Rating", "Input")}>
                <FaRegStar className={style.icon2} /> Rating
              </button>
            </div>
          </div>
        </div>
        {/* right Container */}
        <div className={style.rightContainer}>
          <div className={style.startTxt}>
            <img src={flag} alt="" /> {isBotSaved ? "You can Update" : "Start"}
          </div>

          {skeleton ? (
            <div className={style.skeleton}>
              <SkeletonTheme baseColor="#202020" highlightColor="#444">
                <Skeleton count={4} height={90} borderRadius={14} style={{marginBottom: "16px"}} />
              </SkeletonTheme>
            </div>
          ) : (
            botArr?.map((bot, i) => (
              <div
                key={i}
                ref={i === botArr.length - 1 ? lastBlockRef : undefined}
                className={bot.category === "Input" ? `${style.botBox} ${style.inputBlock}` : style.botBox}
              >
                {bot.type} {countWithSequence(bot.type, bot.category)}
                <button type="button" onClick={() => deleteBotHandler(i)} className={style.deleteBtn} aria-label={`Delete ${bot.type} block`}>
                  <RiDeleteBin6Line />
                </button>
                {bot.category !== "Input" && (
                  <textarea
                    value={bot.value}
                    onChange={(event) => botInputHandler(event, i)}
                    placeholder={bot.type == "Text" ? "Enter text" : "Click to add link"}
                    aria-label={bot.type === "Text" ? "Question text" : `${bot.type} link`}
                  />
                )}
                {bot.category == "Input" && (
                  <p className={style.userTxt}>Note: User will input {bot.type} {bot.type === "Phone" ? "No. " : ""}on his form</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default BotPage;
