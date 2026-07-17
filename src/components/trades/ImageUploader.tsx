
import { useState, useRef, useCallback } from "react";

export interface UploadedFile {
  file: File;
  preview: string;
  type: "gift_card" | "receipt";
}

interface ImageUploaderProps {
  files: UploadedFile[];
  onChange: (files: UploadedFile[]) => void;
  maxFiles?: number;
  disabled?: boolean;
}

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export function ImageUploader({
  files,
  onChange,
  maxFiles = 6,
  disabled = false,
}: ImageUploaderProps) {
  const [dragOver, setDragOver] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const giftCardInputRef = useRef<HTMLInputElement>(null);
  const receiptInputRef = useRef<HTMLInputElement>(null);

  const validateAndAdd = useCallback(
    (incomingFiles: FileList | File[], type: "gift_card" | "receipt") => {
      const newErrors: string[] = [];
      const toAdd: UploadedFile[] = [];
      const currentCount = files.length;

      Array.from(incomingFiles).forEach((file) => {
        if (!ALLOWED_TYPES.includes(file.type)) {
          newErrors.push(`"${file.name}" is not a supported image format.`);
          return;
        }
        if (file.size > MAX_FILE_SIZE) {
          newErrors.push(`"${file.name}" exceeds the 10 MB size limit.`);
          return;
        }
        if (currentCount + toAdd.length >= maxFiles) {
          newErrors.push(`Maximum of ${maxFiles} images allowed.`);
          return;
        }
        toAdd.push({
          file,
          preview: URL.createObjectURL(file),
          type,
        });
      });

      setErrors(newErrors);
      if (toAdd.length > 0) {
        onChange([...files, ...toAdd]);
      }
    },
    [files, maxFiles, onChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDragOver(false);
      if (disabled) return;
      validateAndAdd(e.dataTransfer.files, "gift_card");
    },
    [disabled, validateAndAdd]
  );

  const handleRemove = useCallback(
    (index: number) => {
      const updated = files.filter((_, i) => i !== index);
      URL.revokeObjectURL(files[index].preview);
      onChange(updated);
      setErrors([]);
    },
    [files, onChange]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>, type: "gift_card" | "receipt") => {
      if (e.target.files && e.target.files.length > 0) {
        validateAndAdd(e.target.files, type);
        e.target.value = "";
      }
    },
    [validateAndAdd]
  );

  const giftCardFiles = files.filter((f) => f.type === "gift_card");
  const receiptFiles = files.filter((f) => f.type === "receipt");

  return (
    <div className="space-y-5">
      {/* Drop Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); if (!disabled) setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`relative rounded-xl border-2 border-dashed transition-all duration-200 p-6 text-center ${
          dragOver
            ? "border-[#0F4C81] bg-[#0F4C81]/5 dark:bg-[#0F4C81]/10"
            : "border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50"
        } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
        onClick={() => { if (!disabled) giftCardInputRef.current?.click(); }}
      >
        <div className="flex flex-col items-center gap-3">
          <div className={`h-12 w-12 rounded-xl flex items-center justify-center transition-colors ${
            dragOver ? "bg-[#0F4C81]/10" : "bg-gray-100 dark:bg-gray-700"
          }`}>
            <svg
              className={`h-6 w-6 transition-colors ${dragOver ? "text-[#0F4C81]" : "text-gray-400"}`}
              fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
              {dragOver ? "Drop images here" : "Upload Gift Card Images"}
            </p>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Drag & drop or click to browse · JPEG, PNG, WebP, GIF · Max 10 MB each
            </p>
            <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
              Up to {maxFiles} images total · {files.length}/{maxFiles} uploaded
            </p>
          </div>
        </div>

        <input
          ref={giftCardInputRef}
          type="file"
          multiple
          accept={ALLOWED_TYPES.join(",")}
          className="hidden"
          onChange={(e) => handleFileInput(e, "gift_card")}
          disabled={disabled}
        />
      </div>

      {/* Errors */}
      {errors.length > 0 && (
        <div className="rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3 space-y-1">
          {errors.map((err, i) => (
            <p key={i} className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1.5">
              <svg className="h-3.5 w-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
              {err}
            </p>
          ))}
        </div>
      )}

      {/* Gift Card Previews */}
      {giftCardFiles.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-3">
            Gift Card Images ({giftCardFiles.length})
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {giftCardFiles.map((f, idx) => {
              const globalIdx = files.indexOf(f);
              return (
                <div key={idx} className="relative group rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 aspect-video bg-gray-100 dark:bg-gray-800">
                  <img
                    src={f.preview}
                    alt={`Gift card ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-200 flex items-center justify-center">
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); handleRemove(globalIdx); }}
                      disabled={disabled}
                      className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 rounded-full bg-red-500 text-white flex items-center justify-center shadow-lg hover:bg-red-600"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  <span className="absolute bottom-1.5 left-1.5 text-xs font-semibold bg-black/60 text-white px-1.5 py-0.5 rounded-md">
                    {(f.file.size / 1024).toFixed(0)} KB
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Receipt Upload */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            Receipt <span className="text-gray-400 font-normal text-xs">(optional)</span>
          </p>
          {receiptFiles.length === 0 && (
            <button
              type="button"
              disabled={disabled || files.length >= maxFiles}
              onClick={() => receiptInputRef.current?.click()}
              className="text-xs font-semibold text-[#0F4C81] dark:text-blue-400 hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
            >
              + Add Receipt
            </button>
          )}
        </div>

        <input
          ref={receiptInputRef}
          type="file"
          accept={ALLOWED_TYPES.join(",")}
          className="hidden"
          onChange={(e) => handleFileInput(e, "receipt")}
          disabled={disabled}
        />

        {receiptFiles.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {receiptFiles.map((f, idx) => {
              const globalIdx = files.indexOf(f);
              return (
                <div key={idx} className="relative group rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 aspect-video bg-gray-100 dark:bg-gray-800">
                  <img
                    src={f.preview}
                    alt={`Receipt ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-200 flex items-center justify-center">
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); handleRemove(globalIdx); }}
                      disabled={disabled}
                      className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 rounded-full bg-red-500 text-white flex items-center justify-center shadow-lg hover:bg-red-600"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  <span className="absolute bottom-1.5 left-1.5 text-xs font-semibold bg-amber-500/90 text-white px-1.5 py-0.5 rounded-md">
                    Receipt
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {receiptFiles.length === 0 && (
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
            Attaching a receipt can speed up verification.
          </p>
        )}
      </div>
    </div>
  );
}
  