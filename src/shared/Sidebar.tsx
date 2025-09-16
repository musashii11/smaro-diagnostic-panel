import React, {MouseEvent, useState} from "react";
import {useLocation, useNavigate} from "react-router-dom";
import useDispatchAction from "@/hooks/useDispatchAction";
import Logo from "../assets/images/logo-preview.png";
import LogoSmall from "../assets/images/logo-small.png";
import leftArrow from "../assets/svg/leftArrow.svg";
import classNames from "classnames";
import {isArray, strcmp} from "@/utils/utils";
import {setCollapse} from "@/store/reducers/settings.slice";
import useSettings from "@/hooks/useSettings";
import {FaCodeBranch, FaUsers, FaUsersGear} from "react-icons/fa6";
import {
  RiArrowDropDownLine,
  RiMoneyRupeeCircleFill,
  RiMoneyRupeeCircleLine,
  RiOrganizationChart,
  RiUploadCloudLine,
} from "react-icons/ri";
import {GiWallet} from "react-icons/gi";
import {IoGridOutline, IoReload} from "react-icons/io5";
import {FaUsersCog} from "react-icons/fa";
import {CgInsights} from "react-icons/cg";
import {LuClipboardList} from "react-icons/lu";
import {BiFilterAlt} from "react-icons/bi";
import {logOut} from "@/store/reducers/auth.slice";
import useAuth from "@/hooks/useAuth";

interface MenuItem {
  icon: React.ReactNode;
  label: string;
  route: string;
  visible: boolean;
  subMenus: MenuItem[];
}

interface SidebarItemProps {
  item: MenuItem;
  collapse: boolean;
}

