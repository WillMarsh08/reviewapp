
"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";

type Gallery = {
  id: string;
  name: string;
  expires_at: string;
};

function GalleryPageContent() {
  const params = useParams();
  const galleryId = params.id as string;

  const [gallery, setGallery] = useState<Gallery | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadGallery() {
      try {
        const response = await fetch("/api/admin/galleries");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Could not load gallery.");
        }

        const foundGallery = data.galleries.find(
          (item: Gallery) => item.id === galleryId
        );

        if (!foundGallery) {
          throw new Error("Gallery not found.");
        }

        setGallery(foundGallery);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    loadGallery();
  }, [galleryId]);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    setFiles(Array.from(event.target.files || []));
    setMessage("");
    setError("");
  }

  async function uploadFiles() {
    if (files.length === 0) {
      setError("Please select some photos or videos first.");
      return;
    }

    setUploading(true);
    setError("");
    setMessage("");

    let successfulUploads = 0;
    const failedFiles: string[] = [];

    for (const file of files) {
      const formData = new FormData();
      formData.append("file", file);

      try {
        const response = await fetch(
          `/api/admin/galleries/${galleryId}/media`,
          {
            method: "POST",
            body: formData,
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Upload failed.");
        }

        successfulUploads++;
      } catch {
        failedFiles.push(file.name);
      }
    }

    setUploading(false);

    if (failedFiles.length === 0) {
      setMessage(`${successfulUploads} file(s) uploaded successfully.`);
      setFiles([]);
    } else {
      setMessage(`${successfulUploads} file(s) uploaded successfully.`);
      setError(`Could not upload: ${failedFiles.join(", ")}`);
    }
  }

  if (loading) {
    return (
      <main style={{ minHeight: "100vh", padding: "40px", background: "#211d25", color: "#f7f1e8" }}>
        Loading gallery...
      </main>
    );
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: "40px 24px",
        background: "#211d25",
        color: "#f7f1e8",
      }}
    >
      <div style={{ maxWidth: "850px", margin: "0 auto" }}>
        <Link
          href="/admin"
          style={{ color: "#e8d6bd", textDecoration: "none" }}
        >
          ← Back to dashboard
        </Link>

        <p
          style={{
            opacity: 0.65,
            letterSpacing: "0.16em",
            fontSize: "12px",
            marginTop: "36px",
          }}
        >
          GUEST GALLERY
        </p>

        <h1 style={{ fontSize: "32px", marginTop: "10px" }}>
          {gallery?.name || "Gallery"}
        </h1>

        {gallery && (
          <p style={{ opacity: 0.65, marginTop: "10px" }}>
            Expires: {new Date(gallery.expires_at).toLocaleString()}
          </p>
        )}

        <section
          style={{
            marginTop: "32px",
            padding: "24px",
            borderRadius: "16px",
            background: "rgba(255,255,255,0.07)",
            border: "1px solid rgba(255,255,255,0.12)",
          }}
        >
          <h2 style={{ fontSize: "21px", marginBottom: "12px" }}>
            Upload photos and videos
          </h2>

          <p style={{ opacity: 0.7, fontSize: "14px", marginBottom: "20px" }}>
            Select multiple images or videos to add to this guest gallery.
            Each file must be under 50 MB.
          </p>

          <input
            type="file"
            accept="image/*,video/*"
            multiple
            onChange={handleFileChange}
            disabled={uploading}
            style={{
              display: "block",
              width: "100%",
              padding: "14px",
              borderRadius: "10px",
              background: "rgba(255,255,255,0.08)",
              color: "#f7f1e8",
              border: "1px solid rgba(255,255,255,0.2)",
            }}
          />

          {files.length > 0 && (
            <div style={{ marginTop: "20px" }}>
              <p style={{ marginBottom: "10px" }}>
                {files.length} file(s) selected
              </p>

              {files.map((file, index) => (
                <p
                  key={`${file.name}-${index}`}
                  style={{
                    fontSize: "13px",
                    opacity: 0.7,
                    marginTop: "6px",
                  }}
                >
                  {file.name} — {(file.size / (1024 * 1024)).toFixed(1)} MB
                </p>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={uploadFiles}
            disabled={uploading || files.length === 0}
            style={{
              marginTop: "24px",
              padding: "14px 22px",
              borderRadius: "10px",
              border: "none",
              background: "#e8d6bd",
              color: "#211d25",
              fontWeight: 600,
              cursor: uploading ? "wait" : "pointer",
              opacity: uploading || files.length === 0 ? 0.6 : 1,
            }}
          >
            {uploading ? "Uploading files..." : "Upload selected files"}
          </button>

          {message && (
            <p style={{ color: "#b9dfb9", marginTop: "18px" }}>
              {message}
            </p>
          )}

          {error && (
            <p style={{ color: "#ffaaa5", marginTop: "18px" }}>
              {error}
            </p>
          )}
        </section>
      </div>
    </main>
  );
}

export default function GalleryPage() {
  return (
    <Suspense
      fallback={
        <main style={{ minHeight: "100vh", padding: "40px", background: "#211d25", color: "#f7f1e8" }}>
          Loading gallery...
        </main>
      }
    >
      <GalleryPageContent />
    </Suspense>
  );
}
