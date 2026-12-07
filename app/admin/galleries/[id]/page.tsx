
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Gallery = {
  id: string;
  name: string;
  expires_at: string;
};

type Media = {
  id: string;
  file_name: string;
  content_type: string;
  size_bytes: number;
  url: string | null;
  created_at: string;
};

export default function GalleryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [galleryId, setGalleryId] = useState("");
  const [gallery, setGallery] = useState<Gallery | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [media, setMedia] = useState<Media[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    params.then(({ id }) => {
      if (!cancelled) {
        setGalleryId(id);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [params]);

  useEffect(() => {
    if (!galleryId) return;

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

        const mediaResponse = await fetch(
          `/api/admin/galleries/${galleryId}/media`
        );
        const mediaData = await mediaResponse.json();

        if (!mediaResponse.ok) {
          throw new Error(mediaData.error || "Could not load media.");
        }

        if (!cancelled) {
          setMedia(mediaData.media || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Something went wrong."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    let cancelled = false;
    loadGallery();

    return () => {
      cancelled = true;
    };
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
    setFiles([]);

    if (successfulUploads > 0) {
      setMessage(`${successfulUploads} file(s) uploaded successfully.`);

      try {
        const response = await fetch(
          `/api/admin/galleries/${galleryId}/media`
        );
        const data = await response.json();

        if (response.ok) {
          setMedia(data.media || []);
        }
      } catch {
        setError("Files uploaded, but the gallery preview could not refresh.");
      }
    }

    if (failedFiles.length > 0) {
      setError(`Could not upload: ${failedFiles.join(", ")}`);
    }

    const galleryResponse = await fetch("/api/admin/galleries");
    const galleryData = await galleryResponse.json();

    if (galleryResponse.ok) {
      const updatedGallery = galleryData.galleries.find(
        (item: Gallery) => item.id === galleryId
      );

      if (updatedGallery) {
        setGallery(updatedGallery);
      }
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
      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
        <Link href="/admin" style={{ color: "#e8d6bd", textDecoration: "none" }}>
          ← Back to dashboard
        </Link>

        <p style={{ opacity: 0.65, letterSpacing: "0.16em", fontSize: "12px", marginTop: "36px" }}>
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

        {error && (
          <p style={{ color: "#ffaaa5", marginTop: "18px" }}>{error}</p>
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
            Select multiple images or videos. Each file must be under 50 MB.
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

          {files.map((file, index) => (
            <p key={`${file.name}-${index}`} style={{ fontSize: "13px", opacity: 0.7, marginTop: "8px" }}>
              {file.name} — {(file.size / (1024 * 1024)).toFixed(1)} MB
            </p>
          ))}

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
            <p style={{ color: "#b9dfb9", marginTop: "18px" }}>{message}</p>
          )}
        </section>

        <section style={{ marginTop: "40px" }}>
          <h2 style={{ fontSize: "23px", marginBottom: "20px" }}>
            Gallery media ({media.length})
          </h2>

          {media.length === 0 ? (
            <p style={{ opacity: 0.65 }}>No photos or videos uploaded yet.</p>
          ) : (
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
              gap: "16px",
            }}>
              {media.map((item) => (
                <div key={item.id} style={{
                  overflow: "hidden",
                  borderRadius: "12px",
                  background: "rgba(255,255,255,0.07)",
                  border: "1px solid rgba(255,255,255,0.12)",
                }}>
                  {item.url && item.content_type.startsWith("image/") && (
                    <img src={item.url} alt={item.file_name} style={{
                      width: "100%", height: "200px", objectFit: "cover", display: "block",
                    }} />
                  )}

                  {item.url && item.content_type.startsWith("video/") && (
                    <video src={item.url} controls playsInline style={{
                      width: "100%", height: "200px", objectFit: "cover", display: "block",
                    }} />
                  )}

                  <div style={{ padding: "12px" }}>
                    <p style={{ fontSize: "13px", overflowWrap: "anywhere" }}>
                      {item.file_name}
                    </p>
                    <p style={{ opacity: 0.6, fontSize: "12px", marginTop: "6px" }}>
                      {(item.size_bytes / (1024 * 1024)).toFixed(1)} MB
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
