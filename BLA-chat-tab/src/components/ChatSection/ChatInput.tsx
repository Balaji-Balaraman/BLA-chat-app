import React, { useRef, useState } from "react";
import { FileUploadError } from "../ErrorStates";
import "./ChatSection.css";

interface ChatInputProps {
  input: string;
  setInput: React.Dispatch<React.SetStateAction<string>>;
  handleSend: (text: string, files: File[]) => void;
}

const ChatInput: React.FC<ChatInputProps> = ({
  input,
  setInput,
  handleSend,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);

  // Auto-clear file error after 5 seconds
  React.useEffect(() => {
    if (fileError) {
      const timer = setTimeout(() => {
        setFileError(null);
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [fileError]);

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    let emlFile: File | null = null;
    const pdfFiles: File[] = [];

    for (const file of files) {
      // Check for duplicates first
      const isDuplicate = uploadedFiles.some(
        (f) => f.name === file.name && f.size === file.size
      );

      if (isDuplicate) {
        setFileError(`"${file.name}" has already been uploaded.`);
        return;
      }

      // Handle EML files
      if (file.name.toLowerCase().endsWith(".eml")) {
        // Check if we already have an EML file
        if (uploadedFiles.some((f) => f.name.endsWith(".eml"))) {
          setFileError("Only one .eml file is allowed.");
          return;
        }

        // Check file size
        if (file.size >= 5 * 1024 * 1024) {
          const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
          setFileError(
            `EML file size exceeds the maximum allowed size. Allowed maximum file size is 5MB. Your file size: ${sizeInMB}MB`
          );
          return;
        }

        emlFile = file;
        continue;
      }

      // Handle PDF files
      if (file.name.toLowerCase().endsWith(".pdf")) {
        // Check file size
        if (file.size >= 5 * 1024 * 1024) {
          const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
          setFileError(
            `PDF file size exceeds the maximum allowed size. Allowed maximum file size is 5MB. Your file size: ${sizeInMB}MB`
          );
          return;
        }

        // Check PDF count limit
        if (
          uploadedFiles.filter((f) => f.name.endsWith(".pdf")).length +
            pdfFiles.length >=
          3
        ) {
          setFileError("Maximum of 3 PDF files allowed.");
          return;
        }

        pdfFiles.push(file);
        continue;
      }

      // Unsupported file type
      setFileError("Only .eml and .pdf files are allowed.");
      return;
    }

    setFileError(null);
    setUploadedFiles((prev) => [
      ...prev,
      ...[...(emlFile ? [emlFile] : []), ...pdfFiles],
    ]);
    e.target.value = "";
  };

  const handleRemoveFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
    setFileError(null);
  };

  const handleSendWithFiles = () => {
    const hasInput = input.trim() !== "";
    const hasFiles = uploadedFiles.length > 0;

    // Only validate .eml presence if user is uploading files
    if (hasFiles) {
      const hasEML = uploadedFiles.some((file) =>
        file.name.toLowerCase().endsWith(".eml")
      );

      if (!hasEML) {
        setFileError("At least one .eml file must be uploaded.");
        return;
      }
    }

    if (!hasInput && !hasFiles) return;

    handleSend(input.trim(), uploadedFiles);
    setInput("");
    setUploadedFiles([]);
    setFileError(null);
  };

  return (
    <div className="chat-input-footer">
      <div
        className={`chat-textarea-wrapper ${
          uploadedFiles.length > 0 ? "has-files" : ""
        }`}
      >
        <textarea
          className="chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSendWithFiles();
            }
          }}
          placeholder="Lets estimate a new bid today"
          rows={2}
        />
        {uploadedFiles.length > 0 && (
          <div className="file-attachment-chips">
            {uploadedFiles.map((file, index) => {
              const fileExtension = file.name.split(".").pop()?.toLowerCase();
              const isPDF = fileExtension === "pdf";
              const isEML = fileExtension === "eml";

              return (
                <div key={index} className="file-chip">
                  <div className="file-chip-icon">
                    {isPDF && (
                      <div className="file-type-icon pdf-icon">
                        <span>PDF</span>
                      </div>
                    )}
                    {isEML && (
                      <div className="file-type-icon eml-icon">
                        <span>EML</span>
                      </div>
                    )}
                  </div>
                  <div className="file-chip-name">{file.name}</div>
                  <div className="file-chip-menu">
                    <button
                      className="file-menu-button"
                      onClick={() => handleRemoveFile(index)}
                      title="Remove file"
                    >
                      ×
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <div className="textarea-actions">
          <button
            className="icon-button"
            title="Upload file"
            onClick={triggerFileSelect}
          >
            <img
              src="attach-icon.svg"
              alt="New chat"
              className="new-chat-icon"
              width={20}
              height={20}
            />
          </button>
          <button className="divider-button" title="divider">
            <img
              src="divider.svg"
              alt="New chat"
              className="divider-icon"
              width={20}
              height={20}
            />
          </button>
          <button
            className="icon-button"
            title="Send"
            onClick={handleSendWithFiles}
            disabled={!input.trim() && uploadedFiles.length === 0}
          >
            <img
              src="send-icon.svg"
              alt="New chat"
              className="new-chat-icon"
              width={20}
              height={20}
            />
          </button>
        </div>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        multiple
        accept=".eml,.pdf"
        style={{ display: "none" }}
      />

      {fileError && (
        <FileUploadError errorType="size" customMessage={fileError} />
      )}
    </div>
  );
};

export default ChatInput;
