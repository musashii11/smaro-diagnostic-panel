import React, {Fragment, useCallback, useState} from "react";
import {useDropzone} from "react-dropzone";
import {isArray} from "@/utils/utils";
import {api} from "@/api/api";
import { showErrorToast, showSuccessToast} from "@/utils/notify";
import SpinnerButton from "@/components/Common/SpinnerButton";
import {unzipSync} from "fflate";

interface OwnProps {
  onStudyUploaded?: (studyDetails: any) => void;
  setIsLoading?: (value: boolean) => void;
}

type Props = OwnProps;

const DcmFileDropZone: React.FC<Props> = ({onStudyUploaded}) => {
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [totalFiles, setTotalFiles] = useState(0);
  const [currentFileIndex, setCurrentFileIndex] = useState(0);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      try {
        setUploading(true);
        setUploadedFileName("");
        setTotalFiles(0);
        setCurrentFileIndex(0);

        if (!isArray(acceptedFiles) || acceptedFiles.length === 0) {
          showErrorToast("No files selected");
          setUploading(false);
          return;
        }

        const dcmBlobsToUpload: File[] = [];

        for (const file of acceptedFiles) {
          const name = file.name.toLowerCase();

          if (name.endsWith(".zip")) {
            const buffer = await file.arrayBuffer();
            const extracted = unzipSync(new Uint8Array(buffer));

            for (const [path, content] of Object.entries(extracted)) {
              if (path.toLowerCase().endsWith(".dcm")) {
                const blob = new File(
                  [content],
                  path.split("/").pop() || "file.dcm",
                  {
                    type: "application/dicom",
                  },
                );
                dcmBlobsToUpload.push(blob);
              }
            }
          } else if (name.endsWith(".dcm")) {
            dcmBlobsToUpload.push(file);
          } else {
            console.warn(`Unsupported file skipped: ${file.name}`);
          }
        }

        if (dcmBlobsToUpload.length === 0) {
          showErrorToast("No valid .dcm files found to upload.");
          setUploading(false);
          return;
        }

        // if (setIsLoading && typeof setIsLoading === "function") {
        //   setIsLoading(true);
        // }

        setTotalFiles(dcmBlobsToUpload.length);
        let successfulUploads = 0;

        for (let i = 0; i < dcmBlobsToUpload.length; i++) {
          const dcmFile = dcmBlobsToUpload[i];
          setCurrentFileIndex(i + 1);

          const formData = new FormData();
          formData.append("file", dcmFile);

          const headers = {
            "Content-Type": "multipart/form-data",
          };

          const {status: apiStatus, data: apiData} = await api.post(
            api.endpoints.dicom.upload,
            formData,
            headers,
          );

          if (apiStatus === 200) {
            const {statusCode, data, error} = apiData;
            if (statusCode === 200 && onStudyUploaded) {
              onStudyUploaded(data);
              setUploadedFileName(dcmFile.name);
              successfulUploads++;
            } else {
              console.warn(`Failed to upload ${dcmFile.name}`, error?.message);
            }
          } else {
            console.warn(`Server error while uploading ${dcmFile.name}`);
          }
        }

        if (successfulUploads === dcmBlobsToUpload.length) {
          showSuccessToast(
            `All ${successfulUploads} files uploaded successfully`,
          );
        } else {
          showErrorToast(
            `Uploaded ${successfulUploads} of ${dcmBlobsToUpload.length} files`,
          );
        }

        // if (setIsLoading && typeof setIsLoading === "function") {
        //   setIsLoading(false);
        // }

        setUploading(false);
        setTotalFiles(0);
        setCurrentFileIndex(0);
      } catch (e) {
        console.error("Upload error:", e);
        // if (setIsLoading && typeof setIsLoading === "function") {
        //   setIsLoading(false);
        // }
        setUploading(false);
        showErrorToast("Error while uploading. Please try again.");
      }
    },
    [onStudyUploaded],
  );

  const {getRootProps, getInputProps, isDragActive} = useDropzone({
    onDrop,
    accept: {
      "image/dcm": [".dcm"],
      "application/zip": [".zip"],
    },
  });

  return (
    <div className="bg-[#F7FAFF] rounded-lg w-full flex justify-center py-4 text-center px-5 items-center cursor-pointer border border-dashed border-gray-300">
      <div {...getRootProps()}>
        <input className="text-black" {...getInputProps()} />
        {uploading ? (
          <div className="flex flex-col items-center gap-2">
            <SpinnerButton
              text={`Uploading file ${currentFileIndex} of ${totalFiles}...`}
            />
          </div>
        ) : (
          <Fragment>
            {uploadedFileName !== "" ? (
              <p className="text-green-800">
                Uploaded file: {uploadedFileName}
              </p>
            ) : isDragActive ? (
              <p className="text-gray-800">Drop the file/folder here ...</p>
            ) : (
              <p className="text-gray-800">
                Drag and drop folder, .dcm, or .zip here, or click to select
                folder/file
              </p>
            )}
          </Fragment>
        )}
      </div>
    </div>
  );
};

export default DcmFileDropZone;
