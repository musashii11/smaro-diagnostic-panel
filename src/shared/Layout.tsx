import React from "react";
import useSettings from "@/hooks/useSettings";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import classNames from "classnames";
import PreLoader from "@/components/PreLoader";

interface OwnProps {
    children: React.ReactNode;
    modal?: React.ReactNode[];
    isLoading?: boolean;
}

type Props = OwnProps;


const Layout = ({children, isLoading}: Props) => {
    const {sidebar} = useSettings()
    return (
        <div className="text-black flex min-h-[100vh] w-[100vw]">
            {
                isLoading !== undefined && isLoading && <PreLoader visible={isLoading}/>
            }
            <div className="hidden lg:block">
             <Sidebar/>
            </div>
            <div
                className={classNames("w-full  overflow-auto overscroll-none bg-[#F8F9FA]", sidebar.collapse ? "ml-0 lg:ml-[6rem]" : " ml-0 lg:ml-[16rem] ")}>
                <Navbar/>
                {children}
            </div>
        </div>
    );
}

export default Layout;
