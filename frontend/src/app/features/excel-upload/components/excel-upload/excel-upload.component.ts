import { Component } from '@angular/core';
import { HttpClient, HttpEventType } from '@angular/common/http';
import { MatSnackBar } from '@angular/material/snack-bar';

export interface ImportResult {
  success: boolean;
  inserted: number;
  updated: number;
  unchanged: number;
  districtsCreated: number;
  messages: string[];
  errors: string[];
}

@Component({
  selector: 'app-excel-upload',
  templateUrl: './excel-upload.component.html',
  styleUrls: ['./excel-upload.component.scss']
})
export class ExcelUploadComponent {
  selectedFile: File | null = null;
  isUploading = false;
  uploadProgress = 0;
  importResult: ImportResult | null = null;
  dragOver = false;

  messageColumns = ['type', 'message'];

  constructor(private http: HttpClient, private snackBar: MatSnackBar) {}

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.validateAndSetFile(input.files[0]);
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragOver = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.dragOver = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragOver = false;
    if (event.dataTransfer?.files.length) {
      this.validateAndSetFile(event.dataTransfer.files[0]);
    }
  }

  validateAndSetFile(file: File): void {
    const allowedTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel'
    ];
    const allowedExtensions = ['.xlsx', '.xls'];
    const ext = '.' + file.name.split('.').pop()?.toLowerCase();

    if (!allowedExtensions.includes(ext)) {
      this.snackBar.open('Only .xlsx and .xls files are accepted', 'Close', { duration: 3000 });
      return;
    }

    this.selectedFile = file;
    this.importResult = null;
    this.uploadProgress = 0;
  }

  removeFile(): void {
    this.selectedFile = null;
    this.importResult = null;
    this.uploadProgress = 0;
  }

  uploadFile(): void {
    if (!this.selectedFile) return;

    const formData = new FormData();
    formData.append('file', this.selectedFile);

    this.isUploading = true;
    this.uploadProgress = 0;

    this.http.post<ImportResult>('/api/import/stations', formData, {
      reportProgress: true,
      observe: 'events'
    }).subscribe({
      next: (event) => {
        if (event.type === HttpEventType.UploadProgress && event.total) {
          this.uploadProgress = Math.round((100 * event.loaded) / event.total);
        } else if (event.type === HttpEventType.Response) {
          this.isUploading = false;
          this.importResult = event.body as ImportResult;
          this.selectedFile = null;
          this.snackBar.open('Excel file processed successfully!', 'Close', {
            duration: 4000,
            panelClass: ['snackbar-success']
          });
        }
      },
      error: (err) => {
        this.isUploading = false;
        this.snackBar.open(err.error?.message || 'Upload failed. Please try again.', 'Close', {
          duration: 4000,
          panelClass: ['snackbar-error']
        });
      }
    });
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  getMessageType(msg: string): string {
    if (msg.includes('District Created')) return 'district';
    if (msg.includes('Inserted')) return 'inserted';
    if (msg.includes('Updated')) return 'updated';
    if (msg.includes('up to date')) return 'unchanged';
    return 'info';
  }

  getMessageIcon(msg: string): string {
    const type = this.getMessageType(msg);
    switch (type) {
      case 'district': return 'add_location';
      case 'inserted': return 'add_circle';
      case 'updated': return 'update';
      case 'unchanged': return 'check_circle';
      default: return 'info';
    }
  }
}
