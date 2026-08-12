'use client';

import { useState } from 'react';
import { Loader2, CheckCircle2, AlertCircle, ImageIcon } from 'lucide-react';

export function BulkPhotoMatcher() {
    const [files, setFiles] = useState<File[]>([]);
    
    // Upgraded UI States
    const [statusMessage, setStatusMessage] = useState("");
    const [statusType, setStatusType] = useState<"idle" | "loading" | "success" | "error">("idle");
    const [progress, setProgress] = useState({ current: 0, total: 0 });
    const [uploadResults, setUploadResults] = useState<{ success: number; failed: string[] }>({ success: 0, failed: [] });

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const selectedFiles = Array.from(e.target.files);
            
            // 1. Pre-upload Validation: Ensure they are actually images
            const validFiles = selectedFiles.filter(f => f.type.startsWith('image/'));
            
            if (validFiles.length !== selectedFiles.length) {
                setStatusType("error");
                setStatusMessage(`Skipped ${selectedFiles.length - validFiles.length} non-image files. Please select valid images only.`);
            } else {
                setStatusType("idle");
                setStatusMessage("");
            }
            
            setFiles(validFiles);
            setUploadResults({ success: 0, failed: [] }); // Reset previous results
            setProgress({ current: 0, total: 0 });
        }
    };

    const handleBulkUpload = async () => {
        if (files.length === 0) {
            setStatusType("error");
            setStatusMessage("Please select valid image files first.");
            return;
        }

        setStatusType("loading");
        setStatusMessage("Generating secure upload links...");
        setProgress({ current: 0, total: files.length });
        
        let successCount = 0;
        let failedList: string[] = [];

        try {
            const fileData = files.map(file => ({ 
                name: file.name, 
                type: file.type || 'application/octet-stream' 
            }));
            
            const urlResponse = await fetch('/api/get-upload-url', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ files: fileData })
            });
            
            if (!urlResponse.ok) {
                throw new Error("Server rejected the upload request. Please check your network or server logs.");
            }
            
            const { urls } = await urlResponse.json();

            if (!urls || urls.length === 0) {
                throw new Error("Backend did not return any upload URLs.");
            }

            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const urlData = urls.find((u: { filename: string, uploadUrl: string }) => u.filename === file.name);
                
                if (!urlData) {
                    failedList.push(`${file.name} (No URL generated)`);
                    continue;
                }

                setStatusMessage(`Uploading ${file.name} (${i + 1}/${files.length})...`);
                
                // Cloudflare Upload
                const uploadResponse = await fetch(urlData.uploadUrl, {
                    method: 'PUT',
                    body: file,
                    headers: { 'Content-Type': file.type }
                });

                if (!uploadResponse.ok) {
                    failedList.push(`${file.name} (Cloudflare rejection)`);
                    continue; 
                }

                setStatusMessage(`Linking ${file.name} to database...`);
                
                const enrollmentNo = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
                
                const baseUrl = process.env.NEXT_PUBLIC_R2_DOMAIN;
                if (!baseUrl) throw new Error("NEXT_PUBLIC_R2_DOMAIN is missing in .env");
                const cleanBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
                const finalPhotoUrl = `${cleanBaseUrl}/${file.name}`; 

                // Database Update
                const dbResponse = await fetch('/api/update-student-photo', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        enrollmentNo: enrollmentNo, 
                        photoUrl: finalPhotoUrl 
                    })
                });

                if (!dbResponse.ok) {
                    failedList.push(`${file.name} (Database update failed)`);
                } else {
                    successCount++;
                }
                
                setProgress(prev => ({ ...prev, current: prev.current + 1 }));
            }

            // Final Status Resolution
            setUploadResults({ success: successCount, failed: failedList });
            
            if (failedList.length === 0) {
                setStatusType("success");
                setStatusMessage(`Success! All ${successCount} photos uploaded and linked.`);
                setFiles([]); // Clear input only on total success
            } else {
                setStatusType("error");
                setStatusMessage(`Finished with errors: ${successCount} succeeded, ${failedList.length} failed.`);
            }
            
        } catch (error: any) {
            setStatusType("error");
            setStatusMessage(`Fatal Error: ${error.message}`);
        }
    };

    return (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-start gap-3 rounded-md bg-blue-50 p-4 text-blue-800">
                <ImageIcon className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-600" />
                <p className="text-sm">
                    Select a folder or multiple images. The filename <strong>MUST</strong> match the student's enrollment number exactly (e.g., <strong>ENR12345.jpg</strong>).
                </p>
            </div>
            
            <div className="flex flex-col gap-4">
                <input 
                    type="file" 
                    accept="image/*" 
                    multiple 
                    onChange={handleFileChange} 
                    disabled={statusType === "loading"}
                    className="block w-full text-sm text-slate-500 file:mr-4 file:rounded-md file:border-0 file:bg-slate-100 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-slate-700 hover:file:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
                />
                
                <button 
                    onClick={handleBulkUpload} 
                    disabled={statusType === "loading" || files.length === 0}
                    className="flex w-fit items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400"
                >
                    {statusType === "loading" ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Processing ({progress.current}/{progress.total})
                        </>
                    ) : (
                        `Upload ${files.length > 0 ? files.length : ''} Photos`
                    )}
                </button>
            </div>
            
            {/* Dynamic Status Alert Box */}
            {statusType !== "idle" && (
                <div className={`mt-6 rounded-md border p-4 ${
                    statusType === "loading" ? "border-blue-200 bg-blue-50 text-blue-800" :
                    statusType === "success" ? "border-green-200 bg-green-50 text-green-800" :
                    "border-red-200 bg-red-50 text-red-800"
                }`}>
                    <div className="flex items-center gap-2 font-medium">
                        {statusType === "success" && <CheckCircle2 className="h-5 w-5 text-green-600" />}
                        {statusType === "error" && <AlertCircle className="h-5 w-5 text-red-600" />}
                        {statusMessage}
                    </div>

                    {statusType === "loading" && progress.total > 0 && (
                        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-blue-200/50">
                            <div 
                                className="h-full bg-blue-600 transition-all duration-300 ease-out" 
                                style={{ width: `${(progress.current / progress.total) * 100}%` }}
                            />
                        </div>
                    )}

                    {/* Error Summary List */}
                    {statusType === "error" && uploadResults.failed.length > 0 && (
                        <div className="mt-3 text-sm">
                            <p className="mb-1 font-semibold text-red-900">Failed files:</p>
                            <ul className="max-h-32 list-inside list-disc overflow-y-auto text-red-700">
                                {uploadResults.failed.map((failMsg, idx) => (
                                    <li key={idx}>{failMsg}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}