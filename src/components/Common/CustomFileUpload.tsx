import React, {Fragment, useRef, useState} from "react";
import {FormikErrors} from "formik";
import {showErrorToast, showSuccessToast} from "@/utils/notify";
import {api, AWS_BUCKET_URL} from "@/api/api";
import useAuth from "@/hooks/useAuth";
import {isStr, isValidUrl} from "@/utils/utils";
import classNames from "classnames";

interface CustomUploaderWithSelectBoxProps {
    label: string;
    value: string;
    setValue: (filepath: string) => void;
    errorText?: string | string[] | FormikErrors<any> | FormikErrors<any>[];
}

const MAX_SIZE = 30

const CustomFileUpload: React.FC<CustomUploaderWithSelectBoxProps> = ({label, value, setValue, errorText}) => {
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const inputRef = useRef<any>(null);
    const galleryRef = useRef<any>(null)
    const cameraRef = useRef<any>(null)
    const auth = useAuth();

    const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);


    const getUrl = (url: string) => {
        return isValidUrl(url) ? url : `${AWS_BUCKET_URL}/${url}`;
    };

    const onChange = async (event: any) => {
        if (isLoading) {
            return;
        }
        const file = event?.target?.files[0];
        if (!file) {
            showErrorToast("Invalid file");
            return;
        }

        const size = file.size / (1024 * 1024);

        if (size <= 0) {
            showErrorToast("Please upload valid file");
            return;
        }
        if (size > MAX_SIZE) {
            showErrorToast(`File size is more than ${MAX_SIZE}MB,please upload file size less than ${MAX_SIZE} mb`);
            return;
        }
        setSelectedFile(file);
        const formData = new FormData();
        formData.append("file", file);

        try {
            setIsLoading(true);
            const type = file.type;
            let API_URL: string;
            if (type === "application/pdf") {
                API_URL = `${api.endpoints.upload.document}/${auth.user.id}`;
            } else {
                API_URL = `${api.endpoints.upload.image}/${auth.user.id}`;
            }
            const headers = {
                "Content-Type": "multipart/form-data",
            }

            const {status: apiStatus, data: apiData} = await api.post(API_URL, formData, headers);

            if (apiStatus === 200) {
                const {statusCode, data} = apiData;
                if (statusCode === 200) {
                    setIsLoading(false);
                    showSuccessToast("File uploaded successfully");
                    setValue(data);
                }
            } else {
                setIsLoading(false);
                showErrorToast("Failed to upload file");
            }
        } catch (error) {
            setIsLoading(false);
            showErrorToast("An error occurred during the file upload");
        }
    };

    return (
        <div className="flex flex-col">
            <h4 className="text-sm capitalize text-black mb-[6px]">{label}</h4>
            <div className="border border-dashed border-gray-400 rounded p-4">
                {
                    isLoading ? <span className="text-sm animate-pulse text-green-500">Uploading the file,please wait ...</span> :
                        <Fragment>
                            <input
                                ref={inputRef}
                                type="file"
                                accept=".png, .jpg, .jpeg, .pdf"
                                name="file"
                                className={classNames("hidden")}
                                onChange={onChange}
                            />
                            <label
                                onClick={() => inputRef?.current?.click()}
                                className={classNames("cursor-pointer text-blue-500 hover:underline",isMobile && "hidden")}
                            >
                                Choose file
                            </label>
                            <div className="w-full flex flex-col justify-center items-center">
                                    <div>
                                    <input
                                ref={galleryRef}
                                type="file"
                                accept=".png, .jpg, .jpeg, .pdf"
                                name="file"
                                className={classNames("hidden")}
                                onChange={onChange}
                            />
                            <label
                                onClick={() => galleryRef?.current?.click()}
                                className={classNames("cursor-pointer text-blue-500 hover:underline",!isMobile && "hidden")}
                            >
                                Choose From Gallery
                            </label>
                                    </div>
                                    <div>
                                    <input
                                ref={cameraRef}
                                type="file"
                                accept=".png, .jpg, .jpeg, .pdf"
                                name="file"
                                className={classNames("hidden")}
                                onChange={onChange}
                                capture="environment"
                            />
                            <label
                                onClick={() => cameraRef?.current?.click()}
                                className={classNames("cursor-pointer text-blue-500 hover:underline",!isMobile && "hidden")}
                            >
                                Take Photo
                            </label>
                                    </div>
                            </div>
                        </Fragment>
                }
            </div>
            {selectedFile && <p className="mt-2 text-gray-600">{selectedFile.name}</p>}
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-300">
                PNG, JPG or PDF (MAX.{MAX_SIZE}MB).
            </p>
            {isStr(value) && (
                <a
                    href={getUrl(value)}
                    target="_blank"
                    className="mt-1 h-[25px] w-[100px] bg-blue-700 content-center items-center text-center rounded text-sm text-white dark:text-white"
                    rel="noreferrer"
                >
                    View File
                </a>
            )}
            {isStr(errorText) && (
                <span className="text-xs text-red-600">{String(errorText)}</span>
            )}
        </div>
    );
};

export default CustomFileUpload;
