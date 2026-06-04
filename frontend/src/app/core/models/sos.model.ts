export interface SOSRequest {
  _id: string;
  name: string;
  phone: string;
  latitude: number;
  longitude: number;
  message: string;
  status: 'Pending' | 'In Progress' | 'Resolved';
  createdAt: string;
  updatedAt: string;
}

export interface SOSResponse {
  success: boolean;
  count?: number;
  sosRequests?: SOSRequest[];
  sos?: SOSRequest;
  message?: string;
}
