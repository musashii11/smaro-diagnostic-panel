import React, {Fragment, useRef, useState} from "react";
import {FormikErrors} from "formik";
import {showErrorToast} from "@/utils/notify";
import {api, AWS_BUCKET_URL} from "@/api/api";
import useAuth from "@/hooks/useAuth";
import {isStr, isValidUrl} from "@/utils/utils";
import classNames from "classnames";
import {FaTrashAlt} from "react-icons/fa";
import {MdOutlineOpenInNew} from "react-icons/md";

interface MultipleFileUploadProps {
  label: string;
  value: string[]; // Updated to accept multiple file paths
  setValue: (filepaths: string[]) => void;
  errorText?: string | string[] | FormikErrors<any> | FormikErrors<any>[];
  bottomLabel?: string;
  accept?:
    | ".png, .jpg, .jpeg, .pdf"
    | ".png"
    | ".jpg"
    | ".jpeg"
    | ".pdf"
    | ".png, .jpg,jpeg"
    | ".jpg,.jpeg";
  multiple?: boolean;
}

const MAX_SIZE = 30; // Max file size in MB

const MultipleFileUpload: React.FC<MultipleFileUploadProps> = ({
  label,
  value = [],
  setValue,
  errorText,
  bottomLabel = `PNG, JPG or PDF (MAX.${MAX_SIZE}MB).`,
  accept = ".png, .jpg, .jpeg, .pdf",
  multiple = true,
}) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const inputRef = useRef<any>(null);
  const [hoverImage, setHoverImage] = useState<string | null>(null);
  const auth = useAuth();

  const onChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (isLoading) {
      return;
    }

    const files = event.target.files;
    if (!files || files.length === 0) {
      showErrorToast("No files selected");
      return;
    }

    const validFiles: File[] = [];
    const errors: string[] = [];

    Array.from(files).forEach(file => {
      const size = file.size / (1024 * 1024);
      if (size <= 0 || size > MAX_SIZE) {
        errors.push(
          `${file.name} is invalid or exceeds the size limit of ${MAX_SIZE}MB.`,
        );
      } else {
        validFiles.push(file);
      }
    });

    if (errors.length > 0) {
      showErrorToast(errors.join("\n"));
      return;
    }

    try {
      setIsLoading(true);
      const uploadedPaths: string[] = [];

      for (const file of validFiles) {
        const formData = new FormData();
        formData.append("file", file);

        const API_URL =
          file.type === "application/pdf"
            ? `${api.endpoints.upload.document}/${auth.user.id}`
            : `${api.endpoints.upload.image}/${auth.user.id}`;

        const headers = {
          "Content-Type": "multipart/form-data",
        };

        const {status: apiStatus, data: apiData} = await api.post(
          API_URL,
          formData,
          headers,
        );

        if (apiStatus === 200 && apiData.statusCode === 200) {
          uploadedPaths.push(apiData.data); // Ensure this is the correct file path
        } else {
          showErrorToast(`Failed to upload ${file.name}`);
        }
      }

      if (uploadedPaths.length > 0) {
        setValue([...(value || []), ...uploadedPaths]); // Append new uploads to existing value
      }
    } catch (error) {
      showErrorToast("An error occurred during the file upload");
    } finally {
      setIsLoading(false);
    }
  };

  const getUrl = (url: string) => {
    return isValidUrl(url) ? url : `${AWS_BUCKET_URL}/${url}`;
  };

  const deleteImage = (image: string) => {
    const updatedValue = value.filter(item => item !== image);
    setValue(updatedValue);
  };

  const openNewTab = (image: string) => {
    window.open(image, "_blank");
  };

  return (
    <div className="flex flex-col">
      <h4 className="text-sm capitalize text-black mb-[6px]">{label}</h4>
      <div className="border border-dashed border-gray-400 rounded p-4">
        {isLoading ? (
          <span className="text-sm animate-pulse text-green-500">
            Uploading files, please wait...
          </span>
        ) : (
          <Fragment>
            <input
              ref={inputRef}
              type="file"
              accept={accept}
              name="file"
              className="hidden"
              onChange={onChange}
              multiple={multiple}
            />
            <label
              onClick={() => inputRef?.current?.click()}
              className="cursor-pointer text-blue-500 hover:underline">
              Choose files
            </label>
          </Fragment>
        )}
      </div>

      <p className="mt-1 text-sm text-gray-500 dark:text-gray-300">
        {bottomLabel}
      </p>

      <div className="flex gap-4 flex-wrap">
        {value?.length > 0 &&
          value.map(item => (
            <div
              key={item}
              className="relative group"
              onMouseEnter={() => setHoverImage(item)}
              onMouseLeave={() => setHoverImage(null)}>
              <img
                className={classNames(
                  "w-40 object-contain rounded",
                  hoverImage === item && "opacity-50",
                )}
                src={getUrl(item)}
                alt="Uploaded file"
              />
              {hoverImage === item && (
                <button className="absolute inset-0 flex gap-4 items-center justify-center text-red-600 text-xl bg-black bg-opacity-50 rounded">
                  <FaTrashAlt onClick={() => deleteImage(item)} />
                  <MdOutlineOpenInNew
                    onClick={() => openNewTab(getUrl(item))}
                    className="stroke-white fill-white"
                  />
                </button>
              )}
            </div>
          ))}
      </div>

      {isStr(errorText) && (
        <span className="text-xs text-red-600">{String(errorText)}</span>
      )}
    </div>
  );
};

export default MultipleFileUpload;
