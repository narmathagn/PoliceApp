import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { District } from '../../../../core/models/district.model';

export interface DistrictDialogData {
  district?: District;
}

@Component({
  selector: 'app-district-dialog',
  templateUrl: './district-dialog.component.html',
  styleUrls: ['./district-dialog.component.scss']
})
export class DistrictDialogComponent implements OnInit {
  districtForm!: FormGroup;
  isEdit = false;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<DistrictDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DistrictDialogData
  ) {}

  ngOnInit(): void {
    this.isEdit = !!this.data?.district;
    this.districtForm = this.fb.group({
      districtName: [this.data?.district?.districtName || '', [Validators.required]]
    });
  }

  onSubmit(): void {
    if (this.districtForm.invalid) {
      return;
    }
    this.dialogRef.close(this.districtForm.value.districtName.trim());
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
