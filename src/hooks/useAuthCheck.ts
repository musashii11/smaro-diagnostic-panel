import useDispatchAction from "./useDispatchAction";
import {logOut} from "../store/reducers/auth.slice";

export default function useAuthCheck()
{
    const dispatch = useDispatchAction();
    const  check = (statusCode:number,error:{
        name: string;
    })=> {
        if(statusCode===404 && error?.name==="TokenExpiredError")
        {
            dispatch(logOut())
        }
    }
    return {check}
}
