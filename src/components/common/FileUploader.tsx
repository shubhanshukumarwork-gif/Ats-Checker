import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { CloudArrowUpIcon, DocumentTextIcon } from '@heroicons/react/24/outline';

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
  accept?: Record<string, string[]>;
  maxSize?: number;
  isUploading?: boolean;
}

const FileUploader: React.FC<FileUploaderProps> = ({
  onFileSelect,
  accept = {
    'application/pdf': ['.pdf'],
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  },
  maxSize = 5242880, // 5MB
  isUploading = false,
}) => {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onFileSelect(acceptedFiles[0]);
      }
    },
    [onFileSelect]
  );

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    accept,
    maxSize,
    multiple: false,
    disabled: isUploading,
  });

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`
          border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all
          ${isDragActive ? 'border-blue-600 bg-blue-50' : 'border-gray-300 hover:border-blue-400'}
          ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <input {...getInputProps()} />

        <div className="flex flex-col items-center space-y-4">
          {isUploading ? (
            <>
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
              <p className="text-lg font-medium text-gray-700">Processing your resume...</p>
            </>
          ) : (
            <>
              {isDragActive ? (
                <CloudArrowUpIcon className="h-16 w-16 text-blue-600" />
              ) : (
                <DocumentTextIcon className="h-16 w-16 text-gray-400" />
              )}

              <div>
                <p className="text-lg font-medium text-gray-700">
                  {isDragActive ? 'Drop your resume here' : 'Drag & drop your resume'}
                </p>
                <p className="text-sm text-gray-500 mt-1">or click to browse</p>
              </div>

              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <span>Supported formats: PDF, DOCX</span>
                <span>•</span>
                <span>Max size: 5MB</span>
              </div>
            </>
          )}
        </div>
      </div>

      {fileRejections.length > 0 && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600">
            {fileRejections[0].errors[0].code === 'file-too-large'
              ? 'File is too large. Maximum size is 5MB.'
              : 'Invalid file type. Please upload a PDF or DOCX file.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default FileUploader;
