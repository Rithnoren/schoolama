"use client";

import { useId, useState, type ChangeEvent } from "react";

type ProfileImageFieldProps = {
  initialValue?: string;
  onChange: (value: string) => void;
  onLoadingChange: (isLoading: boolean) => void;
};

const maxImageSize = 2 * 1024 * 1024;

const readImageAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("The selected image could not be read."));
      }
    };
    reader.onerror = () =>
      reject(new Error("The selected image could not be read."));
    reader.readAsDataURL(file);
  });

export default function ProfileImageField({
  initialValue = "",
  onChange,
  onLoadingChange,
}: ProfileImageFieldProps) {
  const fieldId = useId();
  const [preview, setPreview] = useState(initialValue);
  const [error, setError] = useState("");
  const [isReading, setIsReading] = useState(false);

  const handleChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    setError("");
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file.");
      input.value = "";
      return;
    }
    if (file.size > maxImageSize) {
      setError("Profile images must be 2 MB or smaller.");
      input.value = "";
      return;
    }

    setIsReading(true);
    onLoadingChange(true);
    let dataUrl: string;
    try {
      dataUrl = await readImageAsDataUrl(file);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "The selected image could not be read.",
      );
      setIsReading(false);
      onLoadingChange(false);
      input.value = "";
      return;
    }

    setPreview(dataUrl);
    onChange(dataUrl);
    setIsReading(false);
    onLoadingChange(false);
    input.value = "";
  };

  return (
    <div className="grid gap-2 text-sm font-medium text-slate-700">
      <label htmlFor={fieldId}>Profile image</label>
      <div className="flex items-center gap-3">
        {preview ? (
          <span
            role="img"
            aria-label="Profile image preview"
            className="h-14 w-14 rounded-full"
            style={{
              backgroundImage: `url("${preview}")`,
              backgroundPosition: "center",
              backgroundSize: "cover",
            }}
          />
        ) : (
          <span
            aria-hidden="true"
            className="h-14 w-14 rounded-full bg-slate-100"
          />
        )}
        <input
          id={fieldId}
          type="file"
          accept="image/*"
          onChange={handleChange}
          disabled={isReading}
          aria-invalid={Boolean(error)}
          aria-describedby={`${fieldId}-help`}
          className="min-w-0 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-violet-50 file:px-3 file:py-2 file:font-semibold file:text-violet-700 hover:file:bg-violet-100"
        />
      </div>
      <span id={`${fieldId}-help`} className="text-xs font-normal text-slate-500">
        Choose an image up to 2 MB. It is kept for this session only.
      </span>
      {isReading && (
        <span role="status" className="text-xs font-normal text-slate-500">
          Loading image...
        </span>
      )}
      {error && (
        <span role="alert" className="text-xs font-normal text-red-600">
          {error}
        </span>
      )}
    </div>
  );
}
