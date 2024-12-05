import clsx from "clsx";
import { fontSizes } from "@src/Shared/fontSizes";

const HomePageInfo = () => {
  return (
    <div>
      <p className={clsx(fontSizes["heading-2"], "font-bold")}>
        We need some of your Information
      </p>
    </div>
  );
};

export default HomePageInfo;
