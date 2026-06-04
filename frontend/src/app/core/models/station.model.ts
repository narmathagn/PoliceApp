export interface Station {
  _id?: string;
  districtId: any; // Can be string (when posting) or District object (when getting)
  stationName: string;
  address: string;
  latitude?: number;
  longitude?: number;
  primaryOfficerName: string;
  primaryOfficerPhone: string;
  nightOfficerName: string; // Frontend: Secondary Officer
  nightOfficerPhone: string; // Frontend: Secondary Officer Phone
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface StationResponse {
  success: boolean;
  count?: number;
  stations?: Station[];
  station?: Station;
  message?: string;
}
