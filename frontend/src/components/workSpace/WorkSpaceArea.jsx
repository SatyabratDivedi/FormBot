import {useEffect, useState} from "react";
import PropTypes from "prop-types";
import {Link, NavLink, useLocation, useNavigate, useParams} from "react-router-dom";
import {useDispatch, useSelector, useStore} from "react-redux";
import {FiArrowLeft, FiEdit2, FiLink2, FiTrash2} from "react-icons/fi";
import toast from "react-hot-toast";
import {setBot} from "../../redux/botSlice";
import {setBotUpdate} from "../../redux/botUpdateSlice";
import style from "./workSpaceAera.module.css";
import BotPage from "../botPage/BotPage";
import ThemePage from "../themePage/ThemePage";
import ResponsePage from "../responsePage/ResponsePage";

const emptyForm = {botName: "", theme: "light", botArr: []};

const WorkSpaceArea = ({isBotSaved = false}) => {
  const {folderName, botName, botId} = useParams();
  const draft = useSelector((store) => store.botReducer.data);
  const updateData = useSelector((store) => store.botUpdateReducer.updateData);
  const [loadedBot, setLoadedBot] = useState(null);
  const [saving, setSaving] = useState(false);
  const {pathname} = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const store = useStore();
  const mainRoute = pathname.split("/")[3];
  const folderPath = `/folder/${encodeURIComponent(folderName)}`;
  const botPath = isBotSaved ? `/${encodeURIComponent(botName)}/${botId}` : "";
  const isLoading = isBotSaved && (loadedBot?._id !== botId || updateData._id !== botId);
  const form = isBotSaved ? (isLoading ? emptyForm : updateData) : {...emptyForm, ...draft};
  const canSave = !saving && !isLoading && form.botName?.trim() && form.botArr.length &&
    (!isBotSaved || JSON.stringify(loadedBot) !== JSON.stringify(form));

  useEffect(() => {
    const controller = new AbortController();
    async function loadWorkspace() {
      try {
        const endpoint = isBotSaved
          ? `/api/bot_details/${encodeURIComponent(folderName)}/${encodeURIComponent(botName)}`
          : "/api/get_folder_details";
        const response = await fetch(endpoint, {signal: controller.signal});
        if (response.status === 401) return navigate("/login");
        const result = await response.json();
        if (!response.ok) throw new Error(result.msg);
        if (controller.signal.aborted || !isBotSaved) return;
        if (result._id !== botId) throw new Error("Form not found.");
        if (store.getState().botUpdateReducer.updateData._id !== result._id) dispatch(setBotUpdate(result));
        setLoadedBot(result);
      } catch (error) {
        if (controller.signal.aborted) return;
        toast.error(error.message || "Could not load the form.");
        navigate(folderPath);
      }
    }
    loadWorkspace();
    return () => controller.abort();
  }, [botId, botName, dispatch, folderName, folderPath, isBotSaved, navigate, store]);

  const changeForm = (change) => {
    const {botReducer, botUpdateReducer} = store.getState();
    const current = isBotSaved ? botUpdateReducer.updateData : {...emptyForm, ...botReducer.data};
    if (isBotSaved && current._id !== botId) return;
    const changes = typeof change === "function" ? change(current) : change;
    dispatch((isBotSaved ? setBotUpdate : setBot)({...current, ...changes}));
  };

  const saveForm = async () => {
    if (!canSave) return;
    setSaving(true);
    const data = {...form, botName: form.botName.trim()};
    const toastId = toast.loading(isBotSaved ? "Updating form…" : "Saving form…");
    try {
      const response = await fetch(isBotSaved ? `/api/bot_update/${botId}` : "/api/save_bot", {
        method: isBotSaved ? "PATCH" : "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(isBotSaved ? data : {data, folder: folderName}),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.msg);
      if (!isBotSaved) dispatch(setBot(emptyForm));
      toast.success(isBotSaved ? "Form updated." : "Form saved.", {id: toastId});
      navigate(folderPath);
    } catch (error) {
      toast.error(error.message || "Could not save the form.", {id: toastId});
    } finally {
      setSaving(false);
    }
  };

  const shareBot = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/share_bot/${botId}`);
      toast.success("Share link copied.");
    } catch {
      toast.error("Could not copy the share link.");
    }
  };

  const deleteBot = async () => {
    const toastId = toast.loading("Deleting form…");
    try {
      const response = await fetch(`/api/bot_delete/${botId}`, {method: "DELETE"});
      const result = await response.json();
      if (!response.ok) throw new Error(result.msg);
      toast.success("Form deleted.", {id: toastId});
      navigate(folderPath);
    } catch (error) {
      toast.error(error.message || "Could not delete the form.", {id: toastId});
    }
  };

  const navClassName = ({isActive}) => `${isActive ? style.botText : ""} ${style.navTxt}`;

  return (
    <div className={style.workSpaceMainContainer}>
      <header className={style.workspaceHeader}>
        <div className={style.toolbar}>
          <div className={style.identity}>
            <Link to={folderPath} className={style.iconButton} aria-label="Back to folder" title="Back to folder">
              <FiArrowLeft aria-hidden="true" />
            </Link>
            <label className={style.nameField}>
              <input
                aria-label="Form name"
                title={form.botName || undefined}
                disabled={isLoading || saving}
                onChange={(event) => changeForm({botName: event.target.value})}
                placeholder="Untitled form"
                value={form.botName ?? ""}
              />
              <FiEdit2 aria-hidden="true" />
            </label>
          </div>
          <nav className={style.workspaceNav} aria-label="Form workspace">
            <NavLink to={`${folderPath}/bot${botPath}`} className={navClassName}>Build</NavLink>
            <NavLink to={`${folderPath}/theme${botPath}`} className={navClassName}>Theme</NavLink>
            {isBotSaved && <NavLink to={`${folderPath}/response${botPath}`} className={navClassName}>Responses</NavLink>}
          </nav>
          <div className={style.actions}>
            {isBotSaved && (
              <>
                <button type="button" disabled={isLoading || saving} onClick={deleteBot} className={`${style.iconButton} ${style.deleteBtn}`} aria-label="Delete form" title="Delete form">
                  <FiTrash2 aria-hidden="true" />
                </button>
                <button type="button" disabled={isLoading} onClick={shareBot} className={style.shareBtn} aria-label="Copy share link" title="Copy share link">
                  <FiLink2 aria-hidden="true" /><span>Copy link</span>
                </button>
              </>
            )}
            <button type="button" disabled={!canSave} onClick={saveForm} className={style.saveBtn}>
              {isBotSaved ? "Save changes" : "Save"}
            </button>
          </div>
        </div>
      </header>
      {mainRoute === "bot" && <BotPage key={botId ?? folderName} form={form} onChange={changeForm} loading={isLoading} saving={saving} />}
      {mainRoute === "theme" && <ThemePage theme={form.theme || "light"} onChange={(theme) => changeForm({theme})} disabled={isLoading || saving} />}
      {mainRoute === "response" && <ResponsePage />}
    </div>
  );
};

WorkSpaceArea.propTypes = {isBotSaved: PropTypes.bool};

export default WorkSpaceArea;
