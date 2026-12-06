"use client";

import { useEffect, useRef, useState } from "react";
import { X, GripVertical, Upload, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export type UploadedImage = {
  url: string;
  publicId: string;
  altText: string;
  sortOrder: number;
};

type ImageUploaderProps = {
  initialImages?: UploadedImage[];
  onChange: (images: UploadedImage[]) => void;
};

async function uploadToCloudinary(
  file: File,
): Promise<{ url: string; publicId: string }> {
  const timestamp = Math.round(Date.now() / 1000);
  const folder = "kosa-ki-kala/products";

  const paramsToSign = { timestamp, folder };

  const signRes = await fetch("/api/cloudinary/sign-upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ paramsToSign }),
  });

  if (!signRes.ok) throw new Error("Failed to get upload signature.");

  const { signature } = await signRes.json();

  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY!);
  formData.append("timestamp", String(timestamp));
  formData.append("folder", folder);
  formData.append("signature", signature);

  const uploadRes = await fetch(
    `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
    { method: "POST", body: formData },
  );

  if (!uploadRes.ok) throw new Error("Upload to Cloudinary failed.");

  const data = await uploadRes.json();
  return { url: data.secure_url, publicId: data.public_id };
}

export function ImageUploader({
  initialImages = [],
  onChange,
}: ImageUploaderProps) {
  const [images, setImages] = useState<UploadedImage[]>(initialImages);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dragIndex = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    onChange(images);
  }, [images, onChange]);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    const selectedFiles = Array.from(files);
    const invalidFiles = selectedFiles.filter((file) => !allowed.includes(file.type));

    if (invalidFiles.length > 0) {
      setError("Only JPG, PNG, and WebP images are allowed.");
      return;
    }

    const oversizedFile = selectedFiles.find((file) => file.size > 10 * 1024 * 1024);

    if (oversizedFile) {
      setError("Each image must be 10 MB or smaller.");
      return;
    }

    if (images.length + selectedFiles.length > 8) {
      setError("You can add up to 8 images per saree.");
      return;
    }

    setError(null);
    setUploading(true);

    try {
      const uploaded = await Promise.all(selectedFiles.map(uploadToCloudinary));
      setImages((prev) => [
        ...prev,
        ...uploaded.map((img, i) => ({
          ...img,
          altText: "",
          sortOrder: prev.length + i,
        })),
      ]);
    } catch {
      setError("One or more uploads failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  function handleDragStart(index: number) {
    dragIndex.current = index;
  }

  function handleDragOver(e: React.DragEvent, index: number) {
    e.preventDefault();
    if (dragIndex.current === null || dragIndex.current === index) return;

    setImages((prev) => {
      const updated = [...prev];
      const [moved] = updated.splice(dragIndex.current!, 1);
      updated.splice(index, 0, moved);
      dragIndex.current = index;
      return updated.map((img, i) => ({ ...img, sortOrder: i }));
    });
  }

  function handleDragEnd() {
    dragIndex.current = null;
  }

  function updateAltText(index: number, altText: string) {
    setImages((prev) =>
      prev.map((img, i) => (i === index ? { ...img, altText } : img)),
    );
  }

  function removeImage(index: number) {
    setImages((prev) =>
      prev
        .filter((_, i) => i !== index)
        .map((img, i) => ({ ...img, sortOrder: i })),
    );
  }

  return (
    <div className="space-y-4">
      {/* Upload zone */}
      <div
        className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border bg-background px-6 py-10 text-sm text-muted-foreground transition hover:border-ring hover:bg-muted/30"
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
        }}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
      >
        {uploading ? (
          <>
            <Loader2 className="h-6 w-6 animate-spin" />
            <span>Uploading…</span>
          </>
        ) : (
          <>
            <Upload className="h-6 w-6" />
            <span>
              Drop images here or{" "}
              <span className="font-medium text-foreground underline">
                browse
              </span>
            </span>
            <span className="text-xs">JPG, PNG, WebP — multiple allowed</span>
          </>
        )}
      </div>

      <input
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        multiple
        onChange={(e) => handleFiles(e.target.files)}
        ref={fileInputRef}
        type="file"
      />

      {error && <p className="text-sm text-destructive">{error}</p>}

      {/* Image list */}
      {images.length > 0 && (
        <ul className="space-y-3">
          {images.map((img, index) => (
            <li
              className="flex items-center gap-3 rounded-lg border border-border bg-card p-3"
              draggable
              key={img.publicId}
              onDragEnd={handleDragEnd}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragStart={() => handleDragStart(index)}
            >
              <GripVertical className="h-5 w-5 shrink-0 cursor-grab text-muted-foreground" />

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt={img.altText || "Product image"}
                className="h-16 w-16 shrink-0 rounded-md object-cover"
                src={img.url}
              />

              <div className="flex flex-1 flex-col gap-1">
                {index === 0 && (
                  <span className="text-xs font-medium text-primary">
                    Primary image
                  </span>
                )}
                <Input
                  aria-label={`Optional image description for ${index === 0 ? "primary photo" : `image ${index + 1}`}`}
                  className="h-8 text-xs"
                  onChange={(e) => updateAltText(index, e.target.value)}
                  placeholder="Image description (optional)"
                  value={img.altText}
                />
              </div>

              <Button
                aria-label={`Remove image ${index + 1}`}
                className="shrink-0"
                onClick={() => removeImage(index)}
                size="icon"
                type="button"
                variant="ghost"
              >
                <X className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}

      {images.length > 1 && (
        <p className="text-xs text-muted-foreground">
          Drag to reorder — first image is shown as the primary product photo.
        </p>
      )}
    </div>
  );
}
