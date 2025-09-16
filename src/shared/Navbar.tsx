import React, {useEffect, useState} from "react";
import NavMenus from "@/components/Common/NavMenus";
import {RxHamburgerMenu} from "react-icons/rx";
import MobileSidebar from "@/components/Common/MobileSidebar";
import useAuth from "@/hooks/useAuth";
import {standardDateTime} from "@/utils/date-time";

const Navbar: React.FC = () => {
  const {user} = useAuth();
  const [open, setOpen] = React.useState(false);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="h-[76px] sticky top-0 w-full flex items-center px-4 justify-between lg:px-8 bg-white">
      <div className="lg:hidden">
        <RxHamburgerMenu
          className="cursor-pointer"
          onClick={() => setOpen(true)}
          size={20}
        />
        <MobileSidebar open={open} setOpen={setOpen} />
      </div>
      <div className="scale-75 lg:scale-100 text-black">
        {user?.branch_name}{" "}
        <span className="text-violet-600 text-xs font-bold">
          {standardDateTime(time)}
        </span>
      </div>
      <div className="scale-75 lg:scale-100">
        <NavMenus />
      </div>
    </div>
  );
};

export default Navbar;
