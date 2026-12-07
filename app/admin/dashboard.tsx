
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Gallery = {
  id: string;
  name: string;
  share_token: string;
  created_at: string;
  expires_at: string;
};

export default function AdminDashboard() {
  const [galleries, setGalleries] = useState<Gallery[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadGalleries() {
    setError("");

    try {
      const response = await fetch("/api/admin/galleries");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not load galleries.");
      }

      setGalleries(data.galleries || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadGalleries();
  }, []);

  async function createGallery(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim()) return;

    setCreating(true);

    try {
      const response = await fetch("/api/admin/galleries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not create gallery.");
      }

      setName("");
      setSuccess("Gallery created successfully.");
      await loadGalleries();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setCreating(false);
    }
  }

  async function copyToken(token: string) {
    try {
      await navigator.clipboard.writeText(token);
      setSuccess("Gallery code copied.");
    } catch {
      setError("Could not copy the gallery code.");
    }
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
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        <p
          style={{
            opacity: 0.65,
            letterSpacing: "0.16em",
            fontSize: "12px",
          }}
        >
          YOUR INSTRUCTOR
        </p>

        <h1 style={{ fontSize: "32px", marginTop: "10px" }}>
          Gallery dashboard
        </h1>

        <p style={{ opacity: 0.7, marginTop: "8px" }}>
          Create and manage your guest galleries.
        </p>

        <section
          style={{
            marginTop: "32px",
            padding: "24px",
            borderRadius: "16px",
            background: "rgba(255,255,255,0.07)",
            border: "1px solid rgba(255,255,255,0.12)",
          }}
        >
          <h2 style={{ fontSize: "20px", marginBottom: "16px" }}>
            Create a new gallery
          </h2>

          <form
            onSubmit={createGallery}
            style={{
              display: "flex",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Smith Family - 2 December"
              maxLength={100}
              required
              style={{
                flex: "1",
                minWidth: "220px",
                padding: "14px",
                borderRadius: "10px",
                border: "1px solid rgba(255,255,255,0.2)",
                background: "rgba(255,255,255,0.08)",
                color: "#f7f1e8",
                fontSize: "15px",
              }}
            />

            <button
              type="submit"
              disabled={creating}
              style={{
                padding: "14px 22px",
                borderRadius: "10px",
                border: "none",
                background: "#e8d6bd",
                color: "#211d25",
                fontWeight: 600,
                cursor: creating ? "wait" : "pointer",
              }}
            >
              {creating ? "Creating..." : "Create gallery"}
            </button>
          </form>

          {error && (
            <p style={{ color: "#ffaaa5", marginTop: "16px" }}>
              {error}
            </p>
          )}

          {success && (
            <p style={{ color: "#b9dfb9", marginTop: "16px" }}>
              {success}
            </p>
          )}
        </section>

        <section style={{ marginTop: "36px" }}>
          <h2 style={{ fontSize: "22px", marginBottom: "18px" }}>
            Your guest galleries
          </h2>

          {loading ? (
            <p style={{ opacity: 0.7 }}>Loading galleries...</p>
          ) : galleries.length === 0 ? (
            <p style={{ opacity: 0.7 }}>
              No galleries yet. Create your first one above.
            </p>
          ) : (
            <div style={{ display: "grid", gap: "14px" }}>
              {galleries.map((gallery) => (
                <div
                  key={gallery.id}
                  style={{
                    padding: "20px",
                    borderRadius: "14px",
                    background: "rgba(255,255,255,0.07)",
                    border: "1px solid rgba(255,255,255,0.12)",
                  }}
                >
                  <h3 style={{ fontSize: "18px" }}>
                    {gallery.name}
                  </h3>

                  <p
                    style={{
                      opacity: 0.65,
                      fontSize: "13px",
                      marginTop: "8px",
                    }}
                  >
                    Expires:{" "}
                    {new Date(gallery.expires_at).toLocaleString()}
                  </p>

                  <div
                    style={{
                      display: "flex",
                      gap: "10px",
                      flexWrap: "wrap",
                      marginTop: "16px",
                    }}
                  >
                    <Link
                      href={`/admin/galleries/${gallery.id}`}
                      style={{
                        padding: "10px 16px",
                        borderRadius: "8px",
                        background: "#e8d6bd",
                        color: "#211d25",
                        textDecoration: "none",
                        fontWeight: 600,
                      }}
                    >
                      Open gallery
                    </Link>

                    <button
                      type="button"
                      onClick={() => copyToken(gallery.share_token)}
                      style={{
                        padding: "10px 13px",
                        borderRadius: "8px",
                        border: "1px solid rgba(255,255,255,0.2)",
                        background: "transparent",
                        color: "#f7f1e8",
                        cursor: "pointer",
                      }}
                    >
                      Copy gallery code
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <form
          action="/api/admin/logout"
          method="POST"
          style={{ marginTop: "36px" }}
        >
          <button
            type="submit"
            style={{
              padding: "12px 18px",
              borderRadius: "10px",
              border: "1px solid rgba(255,255,255,0.2)",
              background: "transparent",
              color: "#f7f1e8",
              cursor: "pointer",
            }}
          >
            Log out
          </button>
        </form>
      </div>
    </main>
  );
}
