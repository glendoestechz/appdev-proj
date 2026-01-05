import React, { useState } from 'react';
import { Upload, CheckCircle, AlertCircle } from 'lucide-react';

function FileUploadForm({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [messageType, setMessageType] = useState(null); // 'success' or 'error'

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.name.endsWith('.csv')) {
        setFile(selectedFile);
        setMessage(null);
      } else {
        setFile(null);
        setMessage('Please select a CSV file');
        setMessageType('error');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setMessage('Please select a file first');
      setMessageType('error');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('http://localhost:5000/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(`✓ Upload successful! Inserted: ${data.inserted} rows, Failed: ${data.failed}`);
        setMessageType('success');
        setFile(null);
        // Reset file input
        document.getElementById('csvInput').value = '';
        // Call callback to refresh data
        if (onUploadSuccess) {
          onUploadSuccess();
        }
      } else {
        setMessage(`Error: ${data.error}`);
        setMessageType('error');
      }
    } catch (err) {
      setMessage(`Upload failed: ${err.message}`);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-8">
      <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
        <Upload className="w-6 h-6 mr-2 text-blue-600" />
        Upload CSV Data
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-blue-500 transition">
          <input
            type="file"
            id="csvInput"
            accept=".csv"
            onChange={handleFileChange}
            className="w-full"
            disabled={loading}
          />
          {file && <p className="text-sm text-gray-600 mt-2">Selected: {file.name}</p>}
        </div>

        <button
          type="submit"
          disabled={loading || !file}
          className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 transition"
        >
          {loading ? 'Uploading...' : 'Upload CSV'}
        </button>
      </form>

      {message && (
        <div className={`mt-4 p-4 rounded-lg flex items-center gap-2 ${
          messageType === 'success' 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          {messageType === 'success' ? (
            <CheckCircle className="w-5 h-5" />
          ) : (
            <AlertCircle className="w-5 h-5" />
          )}
          {message}
        </div>
      )}

      <div className="mt-4 text-sm text-gray-600 bg-gray-50 p-3 rounded">
        <p className="font-semibold mb-2">CSV Format Required:</p>
        <code className="block bg-white p-2 rounded border">
          food_item,month,year,inflation_rate<br/>
          Rice,January,2024,6.20<br/>
          Vegetables,February,2024,3.80
        </code>
      </div>
    </div>
  );
}

export default FileUploadForm;
