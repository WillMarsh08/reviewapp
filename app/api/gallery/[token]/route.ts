
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

const BUCKET_NAME = "guestPhotos";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await context.params;

    const { data: gallery, error: galleryError } = await supabaseAdmin
      .from("galleries")
      .select("id, name, expires_at")
      .eq("share_token", token)
      .single();

    if (galleryError || !gallery) {
      return NextResponse.json(
        { error: "Gallery not found." },
        { status: 404 }
      );
    }

    if (new Date(gallery.expires_at).getTime() <= Date.now()) {
      return NextResponse.json(
        { error: "This gallery has expired." },
        { status: 410 }
      );
    }

    const { data: media, error: mediaError } = await supabaseAdmin
      .from("gallery_media")
      .select("id, file_name, content_type, size_bytes, storage_path")
      .eq("gallery_id", gallery.id)
      .order("created_at", { ascending: true });

    if (mediaError) {
      console.error("Guest gallery media error:", mediaError);

      return NextResponse.json(
        { error: "Could not load gallery photos." },
        { status: 500 }
      );
    }

    const mediaWithUrls = await Promise.all(
      (media || []).map(async (item) => {
        const { data, error } = await supabaseAdmin.storage
          .from(BUCKET_NAME)
          .createSignedUrl(item.storage_path, 3600, {
            download: item.file_name,
          });

        if (error) {
          console.error("Guest media URL error:", error);
        }

        return {
          id: item.id,
          file_name: item.file_name,
          content_type: item.content_type,
          size_bytes: item.size_bytes,
          url: data?.signedUrl || null,
        };
      })
    );

    return NextResponse.json({
      gallery: {
        name: gallery.name,
        expires_at: gallery.expires_at,
      },
      media: mediaWithUrls,
    });
  } catch (error) {
    console.error("Guest gallery API error:", error);

    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}
