import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';

const isConfigured = Boolean(
  env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET
);

if (isConfigured) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true
  });
}

export async function uploadPrivateDocument({ buffer, originalName, mimeType, studentId }) {
  if (!isConfigured) {
    const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, '_');
    const publicId = `private/students/${studentId}/${Date.now()}-${safeName}`;
    return {
      publicId,
      url: `private://cloudinary-unconfigured/${publicId}`,
      isPrivate: true
    };
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `bloomiq/students/${studentId}`,
        resource_type: mimeType === 'application/pdf' ? 'raw' : 'image',
        type: 'authenticated',
        use_filename: true,
        unique_filename: true
      },
      (error, result) => {
        if (error) return reject(error);
        return resolve({
          publicId: result.public_id,
          url: result.secure_url,
          isPrivate: true
        });
      }
    );
    stream.end(buffer);
  });
}

export function getSignedDocumentUrl(publicId, mimeType = 'application/pdf') {
  if (!isConfigured) {
    return `private://local-preview/${publicId}`;
  }

  const expiresAt = Math.floor(Date.now() / 1000) + 300; // 5-minute signed URL
  return cloudinary.url(publicId, {
    resource_type: mimeType === 'application/pdf' ? 'raw' : 'image',
    type: 'authenticated',
    sign_url: true,
    expires_at: expiresAt,
    secure: true
  });
}
