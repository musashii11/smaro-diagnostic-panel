import React, {useEffect, useState} from "react";

import Layout from "@/shared/Layout";
import TableView from "@/components/Users/TableView";
import CreateModal from "@/components/Users/CreateModal";

import {UserTypes} from "@/types";
import {api} from "@/api/api";
import {showErrorToast, showSuccessToast} from "@/utils/notify";
import useUserForm from "@/hooks/Form/useUserForm";
import EditModal from "@/components/Users/EditModal";
import DeleteModal from "@/components/Users/DeleteModal";
import useAuth from "@/hooks/useAuth";
import AvailabilityModal from "@/components/Users/AvailabilityModal";
import MessageModal from "@/components/Users/MessageModal";

const Users: React.FC = () => {
    const {user: authUser} = useAuth();
    const {user, setUser} = useUserForm();
    const [isLoading, setIsLoading] = useState(false);
    const [list, setList] = useState<UserTypes[]>([]);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showMessageModal, setShowMessageModal] = useState(false);
    const [showAvailabilityModal, setShowAvailabilityModal] = useState(false);


    const onSubmitForm = async (params: UserTypes) => {
        try {
            setIsLoading(true);
            const headers = {
                "Content-Type": "application/json",
            }
            params = {
                ...params,
                client_branch_id: authUser.client_branch_id,
                client_id: authUser.client_id,
                profile_path: "",
                module_access: ""
            }
            const {
                status: apiStatus,
                data: apiData
            } = await api.post(api.endpoints.user.create, JSON.stringify(params), headers);
            if (apiStatus === 200) {
                setIsLoading(false);
                const {message, statusCode, data, error} = apiData;
                if (statusCode === 200) {
                    setUser(data);
                    showSuccessToast(message);
                    setShowCreateModal(false);
                    setShowMessageModal(true);
                    await fetchAll(authUser?.client_branch_id);
                } else {
                    showErrorToast(error);
                }
            }
        } catch (e) {
            setIsLoading(false);
            showErrorToast("Something went wrong,please try again later");
        }

    }

    const onEditFormSubmit = async (id: number, params: UserTypes) => {
        try {

            if (!id) {
                showErrorToast("Invalid User");
                return;
            }
            setIsLoading(true);
            const headers = {
                "Content-Type": "application/json",
            }
            const URL = `${api.endpoints.user.update}/${id}`;
            params = {
                ...params,
                client_branch_id: authUser.client_branch_id,
                client_id: authUser.client_id,
                profile_path: "",
                module_access: ""
            }
            const {status: apiStatus, data: apiData} = await api.put(URL, JSON.stringify(params), headers);
            if (apiStatus === 200) {
                setIsLoading(false);
                const {message, statusCode, error}: { message: string, statusCode: number; error: string } = apiData;
                if (statusCode === 200) {
                    showSuccessToast(message);
                    setShowEditModal(false);
                    await fetchAll(authUser?.client_branch_id);
                } else {
                    showErrorToast(error);
                }
            }
        } catch (e) {
            setIsLoading(false);
            showErrorToast("Something went wrong,please try again later");
        }

    }

    const onDeleteFormSubmit = async (params: UserTypes) => {
        if (!params.id) {
            showErrorToast("Invalid Id");
        }
        try {
            setIsLoading(true);
            const headers = {
                "Content-Type": "application/json",
            }
            const API_URL = `${api.endpoints.user.delete}/${params.id}`
            const {status: apiStatus, data: apiData} = await api.put(API_URL, {}, headers);
            if (apiStatus === 200) {
                setIsLoading(false);
                const {message, statusCode, error}: { message: string, statusCode: number; error: string } = apiData;
                if (statusCode === 200) {
                    showSuccessToast("Inactivated " + message + "fully !");
                    setShowDeleteModal(false);
                    await fetchAll(authUser?.client_branch_id);
                } else {
                    showErrorToast(error);
                }
            }
        } catch (e) {
            setIsLoading(false);
            showErrorToast("Something went wrong,please try again later");
        }

    }

    const fetchAll = async (branchId: number) => {
        try {
            setIsLoading(true);
            const {status: apiStatus, data: apiData} = await api.get(api.endpoints.user.get + "/" + branchId, {});
            if (apiStatus === 200) {
                setIsLoading(false);
                const {statusCode, data} = apiData;
                if (statusCode === 200) {
                    setList(data);
                }
            }
        } catch (e) {
            setIsLoading(false);
        }
    }


    useEffect(() => {
        if (authUser?.client_branch_id) {
            void (async () => {
                await fetchAll(authUser?.client_branch_id);
            })();
        }

    }, [authUser?.client_branch_id]);


    const onActionBtnPress = (type: "create" | "edit" | "delete" | "change-status", item: UserTypes | undefined) => {
        if (item !== undefined && item !== null) {
            setUser(item);
        }
        if (type === "create") {
            setShowCreateModal(true);
        }
        if (type === "edit") {
            setShowEditModal(true);
        }
        if (type === "delete") {
            setShowDeleteModal(true);
        }
        if (type === "change-status") {
            setShowAvailabilityModal(true)
        }
    }


    const changeStatus = async (params: UserTypes) => {
        if (!params.id) {
            showErrorToast("Invalid Id");
        }
        try {
            setIsLoading(true);
            const headers = {
                "Content-Type": "application/json",
            }
            const formData = JSON.stringify({
                ...params,
                estatus: params.estatus === 1 ? 0 : 1,
            })
            const {
                status: apiStatus,
                data: apiData
            } = await api.post(api.endpoints.user.changeStatus, formData, headers);
            if (apiStatus === 200) {
                setIsLoading(false);
                const {message, statusCode, error}: { message: string, statusCode: number; error: string } = apiData;
                if (statusCode === 200) {
                    showSuccessToast(message);
                    setShowAvailabilityModal(false);
                    await fetchAll(authUser?.client_branch_id);
                } else {
                    showErrorToast(error);
                }
            }
        } catch (e) {
            setIsLoading(false);
            showErrorToast("Something went wrong,please try again later");
        }

    }

    return (
        <Layout isLoading={isLoading}>
            <div className="flex flex-col items-center pt-[10px]">
                <TableView
                    list={list}
                    user={user}
                    setUser={setUser}
                    onActionBtnPress={onActionBtnPress}
                />
            </div>
            {
                showCreateModal && <CreateModal
                    user={user}
                    setUser={setUser}
                    show={showCreateModal}
                    setShow={setShowCreateModal}
                    onSubmit={onSubmitForm}
                />
            }

            {
                showEditModal && <EditModal
                    show={showEditModal}
                    setShow={setShowEditModal}
                    user={user}
                    setUser={setUser}
                    onSubmit={onEditFormSubmit}
                />
            }
            {
                showDeleteModal && <DeleteModal
                    user={user}
                    show={showDeleteModal}
                    setShow={setShowDeleteModal}
                    onSubmit={onDeleteFormSubmit}
                />
            }
            {
                showMessageModal && <MessageModal
                    user={user}
                    show={showMessageModal}
                    setShow={setShowMessageModal}
                />
            }
            {
                showAvailabilityModal && <AvailabilityModal
                    item={user}
                    onSubmit={changeStatus}
                    show={showAvailabilityModal}
                    setShow={setShowAvailabilityModal}
                />
            }

        </Layout>)
}

export default Users;


