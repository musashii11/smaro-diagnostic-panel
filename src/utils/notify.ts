import toast, { ToastPosition } from "react-hot-toast";

function notify(message: string) {
    toast(message, {
        position: "top-right",
    });
}
function showSuccessToast(message: string, delay : number = 1000,position: ToastPosition = "top-right" ) {
    toast.success(message, {
        position: position,
        duration: delay,
    });
}

function showErrorToast(message: string) {
    toast.error(message, {
        position: "top-right",
    });
}

export {notify,showSuccessToast,showErrorToast}
