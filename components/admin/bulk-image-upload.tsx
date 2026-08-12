'use client';

import { useState } from 'react';

export default function BulkImageUpload() {
    const [files, setFiles] = useState<File[]>([]);
    const [statusMessage, setStatusMessage] = useState("");
    const [isUploading, setIsUploading] = useState(false);
    const [progress, setProgress] = useState({ current: 0, total: 0 });

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            // Convert FileList to Array
            setFiles(Array.from(e.target.files));
        }
    };

    const handleBulkUpload = async () => {
        if (files.length === 0) {
            setStatusMessage("Please select images first.");
            return;
        }

        setIsUploading(true);
        setStatusMessage("Generating secure upload links...");
        setProgress({ current: 0, total: files.length });

        try {
            // 1. Get the filenames to request pre-signed URLs
            const filenames = files.map(file => file.name);
            
            const urlResponse = await fetch('/api/get-upload-url', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ filenames })
            });
            
            if (!urlResponse.ok) throw new Error("Failed to get upload URLs");
            const { urls } = await urlResponse.json();

            // 2. Loop through each file to upload and sync with the database
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const urlData = urls.find((u: any) => u.filename === file.name);
                
                if (!urlData) continue;

                setStatusMessage(`Uploading ${file.name}...`);
                
                // Upload to Cloudflare R2
                const uploadResponse = await fetch(urlData.uploadUrl, {
                    method: 'PUT',
                    body: file,
                });

                if (uploadResponse.ok) {
                    setStatusMessage(`Linking ${file.name} to student database...`);
                    
                    // Extract enrollment number by removing the file extension (e.g. .jpg, .png)
                    const enrollmentNo = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
                    
                    // Construct your public Cloudflare URL (Replace with your actual custom domain or dev URL)
                    const finalPhotoUrl = `https://your-cloudflare-public-url.com/student-photos/${file.name}`;

                    // 3. Update the Neon Database
                    await fetch('/api/update-student-photo', {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ 
                            enrollmentNo: enrollmentNo, 
                            photoUrl: finalPhotoUrl 
                        })
                    });
                }
                
                setProgress(prev => ({ ...prev, current: prev.current + 1 }));
            }

            setStatusMessage("Bulk upload and database synchronization complete!");
            setFiles([]); // Clear the input
            
        } catch (error) {
            console.error("Bulk upload error:", error);
            setStatusMessage("An error occurred during the bulk upload process.");
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="rounded-lg border bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-bold text-slate-900">Bulk Student Photo Upload</h2>
            <p className="mb-4 text-sm text-slate-500">
                Ensure all image filenames exactly match the student's enrollment number (e.g., <strong>ENR12345.jpg</strong>).
            </p>
            
            <input 
                type="file" 
                accept="image/*" 
                multiple // Allows selecting multiple files or a whole folder
                onChange={handleFileChange} 
                disabled={isUploading}
                className="mb-4 block w-full text-sm text-slate-500 file:mr-4 file:rounded-full file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100"
            />
            
            <button 
                onClick={handleBulkUpload} 
                disabled={isUploading || files.length === 0}
                className={`rounded-md px-4 py-2 text-white ${
                    isUploading || files.length === 0 ? 'bg-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
                }`}
            >
                {isUploading ? 'Processing...' : `Upload ${files.length > 0 ? files.length : ''} Photos`}
            </button>
            
            {statusMessage && (
                <div className="mt-4 text-sm font-medium text-slate-700">
                    <p>{statusMessage}</p>
                    {isUploading && (
                        <p className="mt-1 text-slate-500">
                            Progress: {progress.current} / {progress.total}
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}