import React from "react";
import { showErrorToast } from "@/utils/notify";
import { saveAs } from "file-saver";
import { FaFilePdf } from "react-icons/fa6";

interface Props {
  pdfData: string;  // base64 string
  patientName: string;
}

const PdfSaveButton: React.FC<Props> = ({ pdfData, patientName }) => {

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

  const fetchPdf = async () => {
    try {
      // Convert base64 pdfData to Blob
      const blob = base64ToBlob(pdfData, "application/pdf");
      
      // Use saveAs to trigger download
      saveAs(blob, `${patientName}_report.pdf`);
    } catch (error) {
      console.error("Error saving PDF:", error);
      showErrorToast("Something went wrong while fetching the report.");
    } 
  };

  return (
    <div>
     <button onClick={fetchPdf}
                    className="bg-[#101ee3] flex items-center justify-center p-1.5 rounded-lg">
                <FaFilePdf className="fill-white"/>
            </button>
    </div>
  );
};

export default PdfSaveButton;
