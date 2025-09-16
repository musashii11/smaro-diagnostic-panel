import React, {useEffect, useState} from "react";

import {api} from "@/api/api";
import {FormikValues} from "formik";
import {showErrorToast, showSuccessToast} from "@/utils/notify";

import {RadiologistCrudTypes, RadiologistTypes} from "@/types/RadiologistTypes";

import Layout from "@/shared/Layout";
import TableView from "@/components/Radiologist/TableView";
import CreateModal from "@/components/Radiologist/Create/CreateModal";
import StepTwoModal from "@/components/Radiologist/Create/StepTwoModal";
import StepThreeModal from "@/components/Radiologist/Create/StepThreeModal";
import EditModal from "@/components/Radiologist/Edit/EditModal";
import StepTwoEditModal from "@/components/Radiologist/Edit/StepTwoEditModal";
import StepThreeEditModal from "@/components/Radiologist/Edit/StepThreeEditModal";
import AvailabilityModal from "@/components/Common/AvailabilityModal";
import useRadiologistForm from "@/hooks/Form/useRadiologistForm";
import DeleteModal from "@/components/Radiologist/DeleteModal";
import useAuthCheck from "@/hooks/useAuthCheck";
import MessageModal from "@/components/Radiologist/Create/MessageModal";
import useAuth from "@/hooks/useAuth";

