import React, { useRef, useState, useEffect } from 'react';
import { predictComposition } from '../api';

const CameraComponent = ({ onPrediction }) => {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [isStreaming, setIsStreaming] = useState(false);
    const [error, setError] = useState(null);

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                setIsStreaming(true);
                setError(null);
            }
        } catch (err) {
            console.error("Error accessing camera:", err);
            setError("Could not access camera. Please ensure you have granted permission.");
        }
    };

    const stopCamera = () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const tracks = videoRef.current.srcObject.getTracks();
            tracks.forEach(track => track.stop());
            videoRef.current.srcObject = null;
            setIsStreaming(false);
        }
    };

    const captureImage = async () => {
        if (videoRef.current && canvasRef.current) {
            const context = canvasRef.current.getContext('2d');
            canvasRef.current.width = videoRef.current.videoWidth;
            canvasRef.current.height = videoRef.current.videoHeight;
            context.drawImage(videoRef.current, 0, 0);

            canvasRef.current.toBlob(async (blob) => {
                if (blob) {
                    // Create a file from the blob
                    const file = new File([blob], "capture.jpg", { type: "image/jpeg" });
                    try {
                        const result = await predictComposition(file);
                        onPrediction(result);
                    } catch (err) {
                        setError("Failed to predict composition.");
                    }
                }
            }, 'image/jpeg');
        }
    };

    useEffect(() => {
        return () => {
            stopCamera();
        };
    }, []);

    return (
        <div className="flex flex-col items-center gap-4 p-4 border rounded-lg shadow-md bg-white">
            <h2 className="text-xl font-semibold">Camera Capture</h2>
            {error && <p className="text-red-500">{error}</p>}

            <div className="relative w-full max-w-md aspect-video bg-gray-200 rounded-lg overflow-hidden">
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className={`w-full h-full object-cover ${!isStreaming ? 'hidden' : ''}`}
                />
                {!isStreaming && (
                    <div className="flex items-center justify-center h-full text-gray-500">
                        Camera is off
                    </div>
                )}
                <canvas ref={canvasRef} className="hidden" />
            </div>

            <div className="flex gap-2">
                {!isStreaming ? (
                    <button
                        onClick={startCamera}
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                    >
                        Start Camera
                    </button>
                ) : (
                    <>
                        <button
                            onClick={captureImage}
                            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition"
                        >
                            Capture & Analyze
                        </button>
                        <button
                            onClick={stopCamera}
                            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
                        >
                            Stop Camera
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

export default CameraComponent;
