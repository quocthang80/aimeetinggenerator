
import React from 'react';

const Header: React.FC = () => {
    return (
        <header className="text-center mb-6">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Trình Tạo Biên Bản Họp AI</h1>
            <p className="text-gray-600 mt-2">Tải lên file báo cáo/kế hoạch (.docx) để AI tự động tạo biên bản họp.</p>
        </header>
    );
};

export default Header;
