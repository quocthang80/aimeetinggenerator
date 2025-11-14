
import React from 'react';

interface FileUploadProps {
    onFileSelect: (event: React.ChangeEvent<HTMLInputElement>) => void;
    fileName: string;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, fileName }) => {
    return (
        <div className="mb-6">
            <label htmlFor="file-upload" className="block text-sm font-medium text-gray-700 mb-2">1. Chọn file báo cáo/kế hoạch (.docx):</label>
            <input 
                id="file-upload" 
                type="file" 
                accept=".docx"
                className="block w-full text-sm text-gray-500
                          file:mr-4 file:py-2 file:px-4
                          file:rounded-lg file:border-0
                          file:text-sm file:font-semibold
                          file:bg-blue-50 file:text-blue-700
                          hover:file:bg-blue-100 cursor-pointer border rounded-lg p-2 border-gray-300"
                onChange={onFileSelect} 
            />
            {fileName && <p className="text-sm text-gray-500 mt-2">Đã chọn file: {fileName}</p>}
        </div>
    );
};

export default FileUpload;
