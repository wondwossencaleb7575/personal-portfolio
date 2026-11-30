import Image from "next/image";
import { PlaceholderChip } from "@/components/content/Editable";
import { Reveal } from "@/components/motion/Reveal";
import { teachingGallery, type GalleryPhoto } from "@/data/gallery";
import { isPlaceholder, SHOW_PLACEHOLDERS } from "@/data/site";

/**
 * Eagle Labs Academy in the classroom: Caleb's teaching statement and the
 * real photos from his Python sessions (data/gallery.ts). Two columns from
 * tablets up, one on phones; every photo keeps the same 4:3 frame so the
 * set reads as one series. Empty slots are only drawn while
 * SHOW_PLACEHOLDERS is on, so the public site never shows an empty frame.
 */
export function TeachingGallery() {
  const photos = teachingGallery.photos.filter((photo) => SHOW_PLACEHOLDERS || !isPlaceholder(photo));
  if (photos.length === 0) return null;

  return (
    <section aria-labelledby="teaching-gallery-title" className="mt-28 md:mt-40">
      <Reveal variant="stagger" className="grid gap-6 md:grid-cols-12 md:items-end">
        <div className="md:col-span-5">
          <p className="label text-accent-soft">{teachingGallery.label}</p>
          <h3 id="teaching-gallery-title" className="mt-3 font-display text-headline">
            {teachingGallery.title}
          </h3>
        </div>
        <figure className="border-l border-accent pl-5 md:col-span-6 md:col-start-7">
          <blockquote className="text-lead text-text">
            <p>&ldquo;{teachingGallery.intro}&rdquo;</p>
          </blockquote>
          <figcaption className="label mt-3">— Caleb</figcaption>
        </figure>
      </Reveal>

      <Reveal as="ul" variant="stagger" className="mt-12 grid gap-8 md:grid-cols-2 md:gap-6">
        {photos.map((photo, i) =>
          isPlaceholder(photo) ? (
            <li key={`slot-${i}`} className="flex aspect-4/3 items-center justify-center border border-dashed border-line-strong p-4">
              <PlaceholderChip hint={photo.hint} />
            </li>
          ) : (
            <GalleryItem key={photo.src} photo={photo} />
          ),
        )}
      </Reveal>
    </section>
  );
}

function GalleryItem({ photo }: { photo: GalleryPhoto }) {
  return (
    <li>
      <figure className="grid gap-3">
        <div className="relative aspect-4/3 overflow-hidden rounded-md bg-surface ring-1 ring-line">
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="(min-width: 768px) 45vw, 92vw"
            className="object-cover transition-transform duration-1000 ease-out-expo hover:scale-[1.03]"
          />
        </div>
        <figcaption className="flex flex-col gap-1">
          <span className="label text-accent-soft">{photo.kind}</span>
          <span className="text-sm text-muted">{photo.caption}</span>
        </figcaption>
      </figure>
    </li>
  );
}
