import {useState} from "react";
import {RadiologistCrudTypes, RadiologistTypes} from "@/types/RadiologistTypes";
import {FormikValues} from "formik";
export default function useRadiologistForm()
{
 const initialValues:RadiologistTypes = {
     radiologist_type: "",
     client_id:0,
        branch_id:0,
        active_status_id: 0,
        address: "",
        age: 0,
        areas_of_specialization: "",
        board_cert_file: "",
        city: "",
        comments: "",
        commitment_quality_assurance_protocols: "",
        dicom_standards: "",
        email: "",
        experience: 0,
        experience_pacs: "",
        gender: "",
        hospital_id: "",
        id: 0,
        inserted_by: 0,
        inserted_time: "",
        malpractice_insurance_info: "",
        medical_degree_file: "",
        medical_degree_id: "",
        medical_license_details: "",
        mobile: "",
        notable_Projects: "",
        participation_peer_review_programs: "",
        pref_reporting_format: "",
        previous_workspace: "",
        publication_experience: "",
        radiologist_image: "",
        radiologist_name: "",
        recom_endorsements: "",
        ref_colleagues: "",
        regulatory_standards: "",
        shift_timings: "",
        speciality_id: "",
        specific_Img_modalities: "",
        state_id: 0,
        teleradiology_platforms: "",
        willingness_oncal: "",
        medical_college_id: 0,
        medical_council_id: 0,
        estatus:0,
        registration_no:""
 }
   const [radiologist,setRadiologist] = useState<RadiologistCrudTypes|FormikValues>(initialValues);

    // create modal states
     const [showCreateModal, setShowCreateModal] = useState(false);
     const [showStepTwoModal,setShowStepTwoModal] = useState(false);
     const [showStepThreeModal,setShowStepThreeModal] = useState(false);

     // edit modal states
     const [showEditModal, setShowEditModal] = useState(false);
     const [showStepTwoEditModal,setShowStepTwoEditModal] = useState(false);
     const [showStepThreeEditModal,setShowStepThreeEditModal] = useState(false);

      // delete modal states
     const [showDeleteModal,setShowDeleteModal] = useState(false);
     const [showAvailabilityModal,setShowAvailabilityModal] = useState(false);

        const [credentials,setCredentials] = useState({
        username:"",
        password:"",
    });
    const [showMessageModal,setShowMessageModal] = useState(false);



      const onSubmitStepOne  = (params:RadiologistCrudTypes|FormikValues)=>{
        setRadiologist({
            ...radiologist,
            ...params,
        })
        setShowCreateModal(false);
        setShowStepTwoModal(true);
    }
    const backToStepOne = (params:RadiologistCrudTypes|FormikValues)=>{
         setRadiologist({
            ...radiologist,
            ...params,
        });
           setShowStepTwoModal(false);
          setShowCreateModal(true);
    }

     const onSubmitStepTwo  = (params:RadiologistCrudTypes|FormikValues)=>{
        setRadiologist({
            ...radiologist,
            ...params,
        })
        setShowStepTwoModal(false);
        setShowStepThreeModal(true);
    }
     const backToStepTwo = (params:RadiologistCrudTypes|FormikValues)=>{
         setRadiologist({
            ...radiologist,
            ...params,
        });
           setShowStepThreeModal(false);
          setShowStepTwoModal(true);
    }

    const onActionBtnPress = (action:"create"|"edit"|"delete"|"change-status",item:RadiologistCrudTypes|FormikValues)=>{
           if(item!==undefined && item!==null)
        {
                 setRadiologist(item);
        }
         if(action==="create")
        {
            setShowCreateModal(true);
        }
        if(action==="edit")
        {
           setShowEditModal(true);
        }
         if(action==="delete")
        {
            setShowDeleteModal(true);
        }
         if(action==="change-status")
        {
            setShowAvailabilityModal(true);
        }
    }

    const onClose = (type:"create"|"edit"|"delete"|"change-status") =>{

        if(type==="create")
        {
           setShowCreateModal(false);
           setShowStepTwoModal(false);
           setShowStepThreeModal(false);
        }
         if(type==="edit")
        {
           setShowEditModal(false);
           setShowStepTwoEditModal(false);
           setShowStepThreeEditModal(false);
        }
         if(type==="delete")
        {
           setShowDeleteModal(false);
        }
          if(type==="change-status")
        {
            setShowAvailabilityModal(false);
        }
        setRadiologist(initialValues);
    }


  const onSubmitEditStepOne  = (params:RadiologistCrudTypes|FormikValues)=>{
        setRadiologist({
            ...radiologist,
            ...params,
        })
        setShowEditModal(false);
        setShowStepTwoEditModal(true);
    }
    const backToEditStepOne = (params:RadiologistCrudTypes|FormikValues)=>{
         setRadiologist({
            ...radiologist,
            ...params,
        });
           setShowStepTwoEditModal(false);
          setShowEditModal(true);
    }

     const onSubmitEditStepTwo  = (params:RadiologistCrudTypes|FormikValues)=>{
        setRadiologist({
            ...radiologist,
            ...params,
        })
        setShowStepTwoEditModal(false);
        setShowStepThreeEditModal(true);
    }
     const backToEditStepTwo = (params:RadiologistCrudTypes|FormikValues)=>{
         setRadiologist({
            ...radiologist,
            ...params,
        });
           setShowStepThreeEditModal(false);
          setShowStepTwoEditModal(true);
    }

   return {
      initialValues,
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
      showDeleteModal,
      setShowDeleteModal,
      onSubmitStepOne,
      backToStepOne,
      onSubmitStepTwo,
      backToStepTwo,
      onClose,
      onActionBtnPress,
      onSubmitEditStepOne,
      backToEditStepOne,
      onSubmitEditStepTwo,
      backToEditStepTwo,
      credentials,
      setCredentials,
      showMessageModal,
      setShowMessageModal,
       showAvailabilityModal,
       setShowAvailabilityModal,
   }
}
