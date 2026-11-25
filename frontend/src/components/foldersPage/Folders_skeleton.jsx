import Skeleton, {SkeletonTheme} from "react-loading-skeleton";
import {Link} from "react-router-dom";
import icon from "./../../assets/icon.png";
import style from "./folders.module.css";

const Folders_skeleton = () => {
  return (
    <div className={style.mainPage}>
      <SkeletonTheme baseColor="#202020" highlightColor="#444">
        <header>
          <Link to="/" className={style.formBotHeader}>
            <img src={icon} alt="" />
            <div>FormBot</div>
          </Link>
          <div className={style.nameSkeleton}>
            <Skeleton height={40} borderRadius={5} />
          </div>
        </header>
        <div className={style.folderBoxContainer}>
          {[160, 80, 80, 80].map((width, index) => (
            <Skeleton key={index} width={width} height={44} borderRadius={7} />
          ))}
        </div>
        <div className={style.boxContainer}>
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className={style.cardSkeleton} borderRadius={7} />
          ))}
        </div>
      </SkeletonTheme>
    </div>
  );
};

export default Folders_skeleton;
