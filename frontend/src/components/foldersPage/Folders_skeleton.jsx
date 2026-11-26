import Skeleton, {SkeletonTheme} from "react-loading-skeleton";
import {Link} from "react-router-dom";
import icon from "../../assets/icon.png";
import style from "./folders.module.css";

export default function Folders_skeleton() {
  return (
    <div className={style.mainPage} aria-busy="true">
      <SkeletonTheme baseColor="#23272d" highlightColor="#30363e">
        <header className={style.header}>
          <div className={style.topBar}>
            <Link to="/" className={style.formBotHeader}>
              <img src={icon} alt="" />
              <span>FormBot</span>
            </Link>
            <Skeleton width={96} height={18} />
          </div>
        </header>
        <div className={style.workspace}>
          <aside className={style.sidebar} aria-hidden="true">
            <div className={style.sidebarHeading}>
              <Skeleton width={56} height={18} />
            </div>
            <div className={style.skeletonFolders}>
              {[72, 96, 80].map((width) => <Skeleton key={width} width={width} height={36} borderRadius={8} />)}
            </div>
          </aside>
          <main className={style.library} aria-label="Loading forms">
            <div className={style.libraryHeading}>
              <Skeleton width={100} height={40} borderRadius={8} />
            </div>
            <div className={style.formList} aria-hidden="true">
              {[48, 32, 40].map((width) => (
                <div className={style.skeletonRow} key={width}>
                  <Skeleton width={`${width}%`} height={44} borderRadius={8} />
                </div>
              ))}
            </div>
          </main>
        </div>
      </SkeletonTheme>
    </div>
  );
}
