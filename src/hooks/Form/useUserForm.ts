import {useState} from "react";
import {UserTypes} from "@/types";

export default function useUserForm() {
    const [user, setUser] = useState<UserTypes>({
        id: 0,
        client_branch_id: 0,
        client_id: 0,
        email: "",
        estatus: 0,
        inserted_by: "",
        inserted_time: new Date(),
        mobile: "",
        module_access: "",
        name: "",
        password: "",
        profile_path: "",
        role_id: 0,
        updated_by: "",
        updated_time: new Date(),
        branch_type: ""
    });
    return {user, setUser}
}
