import Image, { type ImageProps } from "next/image";

export function MediaImage({ src, ...props }: ImageProps & { src: string }) {
  return <Image src={src} unoptimized={!src.startsWith("/") || src.startsWith("/media/")} {...props} />;
}
