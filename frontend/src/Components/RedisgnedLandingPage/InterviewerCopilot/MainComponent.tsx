import React from 'react'
import FeatureComponent from './FeatureComponent';

interface MainComponentProps {
    featureImage: string,
    mainImage: string,
    h1: string,
    p: string,
    l1: string,
    l2: string,
    l3: string,
    reverse?: boolean,
    biggerParagraph?: boolean,
}

const MainComponent: React.FC<MainComponentProps> = ({featureImage, mainImage, h1, p, l1, l2, l3, reverse, biggerParagraph}) => {
  return (
    <div className="flex justify-center items-center">
        <div className={`flex flex-col md:w-[85%] lg:flex-row gap-10 my-16 max-2xl:ml-5 max-2xl:mr-5 items-center ${reverse ? "lg:flex-row-reverse" : ''}`}>
          <div className="lg:w-1/2 flex justify-center ">
            <FeatureComponent
              h1={h1}
              p={p}
              src={featureImage}
              l1={l1}
              l2={l2}
              l3={l3}
              biggerParagraph={biggerParagraph}
            />
          </div>

          <div className="flex justify-center w-full">
            <img
              src={mainImage}
              className="w-full"
              loading="lazy"
            />
          </div>
        </div>
      </div>
  )
}

export default MainComponent;
