
import React, { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import FileUpload from './components/FileUpload';
import ActionButton from './components/ActionButton';
import ResultTextarea from './components/ResultTextarea';
import Spinner from './components/Spinner';
import { generateMeetingMinutes } from './services/geminiService';
import { extractTextFromFile, createDocx } from './services/docxService';

const App: React.FC = () => {
    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [fileName, setFileName] = useState<string>('');
    const [minutesContent, setMinutesContent] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isDownloading, setIsDownloading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');
    const [areLibsReady, setAreLibsReady] = useState<boolean>(false);

    useEffect(() => {
        // Initial check in case scripts were loaded from cache before component mounted
        if ((window as any).docx && (window as any).mammoth) {
            setAreLibsReady(true);
            return;
        }

        const handleScriptsLoaded = () => {
            setAreLibsReady(true);
        };

        window.addEventListener('allScriptsLoaded', handleScriptsLoaded);

        return () => {
            window.removeEventListener('allScriptsLoaded', handleScriptsLoaded);
        };
    }, []);


    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (file.name.endsWith('.docx')) {
                setUploadedFile(file);
                setFileName(file.name);
                setMinutesContent('');
                setError('');
            } else {
                setError('Please upload a valid .docx file.');
                setUploadedFile(null);
                setFileName('');
            }
        }
    };

    const handleGenerateMinutes = useCallback(async () => {
        if (!uploadedFile) {
            setError('Please select a file first.');
            return;
        }

        setIsLoading(true);
        setError('');
        setMinutesContent('');

        try {
            const reportText = await extractTextFromFile(uploadedFile);
            if (!reportText) {
                throw new Error('Could not extract text from the file. It might be empty or corrupted.');
            }

            const generatedMinutes = await generateMeetingMinutes(reportText);
            setMinutesContent(generatedMinutes);
        } catch (err: any) {
            console.error('Error during minute generation:', err);
            setError(`An error occurred: ${err.message}`);
        } finally {
            setIsLoading(false);
        }
    }, [uploadedFile]);

    const handleDownloadTxt = () => {
        if (!minutesContent) return;
        const blob = new Blob([minutesContent], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `BienBanHop_Text_${new Date().toISOString().slice(0, 10)}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };
    
    const handleDownloadDocx = async () => {
        if (!minutesContent || !areLibsReady || isDownloading) return;
        
        setIsDownloading(true);
        setError('');
        try {
            const blob = await createDocx(minutesContent);

            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `BienBanHop_Docx_${new Date().toISOString().slice(0, 10)}.docx`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (err: any) {
            console.error("Error creating .docx file:", err);
            setError(`Failed to create .docx file: ${err.message}`);
        } finally {
            setIsDownloading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-4xl p-6 sm:p-8 rounded-xl shadow-lg">
                <Header />

                <FileUpload
                    onFileSelect={handleFileSelect}
                    fileName={fileName}
                />
                
                {error && <p className="text-sm text-red-600 text-center my-4">{error}</p>}

                <div className="mb-6 text-center">
                    <ActionButton
                        onClick={handleGenerateMinutes}
                        disabled={!uploadedFile || isLoading}
                        className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 w-full sm:w-auto mx-auto"
                    >
                        {isLoading ? (
                            <>
                                <div className="spinner !w-5 !h-5 !border-2 mr-2"></div>
                                Đang xử lý...
                            </>
                        ) : (
                            <>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38zM12 4.59L7.51 11H10v3.41L14.49 9H12V4.59z" clipRule="evenodd" />
                                </svg>
                                2. Tạo Biên Bản (AI)
                            </>
                        )}
                    </ActionButton>
                </div>

                {isLoading && <Spinner />}

                <ResultTextarea
                    value={minutesContent}
                    onChange={(e) => setMinutesContent(e.target.value)}
                />

                <div className="text-center flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
                    <ActionButton
                        onClick={handleDownloadTxt}
                        disabled={!minutesContent || isLoading || isDownloading}
                        className="bg-gray-600 hover:bg-gray-700 disabled:bg-gray-400 w-full sm:w-auto"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 2a1 1 0 000 2h8a1 1 0 100-2H6zm0 4a1 1 0 000 2h4a1 1 0 100-2H6zm0 4a1 1 0 000 2h4a1 1 0 100-2H6z" clipRule="evenodd" />
                        </svg>
                        Tải xuống file .txt
                    </ActionButton>
                    <ActionButton
                        onClick={handleDownloadDocx}
                        disabled={!minutesContent || isLoading || !areLibsReady || isDownloading}
                        className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 w-full sm:w-auto"
                        title={!areLibsReady && minutesContent ? "Đang tải thư viện, vui lòng chờ..." : "Tải xuống file .docx"}
                    >
                         {isDownloading ? (
                            <>
                                <div className="spinner !w-5 !h-5 !border-2 mr-2"></div>
                                Đang tạo file...
                            </>
                         ) : !areLibsReady && minutesContent && !isLoading ? (
                            <>
                                <div className="spinner !w-5 !h-5 !border-2 mr-2"></div>
                                Đang chuẩn bị...
                            </>
                         ) : (
                            <>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                                Tải xuống file .docx
                            </>
                         )}
                    </ActionButton>
                </div>
            </div>
        </div>
    );
};

export default App;