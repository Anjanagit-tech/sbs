export interface Client {
    id: string;
    name: string;
    type: 'Individual' | 'Company';
    address: string;
    contactPerson: string;
    mobile: string;
    email: string;
    status: 'Active' | 'Inactive';
    createdDate: string;
}

export type SortField = 'name' | 'type' | 'contactPerson' | 'status' | 'createdDate';
export type SortOrder = 'asc' | 'desc';
