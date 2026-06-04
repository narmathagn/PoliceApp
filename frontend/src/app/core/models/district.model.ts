export interface District {
  _id: string;
  districtName: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DistrictResponse {
  success: boolean;
  count?: number;
  districts?: District[];
  district?: District;
  message?: string;
}
