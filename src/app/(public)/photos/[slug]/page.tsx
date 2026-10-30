import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPhotoBySlug } from "@/actions/photos";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await getPhotoBySlug(slug);
  
  if (!result.success || !result.data) {
    return { title: "Photo Not Found" };
  }

  const photo = result.data;

  return {
    title: `${photo.title} | Tonmoy Sarker Photography`,
    description: photo.description || `Photo: ${photo.title}`,
  };
}

export default async function PhotoDetailPage({ params }: Props) {
  const { slug } = await params;
  const result = await getPhotoBySlug(slug);

  if (!result.success || !result.data) {
    notFound();
  }
  
  const photo = result.data;

  const imageObjectSchema = {
    "@context": "https://schema.org",
    "@type": "ImageObject",
    "name": photo.title,
    "description": photo.description || photo.alt,
    "contentUrl": photo.imageUrl,
    "author": {
      "@type": "Person",
      "name": "Tonmoy Sarker"
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(imageObjectSchema) }}
      />
      <div className="pt-24 pb-20 min-h-[90vh]">
        <div className="container px-4 md:px-6 max-w-6xl mx-auto">
          <Link 
            href="/photos" 
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-8"
          >
            <ArrowLeft size={16} />
            Back to Gallery
          </Link>
          
          <div className="bg-card dark:bg-[#0b0e18] border border-border dark:border-white/15 hover:border-primary/40 dark:hover:border-violet-400/50 rounded-3xl overflow-hidden shadow-sm transition-colors">
            <div className="relative w-full aspect-[4/3] md:aspect-[16/9] bg-muted dark:bg-[#0a0d18]">
              <Image
                src={photo.imageUrl}
                alt={photo.alt}
                fill
                className="object-contain"
                priority
                sizes="(max-width: 1200px) 100vw, 1200px"
              />
            </div>
            
            <div className="p-6 md:p-8 md:flex md:justify-between md:items-start gap-8">
              <div className="space-y-4 flex-1">
                <h1 className="text-3xl font-bold">{photo.title}</h1>
                {photo.description && (
                  <p className="text-lg text-muted-foreground">{photo.description}</p>
                )}
              </div>
              
              {(photo.tags as string[] || []).length > 0 && (
                <div className="mt-6 md:mt-0 md:w-64 shrink-0">
                  <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {(photo.tags as string[] || []).map((tag: string) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 bg-secondary dark:bg-[#0a0d18] text-secondary-foreground border border-transparent dark:border-white/15 rounded-lg text-xs font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
