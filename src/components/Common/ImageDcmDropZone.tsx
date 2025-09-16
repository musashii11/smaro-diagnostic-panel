import React, { Fragment, useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { isArray, isStr } from "@/utils/utils";
import { notify, showErrorToast, showSuccessToast } from "@/utils/notify";
import { api, AWS_BUCKET_URL } from "@/api/api";
import SpinnerButton from "./SpinnerButton";
import useAuth from "@/hooks/useAuth";
import { convertHeicToJpg, convertPngToJpg } from "@/utils/imageConvertor";

interface OwnProps {
  onStudyUploaded?: (studyDetails: any) => void;
  setIsLoading?: (value: boolean) => void;
  values: {
    patient_name: string;
    age: number;
    gender: string;
    report_title: string;
  };
}

type Props = OwnProps;

const ImageDcmDropZone: React.FC<Props> = ({
  onStudyUploaded,
  setIsLoading,
  values,
}) => {
  const { user } = useAuth();
  const [uploading, setUploading] = useState(false);

  const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);

  // Function to process file conversion
  const processFile = async (file: File): Promise<File | null> => {
    let processedFile = file;

    // Convert PNG to JPG
    if (file.type === "image/png") {
      const jpgBlob = await convertPngToJpg(file);
      processedFile = new File([jpgBlob], file.name.replace(/\.[^/.]+$/, ".jpg"), {
        type: "image/jpeg",
      });
    }

    // Convert HEIC to JPG
    if (file.type === "image/heic") {
      const jpgBlob = await convertHeicToJpg(file);
      if (jpgBlob) {
        processedFile = new File([jpgBlob], file.name.replace(/\.[^/.]+$/, ".jpg"), {
          type: "image/jpeg",
        });
      } else {
        return null; // Failed to convert HEIC
      }
    }

    return processedFile;
  };

  // Drop handler for files
  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    try {
      if (!isStr(values?.report_title)) {
        showErrorToast("Invalid report title");
        return;
      }
      if (!isStr(values?.patient_name)) {
        showErrorToast("Invalid patient name");
        return;
      }
      if (!isStr(values?.gender)) {
        showErrorToast("Invalid patient gender");
        return;
      }
      setUploading(true);
      if (isArray(acceptedFiles) && acceptedFiles.length > 0) {
        const headers = {
          "Content-Type": "multipart/form-data",
        };

        const formData = new FormData();

        // Process and convert each file before uploading
        for (const file of acceptedFiles) {
          const processedFile = await processFile(file);
          if (processedFile) {
            formData.append("files", processedFile);
          } else {
            notify("Error processing file: " + file.name);
            setUploading(false);
            return;
          }
        }

        // Upload the processed files
        const { data: s3Data } = await api.post(
          `${api.endpoints.upload.multiple_images}/${user.id}`,
          formData,
          headers
        );
        const { data: imageUrls, statusCode: s3Status } = s3Data;

        if (s3Status === 200) {
          const urls = imageUrls.map((img: string) => {
            return AWS_BUCKET_URL + "/" + img;
          });
          const imageToDicomParams = {
            patientName: values?.patient_name,
            age: values?.age,
            gender: values?.gender,
            title: values.report_title,
            urls,
          };
          const { data: apiData } = await api.post(
            api.endpoints.images_to_dicom.convert,
            imageToDicomParams,
            { "Content-Type": "application/json" }
          );
          const { data } = apiData;

          if (data && onStudyUploaded) {
            showSuccessToast("Files successfully uploaded");
            onStudyUploaded(data);
          } else {
            showErrorToast("Failed to upload images");
          }
        }
        if (setIsLoading && typeof setIsLoading === "function") {
          setIsLoading(false);
        }

        setUploading(false);
      } else {
        showErrorToast("Invalid files selected");
      }
    } catch (e) {
      setUploading(false);
      showErrorToast("Error uploading files, please try again");
    }
  }, [onStudyUploaded, setIsLoading, user, values]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/heic": [".heic"], // Add HEIC support
    },
  });

  return (
    <div className="bg-[#F7FAFF] rounded-lg w-full flex justify-center py-4 h-fit items-center cursor-pointer border border-dashed border-gray-300">
      {uploading ? (
        <SpinnerButton text="...Uploading please wait" />
      ) : (
        <Fragment>
          {isMobile ? (
            <Fragment>
              <div className="flex flex-col items-center justify-center">
                <label className="text-gray-800 mb-2">
                  <div className="text-blue-500  active:underline font-normal px-4 rounded-md">
                    Select From Gallery
                  </div>
                  <input
                    className="text-black"
                    {...getInputProps({ capture: undefined })}
                    accept="image/jpeg, image/jpg, image/png, image/heic"
                    type="file"
                  />
                </label>
                <label className="text-gray-800">
                  <div className="text-blue-500  active:underline font-normal px-4 rounded-md">
                    Take a Photo
                  </div>
                  <input
                    className="text-black"
                    {...getInputProps({ capture: "environment" })}
                    accept="image/jpeg, image/jpg, image/png, image/heic"
                    type="file"
                  />
                </label>
              </div>
            </Fragment>
          ) : (
            <div {...getRootProps()}>
              <input className="text-black" {...getInputProps()} />
              {isDragActive ? (
                <p className="text-gray-800">Drop the files here ...</p>
              ) : (
                <p className="text-gray-800">
                  Drag and drop images (.jpeg, .jpg, .png, .heic) here, or click to select files
                </p>
              )}
            </div>
          )}
        </Fragment>
      )}
    </div>
  );
};

export default ImageDcmDropZone;
