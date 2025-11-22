import React, { useState } from 'react';
import CameraComponent from './components/CameraComponent';
import { predictComposition } from './api';

function App() {
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handlePrediction = (result) => {
    setPrediction(result);
    setLoading(false);
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setLoading(true);
    setError(null);
    setPrediction(null);

    try {
      const result = await predictComposition(file);
      handlePrediction(result);
    } catch (err) {
      setError("Failed to process file.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Fabric Composition Analyzer</h1>
          <p className="text-gray-600">Upload an image or use your camera to identify fabric material.</p>
        </header>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            <CameraComponent onPrediction={handlePrediction} />

            <div className="flex flex-col items-center gap-4 p-4 border rounded-lg shadow-md bg-white">
              <h2 className="text-xl font-semibold">Upload Image</h2>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="block w-full text-sm text-gray-500
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-full file:border-0
                  file:text-sm file:font-semibold
                  file:bg-blue-50 file:text-blue-700
                  hover:file:bg-blue-100"
              />
            </div>
          </div>

          {/* Results Section */}
          <div className="flex flex-col gap-4 p-6 border rounded-lg shadow-md bg-white h-fit">
            <h2 className="text-2xl font-semibold text-gray-800 border-b pb-2">Analysis Result</h2>

            {loading && (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            )}

            {error && (
              <div className="p-4 bg-red-50 text-red-700 rounded">
                {error}
              </div>
            )}

            {prediction && !loading && (
              <div className="space-y-4 animate-fade-in">
                <div className="p-4 bg-green-50 rounded border border-green-100">
                  <p className="text-sm text-green-600 font-medium uppercase tracking-wide">Predicted Composition</p>
                  <p className="text-3xl font-bold text-green-800 mt-1">{prediction.composition}</p>
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">Confidence Score</span>
                    <span className="text-sm font-medium text-gray-700">{(prediction.confidence * 100).toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div
                      className="bg-blue-600 h-2.5 rounded-full transition-all duration-500"
                      style={{ width: `${prediction.confidence * 100}%` }}
                    ></div>
                  </div>
                </div>

                {prediction.details && (
                  <div className="mt-4 p-3 bg-gray-50 rounded text-xs text-gray-500 border border-gray-200">
                    <p className="font-semibold mb-1">Image Analysis Metrics (ML Features):</p>
                    <div className="grid grid-cols-2 gap-2">
                      <div>Brightness: {prediction.details.brightness.toFixed(2)}</div>
                      <div>Contrast: {prediction.details.contrast.toFixed(2)}</div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {!prediction && !loading && !error && (
              <div className="text-center text-gray-400 py-8">
                <p>No analysis yet.</p>
                <p className="text-sm">Capture or upload an image to start.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
