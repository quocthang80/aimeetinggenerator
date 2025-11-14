
import React from 'react';

interface ResultTextareaProps {
    value: string;
    onChange: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
}

const ResultTextarea: React.FC<ResultTextareaProps> = ({ value, onChange }) => {
    return (
        <div className="mb-6">
            <label htmlFor="minutes-output" className="block text-sm font-medium text-gray-700 mb-2">3. Kết quả (bạn có thể chỉnh sửa tại đây):</label>
            <textarea 
                id="minutes-output"
                rows={20}
                className="w-full p-4 border border-gray-300 rounded-lg shadow-inner
                           focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                           transition duration-200"
                placeholder="Nội dung biên bản sẽ xuất hiện ở đây..."
                value={value}
                onChange={onChange}
            ></textarea>
        </div>
    );
};

export default ResultTextarea;
