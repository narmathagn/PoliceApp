import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DistrictService } from '../../../../core/services/district.service';
import { District } from '../../../../core/models/district.model';
import { Station } from '../../../../core/models/station.model';

export interface StationDialogData {
  station?: Station;
}

@Component({
  selector: 'app-station-dialog',
  templateUrl: './station-dialog.component.html',
  styleUrls: ['./station-dialog.component.scss']
})
export class StationDialogComponent implements OnInit {
  stationForm!: FormGroup;
  isEdit = false;
  districts: District[] = [];
  isLoadingDistricts = true;

  constructor(
    private fb: FormBuilder,
    private districtService: DistrictService,
    public dialogRef: MatDialogRef<StationDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: StationDialogData
  ) {}

  ngOnInit(): void {
    this.isEdit = !!this.data?.station;
    
    let distId = '';
    if (this.data?.station?.districtId) {
      distId = typeof this.data.station.districtId === 'object' 
        ? this.data.station.districtId._id 
        : this.data.station.districtId;
    }

    this.stationForm = this.fb.group({
      districtId: [distId, [Validators.required]],
      stationName: [this.data?.station?.stationName || '', [Validators.required]],
      address: [this.data?.station?.address || '', [Validators.required]],
      latitude: [this.data?.station?.latitude ?? 0],
      longitude: [this.data?.station?.longitude ?? 0],
      primaryOfficerName: [this.data?.station?.primaryOfficerName || '', [Validators.required]],
      primaryOfficerPhone: [this.data?.station?.primaryOfficerPhone || '', [Validators.required]],
      secondaryOfficerName: [this.data?.station?.nightOfficerName || ''],
      secondaryOfficerPhone: [this.data?.station?.nightOfficerPhone || '']
    });

    this.loadDistricts();
  }

  loadDistricts(): void {
    this.isLoadingDistricts = true;
    this.districtService.getDistricts().subscribe({
      next: (res) => {
        this.isLoadingDistricts = false;
        if (res.success && res.districts) {
          this.districts = res.districts;
        }
      },
      error: () => {
        this.isLoadingDistricts = false;
      }
    });
  }

  onSubmit(): void {
    if (this.stationForm.invalid) {
      return;
    }
    
    const formVal = this.stationForm.value;
    
    const payload: Station = {
      districtId: formVal.districtId,
      stationName: formVal.stationName.trim(),
      address: formVal.address.trim(),
      latitude: formVal.latitude || 0,
      longitude: formVal.longitude || 0,
      primaryOfficerName: formVal.primaryOfficerName.trim(),
      primaryOfficerPhone: formVal.primaryOfficerPhone.trim(),
      nightOfficerName: formVal.secondaryOfficerName ? formVal.secondaryOfficerName.trim() : '',
      nightOfficerPhone: formVal.secondaryOfficerPhone ? String(formVal.secondaryOfficerPhone).trim() : ''
    };
    
    this.dialogRef.close(payload);
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
