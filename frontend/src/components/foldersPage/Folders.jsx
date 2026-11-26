import {useCallback, useEffect, useRef, useState} from "react";
import {Link, NavLink, useNavigate, useParams} from "react-router-dom";
import {FiArrowRight, FiFileText, FiFolder, FiFolderPlus, FiPlus, FiTrash2} from "react-icons/fi";
import toast from "react-hot-toast";
import {useDispatch} from "react-redux";
import icon from "../../assets/icon.png";
import {setBot} from "../../redux/botSlice";
import {setBotUpdate} from "../../redux/botUpdateSlice";
import Folders_skeleton from "./Folders_skeleton";
import style from "./folders.module.css";

const folderPath = (name) => `/folder/${encodeURIComponent(name)}`;
const folderLabel = (name) => name === "main" ? "Main" : name;

export default function Folders() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {folderName: activeName} = useParams();
  const [workspace, setWorkspace] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [dialog, setDialog] = useState(null);
  const [folderName, setFolderName] = useState("");
  const [dialogError, setDialogError] = useState("");
  const [pending, setPending] = useState(false);
  const dialogRef = useRef(null);

  const loadFolders = useCallback(async (signal) => {
    setLoadError("");
    try {
      const response = await fetch("/api/get_folder_details", {signal});
      if (signal?.aborted) return;
      if (response.status === 401) {
        navigate("/login", {replace: true});
        return;
      }
      if (!response.ok) throw new Error("Could not load folders. Try again.");
      const result = await response.json();
      if (!signal?.aborted) setWorkspace(result);
    } catch {
      if (!signal?.aborted) setLoadError("Could not load folders. Try again.");
    }
  }, [navigate]);

  useEffect(() => {
    const controller = new AbortController();
    loadFolders(controller.signal);
    return () => controller.abort();
  }, [loadFolders]);

  useEffect(() => {
    dispatch(setBotUpdate({}));
  }, [dispatch, activeName]);

  useEffect(() => {
    const element = dialogRef.current;
    if (!element) return;
    if (dialog && !element.open) element.showModal();
    if (!dialog && element.open) element.close();
  }, [dialog]);

  const folders = workspace?.allFolder ?? [];
  const activeFolder = folders.find((folder) => folder.folderName === activeName);
  const forms = activeFolder?.allBots ?? [];
  const newFormPath = `${folderPath(activeName)}/bot`;

  const startNewForm = () => dispatch(setBot({botName: "", theme: "light", botArr: []}));

  function openDialog(next) {
    setFolderName("");
    setDialogError("");
    setDialog(next);
  }

  function closeDialog() {
    if (!pending) setDialog(null);
  }

  async function submitFolderAction(event) {
    event.preventDefault();
    if (!dialog || pending) return;

    const creating = dialog.kind === "create";
    const name = folderName.trim();
    if (creating && !name) return;
    if (creating && folders.some((folder) => folder.folderName === name)) {
      setDialogError("A folder with that name already exists.");
      return;
    }

    setPending(true);
    setDialogError("");
    try {
      const response = creating
        ? await fetch("/api/create_folder", {
          method: "POST",
          headers: {"Content-Type": "application/json"},
          body: JSON.stringify({folderName: name}),
        })
        : await fetch(`/api/delete_folder/${dialog.folder._id}`, {method: "DELETE"});
      if (response.status === 401) {
        navigate("/login", {replace: true});
        return;
      }
      if (!response.ok) {
        if (creating && response.status === 409) throw new Error("A folder with that name already exists.");
        throw new Error(creating ? "Could not create the folder. Try again." : "Could not delete the folder. Try again.");
      }

      setDialog(null);
      if (creating) {
        toast.success("Folder created.");
        await loadFolders();
      } else {
        setWorkspace((current) => ({
          ...current,
          allFolder: current.allFolder.filter((folder) => folder._id !== dialog.folder._id),
        }));
        if (dialog.folder.folderName === activeName) navigate(folderPath("main"));
        toast.success("Folder deleted.");
      }
    } catch (error) {
      setDialogError(error.message);
    } finally {
      setPending(false);
    }
  }

  if (!workspace && !loadError) return <Folders_skeleton />;

  return (
    <div className={style.mainPage}>
      <header className={style.header}>
        <div className={style.topBar}>
          <Link to="/" className={style.formBotHeader}>
            <img src={icon} alt="" />
            <span>FormBot</span>
          </Link>
          {workspace?.user?.name && <span className={style.accountName} title={workspace.user.name}>{workspace.user.name}</span>}
        </div>
      </header>

      <div className={style.workspace}>
        <aside className={style.sidebar} aria-labelledby="folders-title">
          <div className={style.sidebarHeading}>
            <h2 id="folders-title">Folders</h2>
            <button type="button" className={style.secondaryButton} disabled={!workspace || pending} onClick={() => openDialog({kind: "create"})}>
              <FiFolderPlus aria-hidden="true" /> New folder
            </button>
          </div>
          <nav aria-label="Folders">
            <ul className={style.folderList}>
              {folders.map((folder) => (
                <li key={folder._id} className={style.folderItem}>
                  <NavLink to={folderPath(folder.folderName)} caseSensitive end className={style.folderLink}>
                    <FiFolder aria-hidden="true" />
                    <span>{folderLabel(folder.folderName)}</span>
                  </NavLink>
                  {folder.folderName !== "main" && (
                    <button
                      type="button"
                      className={style.deleteButton}
                      aria-label={`Delete folder ${folder.folderName}`}
                      title="Delete folder"
                      disabled={pending}
                      onClick={() => openDialog({kind: "delete", folder})}
                    >
                      <FiTrash2 aria-hidden="true" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <main className={style.library} aria-labelledby="folder-title">
          <div className={style.libraryHeading}>
            <div>
              <h1 id="folder-title">{folderLabel(activeName)}</h1>
              {activeFolder && <p className={style.formCount}>{forms.length} {forms.length === 1 ? "form" : "forms"}</p>}
            </div>
            {activeFolder && (
              <div className={style.actions}>
                <Link to={`${newFormPath}?assistant=1`} onClick={startNewForm} className={style.secondaryButton}>Draft with AI</Link>
                <Link to={newFormPath} onClick={startNewForm} className={style.primaryButton}>
                  <FiPlus aria-hidden="true" /> New form
                </Link>
              </div>
            )}
          </div>

          {loadError && (
            <div className={style.notice}>
              <p role="alert">{loadError}</p>
              <button type="button" className={style.secondaryButton} onClick={() => loadFolders()}>Retry</button>
            </div>
          )}
          {!loadError && !activeFolder && (
            <div className={style.notice}>
              <p>This folder could not be found.</p>
              {activeName !== "main" && <Link to={folderPath("main")} className={style.secondaryButton}>Go to Main</Link>}
            </div>
          )}
          {activeFolder && forms.length === 0 && <p className={style.empty}>No forms in this folder yet.</p>}
          {forms.length > 0 && (
            <ul className={style.formList} aria-label="Forms">
              {forms.map((form) => {
                const blockCount = form.botArr?.length ?? 0;
                return (
                  <li key={form._id}>
                    <Link to={`${newFormPath}/${encodeURIComponent(form.botName)}/${form._id}`} className={style.formRow}>
                      <span className={style.formIcon}><FiFileText aria-hidden="true" /></span>
                      <span className={style.formName}>{form.botName}</span>
                      <span className={style.blockCount}>{blockCount} {blockCount === 1 ? "block" : "blocks"}</span>
                      <FiArrowRight className={style.formArrow} aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </main>
      </div>

      <dialog
        ref={dialogRef}
        className={style.dialog}
        aria-labelledby="folder-dialog-title"
        onCancel={(event) => {
          event.preventDefault();
          closeDialog();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDialog();
        }}
      >
        {dialog && (
          <form onSubmit={submitFolderAction} className={style.dialogContent}>
            <h2 id="folder-dialog-title">{dialog.kind === "create" ? "New folder" : `Delete “${dialog.folder.folderName}”?`}</h2>
            {dialog.kind === "create" ? (
              <label className={style.folderNameField}>
                Folder name
                <input
                  value={folderName}
                  onChange={(event) => {
                    setFolderName(event.target.value);
                    setDialogError("");
                  }}
                  disabled={pending}
                  required
                />
              </label>
            ) : <p>Deleting this folder also deletes the forms inside it.</p>}
            {dialogError && <p role="alert" className={style.dialogError}>{dialogError}</p>}
            <div className={style.dialogActions}>
              <button type="button" className={style.secondaryButton} disabled={pending} onClick={closeDialog}>Cancel</button>
              {dialog.kind === "create" ? (
                <button type="submit" className={style.primaryButton} disabled={pending || !folderName.trim()}>
                  {pending ? "Creating…" : "Create folder"}
                </button>
              ) : (
                <button type="submit" className={style.dangerButton} disabled={pending}>
                  {pending ? "Deleting…" : "Delete folder"}
                </button>
              )}
            </div>
          </form>
        )}
      </dialog>
    </div>
  );
}
