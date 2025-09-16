import React, {Fragment, useEffect, useRef} from "react";

import * as Yup from "yup";
import {useFormik, FormikValues} from "formik";
import {
  Transition,
  Dialog,
  DialogBackdrop,
  DialogTitle,
  DialogPanel,
} from "@headlessui/react";
import {XMarkIcon as CloseIcon} from "@heroicons/react/16/solid";

import InputWithLabel from "@/components/Common/InputWithLabel";
import {InputEvent, InputTextAreaEvent, RadiologistTypes} from "@/types";
import LabelSelectBox from "../../Common/LabelSelectBox";
import {isStr} from "@/utils/utils";

interface OwnProps {
  show: boolean;
  setShow: (value: boolean) => void;
  goToPrevStep: (params: RadiologistTypes | FormikValues) => unknown;
  onSubmit: (params: RadiologistTypes | FormikValues) => unknown;
  radiologist: RadiologistTypes | FormikValues;
  onClose: (type: "create" | "edit" | "delete") => void;
}
type Props = OwnProps;
const validationSchema = Yup.object().shape({
  participation_peer_review_programs: Yup.string()
    .optional()
    .nullable()
    .label("Participation in Peer Review Programs"),
  commitment_quality_assurance_protocols: Yup.string()
    .optional()
    .nullable()
    .label("Commitment to Quality Assurance Protocols"),
  ref_colleagues: Yup.string()
    .optional()
    .nullable()
    .label("References from Previous Employers or Colleagues"),
  recom_endorsements: Yup.string()
    .optional()
    .nullable()
    .label("Recommendations or Endorsements"),
  comments: Yup.string()
    .optional()
    .nullable()
    .label("Additional Comments or Notes"),
  willingness_oncal: Yup.string()
    .optional()
    .nullable()
    .label("Willingness for On-call or Emergency Cases"),
  pref_reporting_format: Yup.string()
    .optional()
    .nullable()
    .label("Preferred Reporting Formats or Systems"),
});
const oncall_emergency_options = [
  {label: "Yes", value: "1", color: "black"},
  {label: "No", value: "0", color: "black"},
];
const StepThreeEditModal: React.FC<Props> = ({
  show,
  goToPrevStep,
  onSubmit,
  radiologist,
  onClose,
}) => {
  const cancelButtonRef = useRef(null);
  const initialValues = {
    participation_peer_review_programs: "",
    commitment_quality_assurance_protocols: "",
    ref_colleagues: "",
    recom_endorsements: "",
    comments: "",
    willingness_oncal: "",
    pref_reporting_format: "",
  };

  const {values, errors, setFieldValue, handleSubmit} = useFormik({
    initialValues: initialValues,
    validationSchema: validationSchema,
    onSubmit: (params: RadiologistTypes | FormikValues) => {
      onSubmit(params);
    },
  });

  const onChangeInputValue = (
    key: keyof RadiologistTypes,
    e: InputEvent | InputTextAreaEvent,
  ) => {
    void setFieldValue(key, e.target.value);
  };

  useEffect(() => {
    if (radiologist) {
      void setFieldValue(
        "participation_peer_review_programs",
        radiologist.participation_peer_review_programs,
      );
      void setFieldValue(
        "commitment_quality_assurance_protocols",
        radiologist.commitment_quality_assurance_protocols,
      );
      void setFieldValue("ref_colleagues", radiologist.ref_colleagues);
      void setFieldValue("recom_endorsements", radiologist.recom_endorsements);
      void setFieldValue("comments", radiologist.comments);
      void setFieldValue("willingness_oncal", radiologist.willingness_oncal);
      void setFieldValue(
        "pref_reporting_format",
        radiologist.pref_reporting_format,
      );
    }
  }, [radiologist]);

  return (
    <Transition show={show} as={Fragment}>
      <Dialog
        as="div"
        className="relative z-10 max-w-2xl"
        initialFocus={cancelButtonRef}
        onClose={() => {
          goToPrevStep(values);
        }}>
        <DialogBackdrop className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />

        <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center sm:items-center sm:p-0">
            <DialogPanel
              style={{width: "850px"}}
              className="relative transform rounded-lg bg-white text-left shadow-xl  transition-all sm:my-8 w-[calc(100%-62px)]">
              <div className="bg-white px-4 p-1 sm:p-4 sm:pb-2 border-b-2">
                <div className="sm:flex sm:items-start">
                  <div className=" text-center sm:ml-4 sm:mt-0 sm:text-left w-full">
                    <div className="flex justify-between w-full">
                      <DialogTitle
                        as="h3"
                        className="text-base font-semibold leading-6 text-gray-900">
                        Edit Radiologist
                      </DialogTitle>
                      <CloseIcon
                        className="h-6 w-6 text-gray-500"
                        onClick={() => onClose("edit")}
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-white px-4 p-1 sm:p-4 sm:pb-2 border-b">
                <h6 className="text-gray-600 font-medium">Step 3 of 3</h6>
                <span className="text-gray-400 text-xs">
                  Availability and Preferences, Quality Assurance and Peer
                  Review, References and Recommendations, Additional Comments or
                  Notes{" "}
                </span>
              </div>
              <div className="px-4 p-1">
                <div>
                  <h1 className="text-sm text-black font-bold mt-2 mb-4">
                    Availability and Preferences
                  </h1>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-y-4 gap-x-4">
                    <LabelSelectBox
                      label={"Willingness for On-call or Emergency Cases"}
                      value={values.willingness_oncal}
                      setValue={option =>
                        setFieldValue("willingness_oncal", option.value)
                      }
                      options={oncall_emergency_options}
                    />
                    <InputWithLabel
                      label="Preferred Reporting Formats or Systems"
                      onChange={(e: InputEvent) =>
                        onChangeInputValue("pref_reporting_format", e)
                      }
                      value={values.pref_reporting_format}
                      errorText={errors.pref_reporting_format}
                    />
                  </div>
                </div>
                <div>
                  <h1 className="text-sm text-black font-bold mt-2 mb-4">
                    Quality Assurance and Peer Review
                  </h1>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-y-4 gap-x-4">
                    <InputWithLabel
                      label="Participation in Peer Review Programs"
                      onChange={(e: InputEvent) =>
                        onChangeInputValue(
                          "participation_peer_review_programs",
                          e,
                        )
                      }
                      value={values.participation_peer_review_programs}
                      errorText={errors.participation_peer_review_programs}
                    />

                    <InputWithLabel
                      label="Commitment to Quality Assurance Protocols"
                      onChange={(e: InputEvent) =>
                        onChangeInputValue(
                          "commitment_quality_assurance_protocols",
                          e,
                        )
                      }
                      value={values.commitment_quality_assurance_protocols}
                      errorText={errors.commitment_quality_assurance_protocols}
                    />
                  </div>
                </div>
                <div>
                  <h1 className="text-sm text-black font-bold mt-2 mb-4">
                    References and Recommendations
                  </h1>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-y-4 gap-x-4">
                    <InputWithLabel
                      label="References from Previous Employers or Colleagues"
                      onChange={(e: InputEvent) =>
                        onChangeInputValue("ref_colleagues", e)
                      }
                      value={values.ref_colleagues}
                      errorText={errors.ref_colleagues}
                    />
                    <InputWithLabel
                      label="Recommendations or Endorsements"
                      onChange={(e: InputEvent) =>
                        onChangeInputValue("recom_endorsements", e)
                      }
                      value={values.recom_endorsements}
                      errorText={errors.recom_endorsements}
                    />
                  </div>
                </div>
                <div className="mb-4">
                  <h1 className="text-sm text-black font-bold mt-2 mb-4">
                    Additional Comments or Notes
                  </h1>
                  <div className="w-full">
                    <textarea
                      className="text-base font-normal resize-y min-h-[100px] w-full h-[80px] text-black px-2 py-[5px] bg-white border border-[#DEE2E6] outline-none rounded-[6px]"
                      placeholder="Write a message"
                      onChange={(e: InputTextAreaEvent) =>
                        onChangeInputValue("comments", e)
                      }
                      value={values.comments}
                    />
                  </div>
                  {isStr(errors.comments) && (
                    <span className="text-xs text-red-600">
                      {String(errors.comments)}
                    </span>
                  )}
                </div>
              </div>
              <div className="h-[71px] border-t border-[#CED4DA] w-full flex gap-x-2 justify-end items-center px-4">
                <button
                  onClick={() => goToPrevStep(values)}
                  className="bg-[#6C757D] rounded-[4px] text-base font-semibold px-4 py-[10px]">
                  Back
                </button>
                <button
                  onClick={() => handleSubmit()}
                  className="bg-[#0D6EFD] rounded-[4px] text-base font-semibold px-4 py-[10px]">
                  Update
                </button>
              </div>
            </DialogPanel>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default StepThreeEditModal;
