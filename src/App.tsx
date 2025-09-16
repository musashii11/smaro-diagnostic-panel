import React, {Fragment, useEffect, useState} from "react";
import {RouterProvider} from "react-router-dom";
import authRoutes from "@/routes/auth-routes";
import useAuth from "@/hooks/useAuth";
import {isNum} from "@/utils/utils";
import appRoutes from "@/routes/app-routes";
import {Toaster} from "react-hot-toast";
import useSocket from "@/hooks/useSocket";
import {IoIosNotifications} from "react-icons/io";
import {requestNotificationPermission} from "../notification/firebase";
import { showSuccessToast } from "./utils/notify";

const App: React.FC = () => {
  const {user, token} = useAuth();
  const socket = useSocket();
  const [notificationPermissionGranted, setNotificationPermissionGranted] =
    useState<boolean>();

  const requestNotificationPermissions = async () => {
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      setNotificationPermissionGranted(true);
      console.log("Notification permission granted.");
    } else {
      console.log("Notification permission denied.");
    }
  };

  useEffect(() => {
    
    if (isNum(user?.client_branch_id) && socket) {
      socket.emit("diagnostics-room",`branch-${user.client_branch_id}`)
    }

    if (user?.client_branch_id) {
      void requestNotificationPermission(user.client_branch_id);
    }
  }, [user?.client_branch_id, socket]);

  useEffect(() => {
    setNotificationPermissionGranted(Notification.permission === "granted");
  }, []);

  useEffect(()=>{
    socket?.connect()
    
    socket?.on("hard-reload-diagnostics",()=>{
    // eslint-disable-next-line no-self-assign
    window.location.href = window.location.href;
    showSuccessToast("Hard Refreshed Panel")
    })

    return () => {
      socket?.off()
      socket?.disconnect()
    }
  },[socket])

  return (
    <Fragment>
      <Toaster />
      {!notificationPermissionGranted && (
        <div className="bg-[#421679] lg:hidden flex justify-center items-center py-1">
          <IoIosNotifications
            className="w-full ml-2"
            onClick={() => requestNotificationPermissions()}
          />
        </div>
      )}
      <RouterProvider router={token ? appRoutes : authRoutes} />
    </Fragment>
  );
};

export default App;
