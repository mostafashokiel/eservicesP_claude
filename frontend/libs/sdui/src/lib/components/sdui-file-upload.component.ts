import { Component, ChangeDetectionStrategy, input, output, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'sdui-file-upload',
  standalone: true,
  imports: [MatIconModule, MatButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="upload-container">
      <label class="upload-label">{{ label() }}</label>
      <div
        class="drop-zone"
        [class.drag-over]="isDragOver()"
        (dragover)="onDragOver($event)"
        (dragleave)="onDragLeave()"
        (drop)="onDrop($event)"
      >
        <mat-icon class="upload-icon">cloud_upload</mat-icon>
        <p class="drop-text">Drag & drop files here or</p>
        <button mat-stroked-button type="button" (click)="fileInput.click()">
          Browse Files
        </button>
        <input
          #fileInput
          type="file"
          hidden
          [accept]="acceptTypes()"
          (change)="onFileSelected($event)"
        />
      </div>
      @if (selectedFile()) {
        <div class="file-info">
          <mat-icon>insert_drive_file</mat-icon>
          <span class="file-name">{{ selectedFile()!.name }}</span>
          <span class="file-size">({{ formatFileSize(selectedFile()!.size) }})</span>
          <button mat-icon-button type="button" (click)="removeFile()">
            <mat-icon>close</mat-icon>
          </button>
        </div>
      }
      @if (errorMessage()) {
        <p class="error-text">{{ errorMessage() }}</p>
      }
    </div>
  `,
  styles: [`
    .upload-container {
      margin-block-end: 1rem;
    }
    .upload-label {
      display: block;
      margin-block-end: 0.5rem;
      font-size: 0.875rem;
      color: rgba(0, 0, 0, 0.6);
    }
    .drop-zone {
      border: 2px dashed #ccc;
      border-radius: 8px;
      padding: 2rem;
      text-align: center;
      cursor: pointer;
      transition: border-color 0.3s, background-color 0.3s;
    }
    .drop-zone.drag-over {
      border-color: #3f51b5;
      background-color: rgba(63, 81, 181, 0.04);
    }
    .upload-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #9e9e9e;
    }
    .drop-text {
      color: #757575;
      margin: 0.5rem 0;
    }
    .file-info {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-block-start: 0.5rem;
      padding: 0.5rem;
      background: #f5f5f5;
      border-radius: 4px;
    }
    .file-name {
      font-weight: 500;
    }
    .file-size {
      color: #757575;
      font-size: 0.875rem;
    }
    .error-text {
      color: #f44336;
      font-size: 0.75rem;
      margin-block-start: 0.25rem;
    }
  `],
})
export class SduiFileUploadComponent {
  label = input.required<string>();
  acceptTypes = input<string>('');
  maxSizeBytes = input<number>(10485760); // 10MB default
  fileSelected = output<File>();

  isDragOver = signal(false);
  selectedFile = signal<File | null>(null);
  errorMessage = signal<string>('');

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(true);
  }

  onDragLeave(): void {
    this.isDragOver.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(false);
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.processFile(files[0]);
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.processFile(input.files[0]);
    }
  }

  removeFile(): void {
    this.selectedFile.set(null);
    this.errorMessage.set('');
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  }

  private processFile(file: File): void {
    this.errorMessage.set('');

    if (file.size > this.maxSizeBytes()) {
      this.errorMessage.set(`File size exceeds maximum of ${this.formatFileSize(this.maxSizeBytes())}`);
      return;
    }

    const accept = this.acceptTypes();
    if (accept) {
      const allowedTypes = accept.split(',').map((t) => t.trim());
      const isAllowed = allowedTypes.some(
        (type) => file.type === type || file.name.endsWith(type),
      );
      if (!isAllowed) {
        this.errorMessage.set(`File type not allowed. Accepted: ${accept}`);
        return;
      }
    }

    this.selectedFile.set(file);
    this.fileSelected.emit(file);
  }
}
