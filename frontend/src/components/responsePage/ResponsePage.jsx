import {useEffect, useState} from "react";
import style from "./responsePage.module.css";
import backgroundImage from "../../assets/whatsappImg.webp";
import toast from "react-hot-toast";
import {useParams} from "react-router-dom";
import {RxCross2} from "react-icons/rx";
import Skeleton, {SkeletonTheme} from "react-loading-skeleton";

const ResponsePage = () => {
  const param = useParams();
  const [responseData, setResponseData] = useState([]);
  const [skeleton, setSkeleton] = useState(true);
  const [showPopUp, setShowPopUp] = useState(false);
  const [showDataDetails, setShowDataDetails] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    async function fetchResponses() {
      setSkeleton(true);
      setResponseData([]);
      try {
        const res = await fetch(`/api/get_bot_response/${param.botId}`, {signal: controller.signal});
        const result = await res.json();
        if (!res.ok) throw new Error(result.msg);
        setResponseData(result.botResponse);
      } catch (error) {
        if (!controller.signal.aborted) toast.error(error.message, {duration: 1000});
      } finally {
        if (!controller.signal.aborted) setSkeleton(false);
      }
    }
    fetchResponses();
    return () => controller.abort();
  }, [param.botId]);

  const dateFormate = (createdAtDate) => {
    const date = new Date(createdAtDate);
    const options = {timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit"};
    return date.toLocaleString("en-IN", options);
  };

  const giveFirstQuestion = (botArr) => {
    const firstInput = botArr.find((bot) => bot.category === "Input");
    if (firstInput?.label) return firstInput.label;
    const findFirstAnswerBot = botArr.find((bot) => bot.category == "Bubble");
    return findFirstAnswerBot?.value;
  };

  const giveFirstAnswer = (botArr) => {
    const findFirstAnswerBot = botArr.find((bot) => bot.category == "Input");
    return findFirstAnswerBot?.value;
  };
  const showResponseDetails = (data) => {
    setShowDataDetails(data?.botResponseArr);
    setShowPopUp(true);
  };

  return (
    <>
      <div className={style.responseMainContainer}>
        {/* boxContainer */}
        <div className={style.boxContainer}>
          <div className={style.box}>
            <div>Total Response</div>
            <div style={{fontSize: ".9rem", color: "gray"}}>{responseData.length == 0 || responseData.length == undefined ? "No Any Response" : responseData.length}</div>
          </div>
        </div>
        {/* submissionContainer */}
        <div className={style.tableContainer} role="region" aria-label="Form responses" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th>Response Id</th>
                <th>First Question</th>
                <th>First Answer</th>
                <th>Submitted at</th>
              </tr>
            </thead>
            <tbody>
              {skeleton ? (
                <tr>
                  {Array.from({length: 4}).map((_, i) => (
                    <td key={i}>
                      <SkeletonTheme baseColor="#202020" highlightColor="#444">
                        <div style={{width: "100%"}}>
                          <Skeleton height={30} borderRadius={5} />
                        </div>
                      </SkeletonTheme>
                    </td>
                  ))}
                </tr>
              ) : responseData.length == 0 ? (
                <tr>
                  <td style={{textAlign: "center"}} colSpan={4}>
                    No any response till now
                  </td>
                </tr>
              ) : (
                responseData.map((data) => (
                  <tr key={data._id}>
                    <td>
                      <button type="button" className={style.responseButton} onClick={() => showResponseDetails(data)}>
                        {data._id}
                      </button>
                    </td>
                    <td>{giveFirstQuestion(data.botResponseArr)}</td>
                    <td>{giveFirstAnswer(data.botResponseArr)}</td>
                    <td>{dateFormate(data.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {/* responsePopUpShow */}
        {showPopUp && (
          <aside aria-label="Response details" style={{backgroundImage: `url(${backgroundImage})`}} className={style.responsePopUpShow}>
            <button type="button" className={style.closeButton} onClick={() => setShowPopUp(false)} aria-label="Close response details">
              <RxCross2 />
            </button>
            <div className={style.responseMessages}>
              {showDataDetails.map((bot, i) => (
                <div
                  key={i}
                  className={bot.category === "Bubble" ? `${style.botBox} ${style.question}` : style.botBox}
                >
                  {bot.category === "Bubble" ? (
                    <div>
                      {bot.type === "Image" && <img src={bot.value} alt="Question" height={250} width={250} />}
                      {bot.type === "Video" &&
                        (bot.value.includes("youtube.com") || bot.value.includes("youtu.be") ? (
                          <iframe
                            src={`https://www.youtube.com/embed/${new URL(bot.value).searchParams.get("v") || bot.value.split("/").pop()}`}
                            height={250}
                            width={250}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            title="YouTube video"
                          ></iframe>
                        ) : (
                          <video src={bot.value} controls height={200} width={200} />
                        ))}
                      {bot.type === "GIF" && <img src={bot.value} alt="Question" height={200} width={200} />}
                      {bot.type === "Text" && <p>{bot.value}</p>}
                    </div>
                  ) : (
                    <p>{bot.label && <><strong>{bot.label}</strong><br /></>}{bot.value}</p>
                  )}
                </div>
              ))}
            </div>
          </aside>
        )}
      </div>
    </>
  );
};

export default ResponsePage;
