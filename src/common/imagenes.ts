import { BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import { mkdir, writeFile } from 'fs/promises';
import { memoryStorage } from 'multer';
import { extname, join } from 'path';

export const opcionesImagen = {
  storage: memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req: any, file: Express.Multer.File, cb: (error: Error | null, aceptar: boolean) => void) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new BadRequestException('El archivo debe ser una imagen'), false);
  },
};

export async function subirImagen(
  file: Express.Multer.File | undefined,
  carpeta: 'perfiles' | 'publicaciones',
): Promise<string | undefined> {
  if (!file) return undefined;

  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    const dir = join(process.cwd(), 'uploads', carpeta);
    await mkdir(dir, { recursive: true });
    const nombre = `${Date.now()}-${Math.round(Math.random() * 1e6)}${extname(file.originalname)}`;
    await writeFile(join(dir, nombre), file.buffer);
    return `/uploads/${carpeta}/${nombre}`;
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  return new Promise((resolve, reject) => {
    const flujo = cloudinary.uploader.upload_stream(
      { folder: `red-social/${carpeta}`, resource_type: 'image' },
      (error, resultado) => {
        if (error || !resultado) {
          reject(new InternalServerErrorException('No se pudo subir la imagen'));
          return;
        }
        resolve(resultado.secure_url);
      },
    );
    flujo.end(file.buffer);
  });
}