const Radiologist:React.FC = () => {
    const authCheck = useAuthCheck();
    const [isLoading,setIsLoading] = useState(false);
    const [radiologists,setRadiologists] =useState<RadiologistTypes[]>([]);
    const {user} = useAuth()
    console.log(user)
    const {
        radiologist,
        setRadiologist,
        showCreateModal,
        setShowCreateModal,
        showStepTwoModal,
        setShowStepTwoModal,
        showStepThreeModal,
        setShowStepThreeModal,
        showEditModal,
        setShowEditModal,
        showStepTwoEditModal,
        setShowStepTwoEditModal,
        showStepThreeEditModal,
        setShowStepThreeEditModal,
        showAvailabilityModal,
        setShowAvailabilityModal,
        onSubmitEditStepOne,
        backToEditStepOne,
        onSubmitEditStepTwo,
        backToEditStepTwo,
        showMessageModal,
        setShowMessageModal,
        setCredentials,
        credentials,
        showDeleteModal,
        onActionBtnPress,
        onSubmitStepOne,
        backToStepOne,
        onSubmitStepTwo,
        backToStepTwo,
        onClose,
    } = useRadiologistForm();


    const fetchAll = async () => {
       try {
           setIsLoading(true);
           const {status: apiStatus, data: apiData} = await api.get(api.endpoints.radiologist.get, {params:{branch_id: user.client_branch_id}});
            if (apiStatus === 200) {
                setIsLoading(false);
                const {statusCode, data,error} = apiData;
                if (statusCode === 200) {
                    setRadiologists(data);
                    console.log(data)
                    console.log("working")
                }
                else
                {
                     authCheck.check(statusCode,error);
                }

            }
       }
       catch (e) {
           setIsLoading(false);
           console.log(e)
       }
    }

    useEffect(() => {
        void (async () => {
            await fetchAll();
        })();
        
    }, []);


     const onCreateNewRecord = (_creds:{username:string;password:string})=>{
        setCredentials(_creds);
        setShowMessageModal(true);
    }


    const onFormSubmit = async (values:RadiologistCrudTypes|FormikValues)=>{
        const params = {
            ...radiologist,
            ...values,
        };
        try {
            setIsLoading(true);
            const headers = {
                 "Content-Type": "application/json",
            }
            const {status:apiStatus,data:apiData} = await api.post(api.endpoints.radiologist.create,JSON.stringify(params),headers);
            if(apiStatus===200)
            {
                 setIsLoading(false);
                const {statusCode,message,data,error} = apiData;
                if(statusCode===200)
                {
                    showSuccessToast(message);
                    onClose("create");
                    await fetchAll();
                    onCreateNewRecord(data);
                }
                else
                {
                     authCheck.check(statusCode,error);
                    showErrorToast(error);
                }
            }
        }
        catch (e) {
            setIsLoading(false);
            showErrorToast("Something went wrong,please try in sometime");
        }

    }
    const onEditFormSubmit = async (values:RadiologistCrudTypes|FormikValues)=>{
        const params = {
            ...radiologist,
            ...values,
        };
        if(!params.id)
        {
            showErrorToast("Invalid Id");
            return;
        }
        try {
            setIsLoading(true);
             const headers = {
                 "Content-Type": "application/json",
            }
            const API_URL = `${api.endpoints.radiologist.update}/${params.id}`;
            const {status:apiStatus,data:apiData} = await api.put(API_URL,JSON.stringify(params),headers);
            if(apiStatus===200)
            {
                 setIsLoading(false);
                const {statusCode,message,error} = apiData;
                if(statusCode===200)
                {
                    showSuccessToast(message);
                    onClose("edit");
                    await fetchAll();
                }
                else
                {
                    authCheck.check(statusCode,error);
                    showErrorToast(error);
                }
            }
        }
        catch (e) {
            setIsLoading(false);
            showErrorToast("Something went wrong,please try in sometime");
        }

    }

   const onDelete = async (params:RadiologistCrudTypes|FormikValues) => {
        try {
             if(!params.id)
             {
                 showErrorToast("Invalid Branch");
                 return;
             }
              const headers = {
                     "Content-Type": "application/json",
                }
              const formData = JSON.stringify(params);
            const {status:apiStatus,data:apiData} = await api.put(api.endpoints.radiologist.delete+"/"+params.id, formData,headers);
            if(apiStatus === 200){
                const {statusCode,error,message} = apiData;
                if(statusCode===200)
                {
                     onClose("delete");
                     showSuccessToast(message);
                     await fetchAll()
                }
                else
                {
                    showErrorToast(error);
                }

            }
        }
        catch (e)
        {
           showErrorToast("Something went wrong,please try again");
        }
    }

    const onChangeStatus = async (params:RadiologistCrudTypes|FormikValues) => {
        try {
             if(!params.id)
             {
                 showErrorToast("Invalid Branch");
                 return;
             }
              const headers = {
                     "Content-Type": "application/json",
                }
              const formData = JSON.stringify({
                  ...params,
                  estatus: params.estatus === 1 ? 0 : 1
             });
           const {status:apiStatus,data:apiData} = await api.post(api.endpoints.radiologist.changeStatus, formData,headers);
            if(apiStatus === 200){
                const {statusCode,message,error} = apiData;
                if(statusCode===200)
                {
                     onClose("change-status");
                     showSuccessToast(message);
                     await fetchAll()
                }
                else
                {
                    showErrorToast(error);
                }

            }
        }
        catch (e)
        {
           showErrorToast("Something went wrong,please try again");
        }
    }


    return (
        <Layout isLoading={isLoading}>
            <div className="flex flex-col items-center pt-[18px]">
                <TableView
                    radiologists={radiologists}
                    radiologist={radiologist}
                    setRadiologist={setRadiologist}
                   onActionBtnPress={onActionBtnPress}/>
            </div>
            {
                showCreateModal &&  <CreateModal
                                    show={showCreateModal}
                                    setShow={setShowCreateModal}
                                    radiologist={radiologist}
                                    onSubmit={onSubmitStepOne}
                                    onClose={onClose}
                                    />
            }
            {
                showStepTwoModal && <StepTwoModal
                                    show={showStepTwoModal}
                                    setShow={setShowStepTwoModal}
                                    radiologist={radiologist}
                                    onSubmit={onSubmitStepTwo}
                                    goToPrevStep={backToStepOne}
                                    onClose={onClose}
                                  />
            }
            {
                showStepThreeModal && <StepThreeModal
                                       show={showStepThreeModal}
                                       setShow={setShowStepThreeModal}
                                       goToPrevStep={backToStepTwo}
                                       onSubmit={onFormSubmit}
                                      radiologist={radiologist}
                                      onClose={onClose}
                />
            }


                {
                showEditModal &&  <EditModal
                                    show={showEditModal}
                                    setShow={setShowEditModal}
                                    radiologist={radiologist}
                                    onSubmit={onSubmitEditStepOne}
                                    onClose={onClose}
                                    />
            }
            {
                showStepTwoEditModal && <StepTwoEditModal
                                    show={showStepTwoEditModal}
                                    setShow={setShowStepTwoEditModal}
                                    radiologist={radiologist}
                                    onSubmit={onSubmitEditStepTwo}
                                    goToPrevStep={backToEditStepOne}
                                    onClose={onClose}
                                  />
            }
            {
                showStepThreeEditModal && <StepThreeEditModal
                                           show={showStepThreeEditModal}
                                           setShow={setShowStepThreeEditModal}
                                           goToPrevStep={backToEditStepTwo}
                                           onSubmit={onEditFormSubmit}
                                           radiologist={radiologist}
                                           onClose={onClose}
                                          />
            }
             {
                showDeleteModal &&  <DeleteModal
                                        show={showDeleteModal}
                                        onDelete={onDelete}
                                        radiologist={radiologist}
                                        onClose={onClose}
                                   />
            }

            {
                showAvailabilityModal &&  <AvailabilityModal
                                            label="Radiologist"
                                            show={showAvailabilityModal}
                                            onSubmit={onChangeStatus}
                                            item={radiologist}
                                            setShow={setShowAvailabilityModal}
                                         />
            }
            {
                showMessageModal && <MessageModal
                                        isVisible={showMessageModal}
                                        setIsVisible={setShowMessageModal}
                                        credentials={credentials}
                                    />
            }

        </Layout>)
}

export default Radiologist;
