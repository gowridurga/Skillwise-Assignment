import React, { useRef } from 'react';

const ImportExport = ({ onImport, onExport }) => {
  const fileInputRef = useRef(null);

  const handleImportClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      onImport(file);
      // Reset input so same file can be selected again
      e.target.value = '';
    }
  };

  return (
    <div className="import-export-container">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
      
      {/* Import Button */}
      <button 
        className="btn btn-primary"
        onClick={handleImportClick}
      >
        📥 Import CSV
      </button>
      
      {/* Export Button */}
      <button 
        className="btn btn-secondary"
        onClick={onExport}
      >
        📤 Export CSV
      </button>
    </div>
  );
};

export default ImportExport;