import React from "react";
import ListItem from "./ListItem";
import { fontSizes } from "@src/Shared/fontSizes";

interface FeatureComponentProps {
  src: string;
  h1: string;
  p: string;
  l1: string;
  l2: string;
  l3: string;
  biggerParagraph?: boolean;
}

const FeatureComponent: React.FC<FeatureComponentProps> = ({
  src,
  h1,
  p,
  l1,
  l2,
  l3,
  biggerParagraph,
}) => {
  return (
    <div className="flex flex-col gap-4 lg:text-left max-w-2xl items-start relative">
      <div className="absolute top-0 sm:left-0 left-10">
        <img
          src={src}
          alt="Feature content logo"
          className={`${biggerParagraph ? "sm:ml-28 lg:-ml-1" : "lg:-ml-1"}`}
        />
      </div>

      <div className="mt-16 w-full">
        <h1
          className={`whitespace-nowrap font-semibold lg:text-left ${
            fontSizes["heading-2"]
          } ${biggerParagraph ? "text-center sm:text-left" : ""}`}
        >
          {h1}
        </h1>
      </div>

      <div
        className={`w-full ${fontSizes["heading-5"]} ${
          biggerParagraph ? "text-center sm:text-left" : ""
        }`}
      >
        <p className="font-poppins">{p}</p>
      </div>

      <div className={`w-full ml-8 ${fontSizes["heading-5"]}`}>
        <ul>
          <ListItem text={l1} />
          <ListItem text={l2} />
          <ListItem text={l3} />
        </ul>
      </div>
    </div>
  );
};

export default FeatureComponent;
