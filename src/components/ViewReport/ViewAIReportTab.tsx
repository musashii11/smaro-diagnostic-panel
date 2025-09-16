import React, { Fragment } from "react";
import ImageSlider from "./ImageSlider";

interface ImageProps {
  output_image: string;
  fracture_flag: string;
}

interface DiagnosisViewInputProps {
  title: string;
  images: ImageProps[];
  isLoading: boolean;
}

const ViewAIReportTab: React.FC<DiagnosisViewInputProps> = ({
  title,
  images,
  isLoading,
}) => {
  return (
    <Fragment>
      <div className="flex flex-col lg:flex-row justify-between">
        <h3 className="text-base lg:text-lg font-bold text-black mb-2">
          {title}
        </h3>
      </div>

      <div className="w-full h-full p-2">
        <div className="p-2 my-2 w-fit bg-gray-100 shadow rounded-md">
          <h4 className="text-sm lg:text-medium text-black font-bold">
            Disclaimer:
          </h4>
          <p className="text-xs lg:text-sm text-red-800 text-justify font-bold">
            The information and recommendations provided are based on the
            patient&apos;s history and imaging data.
          </p>
          <p className="text-xs lg:text-sm text-red-800 text-justify font-bold">
            This consultation is intended for professional advice only and
            should not replace clinical judgment.
          </p>
        </div>
        {isLoading && (
          <div className="w-full h-full bg-[#00000080] flex justify-center items-center text-center">
            <span className="text-white font-bold text-sm">
              ...loading, please wait
            </span>
          </div>
        )}
        <ImageSlider images={images} />
      </div>
    </Fragment>
  );
};

export default ViewAIReportTab;
