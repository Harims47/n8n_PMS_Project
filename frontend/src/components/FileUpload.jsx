import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, CheckCircle2, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';
import { api } from '../services/api';

export default function FileUpload({ project, subfolderId, subfolderName, onUploadSuccess }) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const onDrop = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;
    
    setIsUploading(true);
    setError(null);
    setSuccess(false);

    try {
      // Upload just the first file for simplicity in this demo demo
      const file = acceptedFiles[0];
      await api.uploadFile(project.id, project.name, subfolderId, file);
      setSuccess(true);
      if (onUploadSuccess) onUploadSuccess();
      
      // Reset success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.message || 'Failed to upload file');
    } finally {
      setIsUploading(false);
    }
  }, [project, subfolderId, onUploadSuccess]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors duration-200",
          isDragActive ? "border-primary bg-blue-50/50" : "border-border hover:bg-slate-50",
          isUploading ? "opacity-50 pointer-events-none" : ""
        )}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center justify-center gap-3">
          <UploadCloud className={cn("w-10 h-10", isDragActive ? "text-primary" : "text-slate-400")} />
          <div className="space-y-1">
            <p className="text-sm font-medium text-slate-700">
              {isDragActive ? "Drop file here..." : "Click or drag file to this area"}
            </p>
            <p className="text-xs text-slate-500">
              Upload specifically to the <span className="font-semibold text-slate-700">{subfolderName}</span> folder
            </p>
          </div>
        </div>
      </div>

      {isUploading && (
        <div className="mt-4 flex items-center justify-center gap-2 text-sm font-medium text-primary bg-blue-50 py-2 px-4 rounded-lg">
          <span className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></span>
          Uploading to n8n webhook...
        </div>
      )}

      {error && (
        <div className="mt-4 flex items-start gap-2 text-sm text-red-600 bg-red-50 p-3 rounded-lg border border-red-100">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mt-4 flex items-start gap-2 text-sm text-emerald-600 bg-emerald-50 p-3 rounded-lg border border-emerald-100">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>File successfully uploaded and webhook triggered!</span>
        </div>
      )}
    </div>
  );
}
