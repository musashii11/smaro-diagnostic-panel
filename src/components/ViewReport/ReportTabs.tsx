import React, {Fragment, useEffect, useState} from "react";
import ViewReportTab from "./ViewReportTab";
import ViewAIReportTab from "./ViewAIReportTab";
import {OHIF_SERVER_URL} from "@/api/api";
import classNames from "classnames";
import {isArray, isStr} from "@/utils/utils";
import {ReportAnalysisTypes} from "@/types";

import {RiRobot2Line} from "react-icons/ri";
import {CgFileDocument} from "react-icons/cg";
import {MdViewSidebar} from "react-icons/md";
import {IoMdArrowRoundBack} from "react-icons/io";
import {useNavigate} from "react-router-dom";

interface MenuProps {
  title: string;
  icon: React.ReactNode;
  description: string;
  route: string;
  isEditable: boolean;
  isEditEnabled: boolean;
}

const menus: MenuProps[] = [
  {
    title: "Patient Report",
    icon: <CgFileDocument fontSize={20} className="mr-2" />,
    description: "Patient Report",
    route: "patient-report",
    isEditable: true,
    isEditEnabled: false,
  },
  {
    title: "AI Predictive Suggestions",
    icon: <RiRobot2Line fontSize={20} className="mr-2" />,
    description: "Ai Predictive Suggestions",
    route: "ai-predictive-suggestions",
    isEditable: false,
    isEditEnabled: false,
  },
  {
    title: "View Study Report",
    icon: <MdViewSidebar fontSize={20} className="mr-2" />,
    description: "Report Viewer",
    route: "smart-report-viewer",
    isEditable: false,
    isEditEnabled: false,
  },
];

interface ImageProps {
  output_image: string;
  fracture_flag: string;
}

interface Props {
  analysis: ReportAnalysisTypes;
  images: ImageProps[];
  isLoading: boolean;
}

const initMenuValue: MenuProps = {
  title: "",
  icon: <Fragment />,
  description: "",
  route: "",
  isEditable: false,
  isEditEnabled: false,
};

const ReportTabs: React.FC<Props> = ({analysis, images, isLoading}) => {
  const navigate = useNavigate();
  const [routes, setRoutes] = React.useState<MenuProps[]>([]);
  const [menu, setMenu] = useState<MenuProps>(initMenuValue);

  const goToMenu = (e: any, item: MenuProps) => {
    e.preventDefault();
    if (item.route === "back-button") {
      return navigate(-1);
    }
    if (item.route === "smart-report-viewer") {
      let VIEWER_URL = `${OHIF_SERVER_URL}/viewer?StudyInstanceUIDs=${analysis.patient_study_instance_id}`;
      if (analysis.modality === "PET-CT") {
        VIEWER_URL = `${OHIF_SERVER_URL}/tmtv?StudyInstanceUIDs=${analysis.patient_study_instance_id}`;
      }
      window.open(VIEWER_URL, "_blank");
      return;
    }
    setMenu(item);
  };

  useEffect(() => {
    const filtered_routes = [];
    for (const item of menus) {
      if (
        (item.route === "ai-predictive-suggestions" &&
          analysis.short_code !== "XR") ||
        (isStr(analysis?.study_deleted_at) &&
          item.route === "smart-report-viewer")
      ) {
        continue;
      }
      filtered_routes.push(item);
    }
    setRoutes(filtered_routes);
  }, [analysis]);

  useEffect(() => {
    if (isArray(routes)) {
      setMenu(routes[0]);
    }
  }, [routes]);

  return (
    <div className="w-full h-full bg-none wrapper rounded-xl relative">
      <div className="w-full h-full">
        <div className="w-full flex flex-wrap gap-2 lg:gap-4 px-1">
          <button
            className="flex flex-row justify-start text-xs gap-x-1 items-center content-center w-fit h-full p-2 rounded-lg active bg-red-400"
            onClick={e =>
              goToMenu(e, {
                ...initMenuValue,
                route: "back-button",
              })
            }>
            <span className="text-white">
              <IoMdArrowRoundBack fontSize={20} />
            </span>
            <span className="text-white">Back To Reports</span>
          </button>
          {routes.map((item, index) => {
            const _classes =
              item.route === menu.route
                ? "active bg-[#45197f]"
                : "active bg-blue-700";
            return (
              <button
                className={classNames(
                  "flex flex-row gap-x-1 items-center content-center text-xs lg:text-sm w-fit h-full p-2 rounded-lg",
                  _classes,
                )}
                onClick={e => goToMenu(e, item)}
                key={index}>
                <span className="text-white">{item.icon}</span>
                <span className="text-white">{item.title}</span>
              </button>
            );
          })}
        </div>
        <div className="w-full p-2 text-sm lg:text-medium text-gray-400 bg-white  rounded-lg mt-4">
          {menu.route === "ai-predictive-suggestions" && (
            <ViewAIReportTab
              title={menu.title}
              images={images}
              isLoading={isLoading}
            />
          )}
          {menu.route === "patient-report" && (
            <ViewReportTab title={menu.title} analysis={analysis} />
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportTabs;
