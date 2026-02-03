export interface UISubJob {
    id: string;
    subJobNumber: string;
    description: string;
    status: 'Open' | 'Closed';
}

export interface UIProject {
    id: string;
    projectNumber: string;
    projectName: string;
    status: 'Live' | 'Closed';
    drawingsUploaded: 'Yes' | 'No';
    client: string;
    location: string;
    address: string;
    siteInstaller: string;
    subJobs: UISubJob[];
    lastSynced: string;
}
