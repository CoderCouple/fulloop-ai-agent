import type { Attachment, TurnRequest } from "@/api/types";

export const MAX_ATTACHMENTS = 2;
export const MAX_ATTACHMENT_BYTES = 2.5 * 1024 * 1024;

export class AttachmentError extends Error {}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).replace(/^data:[^,]*,/, ""));
    reader.onerror = () => reject(reader.error ?? new Error("Couldn't read the image"));
    reader.readAsDataURL(blob);
  });
}

/** A PNG/JPEG blob → API attachment (size checked against the backend's 2.5 MB limit). */
export async function imageAttachment(blob: Blob): Promise<Attachment> {
  if (blob.size > MAX_ATTACHMENT_BYTES) throw new AttachmentError("The image is larger than 2.5 MB. Try a smaller diagram.");
  const mediaType = blob.type === "image/jpeg" ? "image/jpeg" : "image/png";
  return { type: "image", mediaType, dataBase64: await blobToBase64(blob) };
}

/** Body for POST /turn with optional attachments (at most two; empty lists are omitted). */
export function buildTurnRequest(content: string, attachments: Attachment[] = []): TurnRequest {
  if (attachments.length > MAX_ATTACHMENTS) throw new AttachmentError(`Attach at most ${MAX_ATTACHMENTS} images per message.`);
  return attachments.length ? { content, attachments } : { content };
}
