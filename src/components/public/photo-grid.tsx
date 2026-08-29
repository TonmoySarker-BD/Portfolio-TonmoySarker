import Image from "next/image";
import Link from "next/link";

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
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
      {photos.map((photo) => (
        <Link 
          key={photo.id} 
          href={`/photos/${photo.slug}`}
          className="group block relative aspect-square md:aspect-[4/3] rounded-xl overflow-hidden bg-muted cursor-pointer"
        >
          <Image
            src={photo.imageUrl}
            alt={photo.alt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          />
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-4">
            <h3 className="text-white text-lg font-medium text-center translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
              {photo.title}
            </h3>
          </div>
        </Link>
      ))}
    </div>
  );
}
