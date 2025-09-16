export interface ReportOptionType {
    key: string;
    title: string;
}

export interface StatusOptionType {
    key: string;
    title: string;
}

export interface DiagnosticOptionType {
    key: string;
    title: string;
}

export interface ImagingEquipmentTypes {
    key: string;
    title: string;
}

interface DiagnosticsCenterOptionsTypes {
    report_types: ReportOptionType[];
    status: StatusOptionType[];
    diagnostic_types: DiagnosticOptionType[];
    imaging_equipments: ImagingEquipmentTypes[];
}

export type {
    DiagnosticsCenterOptionsTypes
}
