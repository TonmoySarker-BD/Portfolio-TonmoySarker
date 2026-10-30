import Image from "next/image";
import Link from "next/link";
import { Camera } from "lucide-react";

type PhotoProps = {
  photos: {
    id: string;
    title: string;
    slug: string;
    alt: string;
    imageUrl: string;
    width: number | null;
    height: number | null;
  }[];
};

export function PhotoGrid({ photos }: PhotoProps) {
  if (!photos || photos.length === 0) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {photos.map((photo) => (
        <Link
          key={photo.id}
          href={`/photos/${photo.slug}`}
          className="group block relative aspect-[4/3] rounded-2xl overflow-hidden bg-white/90 dark:bg-[#0b0e18] border border-slate-200/90 dark:border-white/15 hover:border-violet-500/50 dark:hover:border-violet-400/50 shadow-xs hover:shadow-md transition-all duration-300 hover:-translate-y-1"
        >
          <Image
            src={photo.imageUrl}
            alt={photo.alt || photo.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5">
            <div className="flex items-center gap-2 text-white/80 text-xs mb-1">
              <Camera size={14} />
              <span>Photography</span>
            </div>
            <h3 className="text-white text-base font-semibold translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
              {photo.title}
            </h3>
          </div>
        </Link>
      ))}
    </div>
  );
}
