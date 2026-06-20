"use client";

import { useRef, useState } from "react";

export default function UploadDropzone({ onFiles }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  function handleFiles(fileList) {
    const files = Array.from(fileList);
    if (files.length) onFiles(files);
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        handleFiles(e.dataTransfer.files);
      }}
      onClick={() => inputRef.current?.click()}
      className={`border-2 border-dashed rounded-[10px] py-10 flex flex-col items-center justify-center text-center cursor-pointer transition-colors ${
        dragOver ? "border-ink bg-paperraised" : "border-paperline bg-paper"
      }`}
    >
      <div className="text-[28px] mb-2">📥</div>
      <div className="text-[13.5px] font-semibold mb-1">Glissez vos documents ici</div>
      <div className="text-[11.5px] text-inkfaint">PDF, JPG, PNG, WEBP — ou cliquez pour parcourir</div>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept=".pdf,.jpg,.jpeg,.png,.webp"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
}
