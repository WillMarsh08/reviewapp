
import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { verifyAdminSession } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

const BUCKET_NAME = "guestPhotos";
const MAX_FILE_SIZE = 50 * 1024 * 1024;

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const isAdmin = await verifyAdminSession();

  if (!isAdmin) {
    return NextResponse.json(
      { error: "Unauthorised" },
      { status: 401 }
    );
  }

  try {
    const { id: galleryId } = await context.params;

    const { data: media, error } = await supabaseAdmin
      .from("gallery_media")
      .select("*")
      .eq("gallery_id", galleryId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Loading media error:", error);

      return NextResponse.json(
        { error: "Could not load gallery media." },
        { status: 500 }
      );
    }

    const mediaWithUrls = await Promise.all(
      (media || []).map(async (item) => {
        const { data, error: urlError } = await supabaseAdmin.storage
          .from(BUCKET_NAME)
          .createSignedUrl(item.storage_path, 3600);

        if (urlError) {
          console.error("Creating media URL error:", urlError);
        }

        return {
          ...item,
          url: data?.signedUrl || null,
        };
      })
    );

    return NextResponse.json({ media: mediaWithUrls });
  } catch (error) {
    console.error("Loading gallery media error:", error);

    return NextResponse.json(
      { error: "Something went wrong while loading media." },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const isAdmin = await verifyAdminSession();

  if (!isAdmin) {
    return NextResponse.json(
      { error: "Unauthorised" },
      { status: 401 }
    );
  }

  try {
    const { id: galleryId } = await context.params;
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No file was provided." },
        { status: 400 }
      );
    }

    if (
      !file.type.startsWith("image/") &&
      !file.type.startsWith("video/")
    ) {
      return NextResponse.json(
        { error: "Only image and video files are allowed." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Files must be smaller than 50 MB." },
        { status: 400 }
      );
    }

    const { data: gallery, error: galleryError } = await supabaseAdmin
      .from("galleries")
      .select("id")
      .eq("id", galleryId)
      .single();

    if (galleryError || !gallery) {
      return NextResponse.json(
        { error: "Gallery not found." },
        { status: 404 }
      );
    }

    const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const storagePath = `${galleryId}/${randomUUID()}-${safeFileName}`;

    const { error: uploadError } = await supabaseAdmin.storage
      .from(BUCKET_NAME)
      .upload(storagePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error("Media upload error:", uploadError);

      return NextResponse.json(
        { error: "Could not upload the file." },
        { status: 500 }
      );
    }

    const { error: mediaError } = await supabaseAdmin
      .from("gallery_media")
      .insert({
        gallery_id: galleryId,
        storage_path: storagePath,
        file_name: file.name,
        content_type: file.type,
        size_bytes: file.size,
      });

    if (mediaError) {
      await supabaseAdmin.storage
        .from(BUCKET_NAME)
        .remove([storagePath]);

      console.error("Media database error:", mediaError);

      return NextResponse.json(
        { error: "Could not save the media details." },
        { status: 500 }
      );
    }

    const now = new Date();
    const expiresAt = new Date(
      now.getTime() + 7 * 24 * 60 * 60 * 1000
    );

    const { error: updateError } = await supabaseAdmin
      .from("galleries")
      .update({
        last_upload_at: now.toISOString(),
        expires_at: expiresAt.toISOString(),
      })
      .eq("id", galleryId);

    if (updateError) {
      console.error("Gallery expiry update error:", updateError);

      return NextResponse.json(
        {
          error:
            "File uploaded, but the gallery expiry could not be updated.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true, message: "File uploaded successfully." },
      { status: 201 }
    );
  } catch (error) {
    console.error("Upload route error:", error);

    return NextResponse.json(
      { error: "Something went wrong while uploading." },
      { status: 500 }
    );
  }
}
