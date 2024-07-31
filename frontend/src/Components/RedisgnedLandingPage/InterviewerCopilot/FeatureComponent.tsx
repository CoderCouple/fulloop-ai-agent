import React from "react";
import ListItem from "./ListItem";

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
    <div className="flex flex-col gap-4 lg:text-left max-w-md items-center">
      <div className="w-full">
        <img
          src={src}
          alt="Feature content logo"
          className={`${
            biggerParagraph ? "ml-2 sm:ml-5 lg:-ml-1" : "lg:-ml-1"
          }`}
        />
      </div>

      <div>
        <h1 className={`font-bold text-2xl lg:text-left xl:text-3xl ${biggerParagraph ? 'text-center' : ""}`}>{h1}</h1>
      </div>

      <div
        className={`text-lg md:text-xl xl:text-2xl ${
          biggerParagraph ? "text-center sm:ml-6 sm:text-left lg:ml-0" : ""
        }`}
      >
        <p>{p}</p>
      </div>

      <div className="text-lg lg:text-2xl ml-5 sm:ml-0">
        <ul className="">
          <ListItem text={l1} />
          <ListItem text={l2} />
          <ListItem text={l3} />
        </ul>
      </div>
    </div>
  );
};

export default FeatureComponent;