const SidebarItem: React.FC<SidebarItemProps> = ({item, collapse}) => {
  
  const dispatch = useDispatchAction();
  const {icon, route, label, subMenus = []} = item;
  const {pathname} = useLocation();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(
    pathname === "/credit-history" ||
      pathname === "/debit-history" ||
      pathname === "/wallet" ||
      pathname === "/pricing-list",
  );

  const goToMenu = (e: MouseEvent<HTMLDivElement>, item: MenuItem) => {
    e.preventDefault();
    if (isArray(item.subMenus)) {
      return handleDropdownToggle();
    }
    if (item.route === "Logout") {
      return dispatch(logOut());
    }
    const nav_route =
      item.route === "Dashboard" || item.route === "Logout"
        ? "/"
        : `/${strcmp(item.route)}`;
    navigate(nav_route);
  };

  const handleDropdownToggle = () => {
    setDropdownOpen(!dropdownOpen);
  };
  return (
    <div>
      <div
        onClick={e => goToMenu(e, item)}
        className={classNames(
          "flex items-center gap-x-[10px] my-2 cursor-pointer text-[#DEE2E6] hover:text-white hover:shadow-[0px 4px 10px 0px rgba(0, 0, 0, 0.12)] py-2 rounded-[4px] hover:bg-radon-selection-color w-[14.563rem] pl-[1.5rem]",
          pathname === "/" &&
            route.toLowerCase().includes("dashboard") &&
            "bg-radon-selection-color",
          route !== "" &&
            pathname
              .toLowerCase()
              .replace("-", " ")
              .includes(route.toLowerCase()) &&
            "bg-radon-selection-color",
          route !== "" &&
            pathname === "/" + route &&
            "bg-radon-selection-color",
          collapse &&
            "rounded-full py-0 pr-0 flex !justify-center !items-center ml-2 pl-1 !p-4 !w-12 !h-12",
        )}>
        {icon}
        {!collapse && (
          <h1 className="text-[13px] font-bold uppercase leading-[20px]">
            {label}
          </h1>
        )}
        {subMenus.length > 0 && (
          <div
            onClick={handleDropdownToggle}
            className="ml-auto cursor-pointer w-20 flex justify-end h-full">
            <RiArrowDropDownLine size={20} />
          </div>
        )}
      </div>
      {dropdownOpen && !collapse && (
        <div className="pl-[1.5rem]">
          {subMenus
            .filter(item => item.visible)
            .map((subItem: MenuItem, index: number) => (
              <div
                key={index}
                onClick={e => goToMenu(e, subItem)}
                className={classNames(
                  "flex items-center gap-x-[10px] my-2 cursor-pointer text-[#DEE2E6] hover:text-white hover:shadow-[0px 4px 10px 0px rgba(0, 0, 0, 0.12)] py-2 rounded-[4px] hover:bg-radon-selection-color w-[14.563rem] pl-[1.5rem]",
                  pathname === "/" + subItem.route &&
                    "bg-radon-selection-color",
                  collapse &&
                    "rounded-full py-0 pr-0 flex !justify-center !items-center ml-2 pl-1 !p-4 !w-12 !h-12",
                )}>
                {subItem.icon}
                <h1 className="text-[13px] font-bold uppercase leading-[20px]">
                  {subItem.label}
                </h1>
              </div>
            ))}
        </div>
      )}
    </div>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const menus: MenuItem[] = [
  {
    icon: <IoGridOutline className="fill-white stroke-white" size={15} />,
    route: "",
    label: "Reports",
    visible: true,
    subMenus: [],
  },
  {
    icon: <IoGridOutline className="fill-white stroke-white" size={15} />,
    route: "Radiologist",
    label: "Radiologist",
    visible: true,
    subMenus: [],
  },
  {
    icon: <FaUsers className="fill-white" size={15} />,
    route: "Patients",
    label: "Patients",
    visible: true,
    subMenus: [],
  },
  {
    icon: <FaCodeBranch className="fill-white" size={15} />,
    route: "Branches",
    label: "Branches",
    visible: true,
    subMenus: [],
  },
  {
    icon: <FaCodeBranch className="fill-white" size={15} />,
    route: "doctors",
    label: "Doctors",
    visible: true,
    subMenus: [],
  },
  {
    icon: <FaUsersCog className="fill-white" size={15} />,
    route: "Users",
    label: "Users",
    visible: true,
    subMenus: [],
  },
  {
    icon: <GiWallet className="fill-white" size={15} />,
    route: "",
    label: "Billing",
    visible: true,
    subMenus: [
      {
        icon: <GiWallet className="fill-white" size={15} />,
        route: "invoices",
        label: "Invoices",
        visible: true,
        subMenus: [],
      },
      {
        icon: <RiMoneyRupeeCircleFill className="fill-white" size={15} />,
        route: "credit-history",
        label: "Credit History",
        visible: false,
        subMenus: [],
      },
      {
        icon: <RiMoneyRupeeCircleLine className="fill-white" size={15} />,
        route: "debit-history",
        label: "Debit History",
        visible: false,
        subMenus: [],
      },
      {
        icon: <RiMoneyRupeeCircleFill className="fill-white" size={15} />,
        route: "pricing-list",
        label: "Pricing List",
        visible: true,
        subMenus: [],
      },
    ],
  },

  {
    icon: <RiOrganizationChart className="fill-white" size={15} />,

    route: "Organisation",
    label: "Upload DCM Files",
    visible: false,
    subMenus: [],
  },
  {
    icon: <FaUsersGear className="fill-white" size={15} />,
    route: "Smaro Integration",
    label: "Smaro Integration",
    visible: false,
    subMenus: [],
  },

  {
    icon: <IoGridOutline className="fill-white" size={15} />,
    route: "Scan type",
    label: "Reports",
    visible: false,
    subMenus: [],
  },
  {
    icon: <RiUploadCloudLine className="fill-white" size={15} />,
    route: "External Uploads",
    label: "Advance Search",
    visible: false,
    subMenus: [],
  },

  {
    icon: <CgInsights className="fill-white" size={20} />,
    route: "Insights",
    label: "Messaging",
    visible: false,
    subMenus: [],
  },
  {
    icon: <BiFilterAlt className="fill-white" size={15} />,

    route: "Advanced",
    label: "Tasks",
    visible: false,
    subMenus: [],
  },
  {
    icon: <LuClipboardList className="fill-white" size={15} />,

    route: "Reporting",
    label: "Template",
    visible: false,
    subMenus: [],
  },
  // Add other menu items here
];






const Sidebar: React.FC = () => {
  const {user} = useAuth()
  console.log(user)
  if(user.branch_type == "diagnostics"){
    menus[1].visible = false
  }
  const {sidebar} = useSettings();
  const dispatch = useDispatchAction();
  const smallLogoStyle = {
    width: "40px",
    height: "40px",
    backgroundColor: "white",
    borderRadius: "10px",
  };
  const logoStyle = {
    width: "90px",
    height: "45px",
    backgroundColor: "white",
    borderRadius: "10px",
  };

  return (
    <div
      className={classNames(
        "bg-[#45197F] w-64 h-screen flex flex-col fixed top-0 left-0 z-[2] justify-between pb-10",
        sidebar.collapse && "!w-24",
      )}>
      <div>
        <div className="h-[4.875rem] border-b border-radon-blue-800 flex items-center gap-x-2 relative pl-8">
          {sidebar.collapse ? (
            <img src={LogoSmall} style={smallLogoStyle} alt="My Radon Logo" />
          ) : (
            <img src={Logo} style={logoStyle} alt="My Radon Logo" />
          )}
          <div
            onClick={() => dispatch(setCollapse())}
            className="bg-radon-blue-500 flex cursor-pointer items-center justify-center p-[6px] rounded-full absolute -right-2">
            <img
              src={leftArrow}
              width={18}
              height={18}
              alt="MY Radon logo"
              className={classNames(sidebar.collapse && "rotate-180")}
            />
          </div>
        </div>
        <div className="mx-3 overflow-hidden  mt-2">
          {menus
            .filter(item => item.visible)
            .map((item, index) => (
              <SidebarItem
                collapse={sidebar.collapse}
                key={index}
                item={item}
              />
            ))}

          <HardReload collapse={sidebar.collapse} />
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

interface HardReloadProps {
  collapse: boolean;
}

const HardReload: React.FC<HardReloadProps> = ({collapse}) => {
  const reload = () => {
    // eslint-disable-next-line no-self-assign
    window.location.href = window.location.href;
  };
  return (
    <div
      onClick={reload}
      className={classNames(
        "flex items-center gap-x-[10px] my-2 cursor-pointer  text-[#DEE2E6] hover:text-white hover:shadow-[0px 4px 10px 0px rgba(0, 0, 0, 0.12)]  py-2 rounded-[4px] hover:bg-radon-selection-color w-[14.563rem] pl-[1.5rem]",
        collapse &&
          "rounded-full py-0  pr-0  flex !justify-center !items-center ml-2 pl-1 !p-4 !w-12 !h-12",
      )}>
      <IoReload className="fill-white" size={15} />
      {!collapse && (
        <h1 className="text-[13px] font-bold uppercase leading-[20px]">
          Hard Reload
        </h1>
      )}
    </div>
  );
};
