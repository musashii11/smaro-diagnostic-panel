import React, { useState } from "react";
import { showErrorToast } from "@/utils/notify";
import { FaFileDownload, FaSpinner } from "react-icons/fa";
import { saveAs } from "file-saver";

interface Props {
  docxData: string;  // base64 string
  patientName: string;
}

const DocxSaveButton: React.FC<Props> = ({ docxData, patientName }) => {
  const [loading, setLoading] = useState(false);

  const base64ToBlob = (base64: string, mimeType: string) => {
    // Decode base64 string
    const byteCharacters = atob(base64);
    
    // Create a byte array (binary data)
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    
    // Create a Blob from the byte array
    return new Blob([byteArray], { type: mimeType });
  };

  const fetchDocx = async () => {
    setLoading(true);
    try {
      // Convert base64 docxData to Blob
      const blob = base64ToBlob(docxData, "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
      
      // Use saveAs to trigger download
      saveAs(blob, `${patientName}_report.doc`);
    } catch (error) {
      console.error("Error saving DOC:", error);
      showErrorToast("Something went wrong while fetching the report.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        onClick={fetchDocx}
        className={`bg-green-500 text-white rounded-md flex items-center px-1.5 justify-center transition-all duration-200 ${
          loading ? "cursor-not-allowed" : "hover:bg-green-600"
        } w-6 h-6`}
        data-tooltip-id="save-docx-tooltip"
        data-tooltip-content="Save as DOC"
        disabled={loading}
      >
        {loading ? <FaSpinner className="animate-spin text-white w-3 h-3" /> : <FaFileDownload size={13} />}
      </button>
    </div>
  );
};

export default DocxSaveButton;
