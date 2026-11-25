import {useCallback, useEffect, useState} from "react";
import {Link, useParams} from "react-router-dom";
import style from "./folders.module.css";
import {HiOutlineFolderPlus} from "react-icons/hi2";
import {RiDeleteBin6Line} from "react-icons/ri";
import {NavLink, useNavigate} from "react-router-dom";
import toast from "react-hot-toast";
import Folders_skeleton from "./Folders_skeleton";
import icon from "./../../assets/icon.png";
import {setBotUpdate} from "../../redux/botUpdateSlice";
import {useDispatch} from "react-redux";
import Cookies from 'js-cookie';

const Folders = () => {
  const tokenId = Cookies.get('tokenId');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [showFolderDelete, setShowFolderDelete] = useState({display: false, folderId: ""});
  const [folderName, setFolderName] = useState("");
  const [foldersArr, setFoldersArr] = useState();
  const [skeleton, setSkeleton] = useState(true);
  const params = useParams();
  const [userName, setUserName] = useState();

  const folderInputHandler = () => {
    if (folderName === "") return;
    const alreadyExists = foldersArr.map((folder) => folder.folderName).some((folder) => folder === folderName);
    if (alreadyExists) {
      alert("Folder name is already exists");
      return;
    }
    setFoldersArr([...foldersArr, {folderName: folderName.trim()}]);
    setShowCreateFolder(false);
    saveFolderFn();
    setFolderName("");
  };

  const fetchFolderFn = useCallback(async () => {
    try {
      const res = await fetch("https://form-bot-backend1.vercel.app/api/get_folder_details", {
        method: "GET",
        headers: {
          'Authorization': tokenId,
        },
        credentials: "include",
      });
      const result = await res.json();
      if (!res.ok) {
        setTimeout(() => {
          toast.error("you need to login first", {duration: 1000});
          navigate("/login");
        }, 500);
      } else {
        setUserName(result.user.name);
        setFoldersArr(result.allFolder);
        setSkeleton(false);
      }
    } catch (error) {
      toast.error(error.message, {duration: 1000});
      navigate("/");
    }
  }, [navigate]);

  useEffect(() => {
    fetchFolderFn();
  }, [fetchFolderFn]);

  const saveFolderFn = async () => {
    try {
      await fetch("https://form-bot-backend1.vercel.app/api/create_folder", {
        method: "POST",
        headers: {
          'Authorization': tokenId,
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({folderName}),
      });
      fetchFolderFn();
    } catch (error) {
      toast.error(error.message, {duration: 1000});
      console.log(error.message);
      navigate("/");
    }
  };

  const deleteFolderHandler = async (folderId) => {
    try {
      const res = await fetch(`https://form-bot-backend1.vercel.app/api/delete_folder/${folderId}`, {
        method: "DELETE",
        headers: {
          'Authorization': tokenId,
        },
        credentials: "include",
      });
    } catch (error) {
      toast.error(error.message, {duration: 400});
    }
  };

  const botArrFn = useCallback(() => {
    if (foldersArr) {
      const botArr = foldersArr?.filter((folder) => folder.folderName == params.folderName);
      return botArr[0].allBots.map((bot) => bot);
    }
  }, [foldersArr, params.folderName]);

  useEffect(() => {
    localStorage.setItem('storeBot', JSON.stringify({ botName: '', theme: 'light', botArr: [] }))
    botArrFn();
    dispatch(setBotUpdate({}));
  }, [botArrFn]);

  return (
    <>
      {skeleton ? (
        <Folders_skeleton />
      ) : (
        <div className={style.mainPage}>
          <header>
            <Link to="/" className={style.formBotHeader}>
              <img src={icon} alt="" />
              <div>FormBot</div>
            </Link>
            <div className={style.nameSpace}>Hi👋🏻 {userName}</div>
          </header>
          <div className={style.folderBoxContainer}>
            <button
              type="button"
              className={style.folderBox}
              onClick={() => {
                setShowCreateFolder(true);
                setShowFolderDelete({display: false});
              }}
            >
              <HiOutlineFolderPlus /> Create a folder
            </button>
            {foldersArr?.map((folder) => (
              <div key={folder._id} className={style.folderItem}>
                <NavLink to={`/folder/${folder.folderName}`} className={({isActive}) => `${style.folderBox} ${isActive ? style.activeBackground : ""}`}>
                  {folder.folderName}
                </NavLink>
                {folder.folderName !== "main" && (
                  <button
                    type="button"
                    className={style.deleteButton}
                    aria-label={`Delete folder ${folder.folderName}`}
                    onClick={() => {
                      setShowFolderDelete({display: true, folderId: folder._id});
                    }}
                  >
                    <RiDeleteBin6Line />
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className={style.boxContainer}>
            <Link to={`/folder/${params.folderName}/bot`} className={style.box}>
              <span className={style.addIcon} aria-hidden="true">+</span>
              <span>Create a typebot</span>
            </Link>
            {botArrFn().map((bot) => (
              <Link to={`/folder/${params.folderName}/bot/${bot.botName}/${bot._id}`} key={bot.botName} className={style.box}>
                <span>{bot.botName}</span>
              </Link>
            ))}
          </div>
          {(showCreateFolder || showFolderDelete.display) && (
            <div className={style.dialogBackdrop} onClick={(event) => {
              if (event.target === event.currentTarget) {
                setShowCreateFolder(false);
                setShowFolderDelete({display: false});
              }
            }}>
              <div className={style.addFolderPopup} role="dialog" aria-labelledby="folder-dialog-title">
                {showCreateFolder ? (
                  <form onSubmit={(event) => {
                    event.preventDefault();
                    folderInputHandler();
                  }}>
                    <h1 id="folder-dialog-title">Create a folder</h1>
                    <input onChange={(e) => setFolderName(e.target.value)} value={folderName} type="text" autoFocus placeholder="Enter folder name" aria-label="Folder name" />
                    <div className={style.cancelCreateBtn}>
                      <button type="submit">Done</button>
                      <button type="button" onClick={() => setShowCreateFolder(false)}>Cancel</button>
                    </div>
                  </form>
                ) : (
                  <>
                    <h1 id="folder-dialog-title">Are you sure you want to delete this folder?</h1>
                    <div className={style.cancelCreateBtn}>
                      <button type="button" onClick={() => {
                        setShowFolderDelete({display: false});
                        const findIndex = foldersArr.findIndex((folder) => folder._id == showFolderDelete.folderId);
                        foldersArr.splice(findIndex, 1);
                        navigate("/folder/main");
                        deleteFolderHandler(showFolderDelete.folderId);
                      }}>
                        Confirm
                      </button>
                      <button type="button" onClick={() => setShowFolderDelete({display: false})}>Cancel</button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default Folders;
