import { Tooltip } from "react-tooltip"
import DocxSaveButton from "./DocxSaveButton"
import PdfSaveButton from "./PdfSaveButton"

interface Props {
    pdfData:string
    docxData:string
    patientName:string
}

// eslint-disable-next-line react/prop-types
const MergeReportData : React.FC<Props> = ({docxData,pdfData,patientName}) => {
    return (
        <>
        <div data-tooltip-id="pdf" data-tooltip-content="Save as PDF">
            <PdfSaveButton patientName={patientName} pdfData={pdfData} />
            <Tooltip id="pdf"/>
        </div>
        <div data-tooltip-id="docx" data-tooltip-content="Save as DOC">
            <DocxSaveButton docxData={docxData} patientName={patientName} />
            <Tooltip id="docx"/>
        </div> 
        </>
    )
}

export default MergeReportData