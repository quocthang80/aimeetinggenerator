
import React from 'react';

const Spinner: React.FC = () => {
    return (
        <div className="flex justify-center items-center my-4">
             <style>{`
                .spinner {
                    border: 4px solid rgba(0, 0, 0, 0.1);
                    width: 36px;
                    height: 36px;
                    border-radius: 50%;
                    border-left-color: #09f;
                    animation: spin 1s ease infinite;
                }
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            `}</style>
            <div className="spinner"></div>
            <p className="text-gray-600 ml-3">AI đang phân tích và tạo biên bản, vui lòng chờ...</p>
        </div>
    );
};

export default Spinner;
