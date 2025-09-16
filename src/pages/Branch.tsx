import React, {useEffect, useState} from "react";
import {FormikValues} from "formik";

import Layout from "@/shared/Layout";
import TableView from "@/components/Branch/TableView";
import CreateModal from "@/components/Branch/Create/CreateModal";
import StepTwoModal from "@/components/Branch/Create/StepTwoModal";
import StepThreeModal from "@/components/Branch/Create/StepThreeModal";
import MessageModal from "@/components/Branch/Create/MessageModal";
import {BranchTypes} from "@/types";
import {api} from "@/api/api";
import {showErrorToast, showSuccessToast} from "@/utils/notify";
import useAuth from "@/hooks/useAuth";
import useBranchForm from "@/hooks/Form/useBranchForm";
import EditModal from "@/components/Branch/Edit/EditModal";
import StepTwoEditModal from "@/components/Branch/Edit/StepTwoEditModal";
import StepThreeEditModal from "@/components/Branch/Edit/StepThreeEditModal";
import AvailabilityModal from "@/components/Branch/AvailabilityModal";
import {isNum} from "@/utils/utils";

const Branch: React.FC = () => {
    const {user} = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [dataList, setDataList] = useState<BranchTypes[]>([]);

    const {
        branch,
        setBranch,
        initialValues,
        showCreateModal,
        setShowCreateModal,
        showStepTwoModal,
        goBackToStepOne,
        setShowStepTwoModal,
        showStepThreeModal,
        setShowStepThreeModal,
        goBackToStepTwo,
        goToStepTwo,
        goToStepThree,
        showEditModal,
        setShowEditModal,
        showStepTwoEditModal,
        setShowStepTwoEditModal,
        showStepThreeEditModal,
        setShowStepThreeEditModal,
        showMessageModal,
        setShowMessageModal,
        goToEditStepOne,
        goToEditStepTwo,
        goToEditStepThree,
        setCredentials,
        credentials,
        showAvailabilityModal,
        setShowAvailabilityModal,
        onPressActionBtn,
    } = useBranchForm();


    const closeModal = (type: "create" | "edit" | "change-status") => {
        if (type === "create") {
            setShowStepThreeModal(false);
            setShowStepTwoModal(false);
            setShowCreateModal(false);
            setBranch(initialValues);
        }
        if (type === "edit") {
            setShowStepThreeEditModal(false);
            setShowStepTwoEditModal(false);
            setShowEditModal(false);
        }

        if (type === "change-status") {
            setShowAvailabilityModal(false);
        }
    }

    const onCreateNewBranch = (_creds: { username: string; password: string }) => {
        setCredentials(_creds);
        setShowMessageModal(true);
    }

    const onSubmitForm = async (params: BranchTypes | FormikValues) => {
        try {
            if (!user.id) {
                showErrorToast("Invalid User")
                return;
            }
            setIsLoading(true);
            const headers = {
                "Content-Type": "application/json",
            }
            const {status: apiStatus, data: apiData} = await api.post(api.endpoints.branch.create, JSON.stringify({
                ...branch,
                ...params,
                inserted_by: user.id,
            }), headers);
            if (apiStatus === 200) {
                setIsLoading(false);
                const {statusCode, error, data} = apiData;
                if (statusCode === 200) {
                    closeModal("create");
                    await fetchAll(user?.client_id);
                    showSuccessToast("Branch successfully created");
                    onCreateNewBranch(data);
                } else {
                    showErrorToast(error);
                }
            }
        } catch (e) {
            setIsLoading(false);
            showErrorToast("Something went wrong,please try in sometime");
        }
    }


    const onSubmitEditForm = async (params: BranchTypes | FormikValues) => {
        try {
            if (!user.id) {
                showErrorToast("Invalid User")
                return;
            }
            if (!branch.id) {
                showErrorToast("Invalid Data")
                return;
            }
            setIsLoading(true);
            const headers = {
                "Content-Type": "application/json",
            }

            params = {
                ...branch,
                ...params,
                inserted_by: user.id,
                id: branch.id,
            }
            if (!isNum(params.id)) {
                showErrorToast("Invalid Branch Id");
                return;
            }
            const UPDATE_URL = `${api.endpoints.branch.update}/${params.id}`;
            const {status: apiStatus, data: apiData} = await api.put(UPDATE_URL, JSON.stringify(params), headers);
            if (apiStatus === 200) {
                setIsLoading(false);
                const {statusCode, message, error} = apiData;
                if (statusCode === 200) {
                    closeModal("edit");
                    await fetchAll(user?.client_id);
                    showSuccessToast(message);
                } else {
                    showErrorToast(error);
                }
            }
        } catch (e) {
            setIsLoading(false);
            showErrorToast("Something went wrong,please try in sometime");
        }
    }

    const fetchAll = async (id: number) => {
        try {
            if (!id) {
                return;
            }
            setIsLoading(true);
            const {status: apiStatus, data: apiData} = await api.get(api.endpoints.branch.by_client_id + "/" + id, {});
            if (apiStatus === 200) {
                setIsLoading(false);
                const {statusCode, data} = apiData;
                if (statusCode === 200) {
                    setDataList(data);
                }
            }
        } catch (e) {
            setIsLoading(false);
        }
    }


    const handleStatusChange = async (item: BranchTypes | FormikValues) => {
        const formData = JSON.stringify({
            branch_id: item.id,
            client_id: item.client_id,
            estatus: item.estatus === 1 ? 0 : 1,
        });

        try {
            const {status: apiStatus, data: apiData} = await api.post(api.endpoints.branch.changeStatus, formData, {
                "Content-Type": "application/json",
            });
            if (apiStatus === 200) {
                const {statusCode, message, error} = apiData;
                if (statusCode === 200) {
                    showSuccessToast(message);
                    setShowAvailabilityModal(false);
                    await fetchAll(user?.client_id);
                } else {
                    showErrorToast(error);
                }
            } else {
                showErrorToast("Something went wrong,please try in sometime")
            }
        } catch (error) {
            showErrorToast("Something went wrong,please try in sometime");
        }
    };


    useEffect(() => {
        if (isNum(user?.client_id)) {
            void (async () => {
                await fetchAll(user?.client_id);
            })();
        }

    }, [user?.client_id]);

    return (
        <Layout isLoading={isLoading}>
            <div className="flex flex-col items-center pt-[10px]">
                <TableView
                    list={dataList}
                    branch={branch}
                    setBranch={setBranch}
                    onPressActionBtn={onPressActionBtn}
                />
            </div>

            {
                showCreateModal && <CreateModal
                    branch={branch}
                    show={showCreateModal}
                    setShow={setShowCreateModal}
                    onSubmit={goToStepTwo}
                    onClose={closeModal}
                />
            }
            {
                showStepTwoModal && <StepTwoModal
                    show={showStepTwoModal}
                    branch={branch}
                    goToNext={goToStepThree}
                    goBack={goBackToStepOne}
                    onClose={closeModal}
                />
            }
            {
                showStepThreeModal && <StepThreeModal
                    show={showStepThreeModal}
                    setShow={setShowStepThreeModal}
                    setShowStepTwo={setShowStepThreeModal}
                    branch={branch}
                    goToNext={onSubmitForm}
                    goBack={goBackToStepTwo}
                    onClose={closeModal}
                />
            }


            {
                showEditModal && <EditModal
                    branch={branch}
                    show={showEditModal}
                    onSubmit={goToEditStepTwo}
                    onClose={closeModal}
                />
            }
            {
                showStepTwoEditModal && <StepTwoEditModal
                    show={showStepTwoEditModal}
                    setShow={setShowStepTwoEditModal}
                    branch={branch}
                    setShowStepOne={setShowEditModal}
                    goToNext={goToEditStepThree}
                    goBack={goToEditStepOne}
                    onClose={closeModal}
                />
            }
            {
                showStepThreeEditModal && <StepThreeEditModal
                    show={showStepThreeEditModal}
                    setShow={setShowStepThreeEditModal}
                    setShowStepTwo={setShowStepTwoEditModal}
                    branch={branch}
                    goToNext={onSubmitEditForm}
                    goBack={goToEditStepTwo}
                    onClose={closeModal}
                />
            }

            {
                showMessageModal && <MessageModal
                    isVisible={showMessageModal}
                    setIsVisible={setShowMessageModal}
                    credentials={credentials}
                />
            }
            {
                showAvailabilityModal && <AvailabilityModal
                    show={showAvailabilityModal}
                    setShow={setShowAvailabilityModal}
                    branch={branch}
                    onSubmit={handleStatusChange}
                />
            }
        </Layout>)
}

export default Branch;

