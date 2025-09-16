import React from "react";
import classNames from "classnames";
import useSettings from "@/hooks/useSettings";

import EditProfile from "./EditProfile";
import PasswordSecurity from "./PasswordSecurity";
import { setEditProfile } from "../../store/reducers/settings.slice";
import useDispatchAction from "@/hooks/useDispatchAction";

const ProfileInnerLayout: React.FC = () => {
    const dispatch = useDispatchAction();
    const { profile } = useSettings();
    const isEditProfile = profile?.navigation === "edit-profile";

    return (
        <div className="flex flex-col lg:flex-row w-full h-full">
            <div className="flex flex-row lg:flex-col gap-y-2 lg:gap-y-6 h-auto lg:h-[35rem] w-full lg:w-min p-4 lg:p-8 border-b-[1px] lg:border-b-0 lg:border-r-[2px] border-[#E8EAEE66]">
                <button
                    className={classNames(
                        "text-sm lg:text-base font-bold text-left p-2 lg:p-3 w-full lg:w-[185px] rounded-[8px]",
                        !isEditProfile ? "bg-none text-[#CACED8]" : "bg-[#CFE2FF] text-[#083A50]"
                    )}
                    onClick={() => dispatch(setEditProfile("edit-profile"))}
                >
                    Edit Profile
                </button>
                <button
                    className={classNames(
                        "text-sm lg:text-base font-bold text-left p-2 lg:p-3 w-full lg:w-[185px] rounded-[8px]",
                        isEditProfile ? "bg-none text-[#CACED8]" : "bg-[#CFE2FF] text-[#083A50]"
                    )}
                    onClick={() => {
                        dispatch(setEditProfile("password"));
                    }}
                >
                    Password & Security
                </button>
            </div>
            <div className="w-full p-4 lg:p-8">
                {isEditProfile ? <EditProfile /> : <PasswordSecurity />}
            </div>
        </div>
    );
};

export default ProfileInnerLayout;
