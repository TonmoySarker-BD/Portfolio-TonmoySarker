import { Metadata } from "next";
import { getPhotos } from "@/actions/photos";
import { PhotoGrid } from "@/components/public/photo-grid";
import { SectionHeading } from "@/components/public/section-heading";

export const metadata: Metadata = {
  title: "Photography",
  description: "A collection of my photography work.",
};

export default async function PhotosPage() {
  const result = await getPhotos();
  const photos = result.success ? result.data : [];

  const imageGallerySchema = {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    "name": "Tonmoy Sarker Photography",
    "description": "A collection of my photography work.",
    "url": "https://tonmoysarker.com/photos",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(imageGallerySchema) }}
      />
      <div className="pt-24 pb-20">
        <div className="container mx-auto px-4 md:px-6">
          <SectionHeading
            eyebrow="Visual Stories"
            title="Photography"
            subtitle="Moments captured through my lens"
          />
          
          {photos && photos.length > 0 ? (
            <PhotoGrid photos={photos} />
          ) : (
            <div className="text-center py-20 bg-muted/30 dark:bg-[#0b0e18] rounded-2xl border border-dashed border-border dark:border-white/15">
              <h3 className="text-xl font-medium text-muted-foreground">No photos found.</h3>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
