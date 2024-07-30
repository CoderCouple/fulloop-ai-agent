import React from "react";
import ListItem from "./ListItem";

interface FeatureComponentProps {
  src: string;
  h1: string;
  p: string;
  l1: string;
  l2: string;
  l3: string;
}

const FeatureComponent: React.FC<FeatureComponentProps> = ({
  src,
  h1,
  p,
  l1,
  l2,
  l3,
}) => {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <img src={src} alt="Feature content logo" />
      </div>

      <div>
        <h1 className="font-bold text-lg">{h1}</h1>
      </div>

      <div className="lg:max-w-md">
        <p >{p}</p>
      </div>

      <div className="ml-4">
        <ul>
          <ListItem text={l1}/>
          <ListItem text={l2}/>
          <ListItem text={l3}/>
        </ul>
      </div>
    </div>
  );
};

export default FeatureComponent;
