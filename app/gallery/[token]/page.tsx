
"use client";

import { useEffect, useState } from "react";

type GalleryMedia = {
  id: string;
  file_name: string;
  content_type: string;
  size_bytes: number;
  url: string | null;
};

type GalleryData = {
  name: string;
  expires_at: string;
};

export default function GuestGalleryPage() {
  const [token, setToken] = useState("");

  const [gallery, setGallery] = useState<GalleryData | null>(null);
  const [media, setMedia] = useState<GalleryMedia[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const pathParts = window.location.pathname.split("/");
    const currentToken = pathParts[pathParts.length - 1];

    setToken(currentToken);
  }, []);

  useEffect(() => {
    if (!token) return;

    async function loadGallery() {
      try {
        const response = await fetch(`/api/gallery/${token}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Could not load gallery.");
        }

        setGallery(data.gallery);
        setMedia(data.media || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    loadGallery();
  }, [token]);

  if (loading) {
    return <main style={styles.message}>Loading gallery...</main>;
  }

  if (error) {
    return <main style={styles.message}>{error}</main>;
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <h1 style={styles.title}>{gallery?.name || "Your Gallery"}</h1>
        <p style={styles.subtitle}>
          Your photos and videos from the mountain.
        </p>
      </header>

      {media.length === 0 ? (
        <p style={styles.message}>
          No photos or videos have been uploaded yet.
        </p>
      ) : (
        <section style={styles.grid}>
          {media.map((item) => (
            <div key={item.id} style={styles.mediaCard}>
              {item.url ? (
                item.content_type.startsWith("video/") ? (
                  <video
                    src={item.url}
                    controls
                    playsInline
                    style={styles.media}
                  />
                ) : (
                  <a href={item.url} target="_blank" rel="noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.url}
                      alt={item.file_name}
                      style={styles.media}
                    />
                  </a>
                )
              ) : (
                <p>Media unavailable</p>
              )}

              {item.url && (
                <a
                  href={item.url}
                  download={item.file_name}
                  style={styles.download}
                >
                  Download
                </a>
              )}
            </div>
          ))}
        </section>
      )}

      <footer style={styles.footer}>
        <p>Thanks for skiing with me!</p>
      </footer>
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    padding: "40px 20px",
    background: "#17151a",
    color: "#f7f0e7",
    fontFamily: "Arial, sans-serif",
  },
  header: {
    textAlign: "center",
    marginBottom: "40px",
  },
  title: {
    fontSize: "clamp(28px, 5vw, 42px)",
    marginBottom: "10px",
  },
  subtitle: {
    color: "#c9bdb5",
    fontSize: "16px",
  },
  message: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "30px",
    background: "#17151a",
    color: "#f7f0e7",
    fontFamily: "Arial, sans-serif",
    textAlign: "center",
  },
  grid: {
    maxWidth: "1100px",
    margin: "0 auto",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
    gap: "20px",
  },
  mediaCard: {
    background: "#29242b",
    borderRadius: "14px",
    padding: "10px",
    overflow: "hidden",
  },
  media: {
    width: "100%",
    height: "260px",
    objectFit: "cover",
    borderRadius: "9px",
    display: "block",
  },
  download: {
    display: "inline-block",
    color: "#f7f0e7",
    marginTop: "12px",
    padding: "8px 12px",
    textDecoration: "none",
    background: "#51404d",
    borderRadius: "8px",
  },
  footer: {
    textAlign: "center",
    marginTop: "60px",
    color: "#c9bdb5",
  },
};
