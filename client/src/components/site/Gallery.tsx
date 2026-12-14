
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, MapPin, Image as ImageIcon } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { SectionHeading } from "./SectionHeading";

const CATEGORIES = [
  { label: "All", value: "all" },
  { label: "Residential", value: "residential" },
  { label: "Commercial", value: "commercial" },
  { label: "Industrial", value: "industrial" },
  { label: "Road Marking", value: "road-marking" },
  { label: "Ongoing Projects", value: "ongoing-projects" },
] as const;

export function Gallery() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedImage, setSelectedImage] = useState<number | null>(null);

  const galleryQuery = trpc.gallery.publicList.useQuery();

  const images = useMemo(() => {
    const allImages = galleryQuery.data ?? [];

    if (activeCategory === "all") return allImages;

    return allImages.filter(
      (image) => image.category === activeCategory
    );
  }, [galleryQuery.data, activeCategory]);

  const selected = images.find((image) => image.id === selectedImage);

  return (
    <section
      id="gallery"
      className="relative overflow-hidden bg-navy py-24 md:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <SectionHeading
              index="04"
              label="Gallery"
              title="Work That Speaks"
              accent="for Itself."
              description={
                <p>
                  A closer look at our construction projects, completed
                  structures, and work in progress.
                </p>
              }
            />
          </div>

          <div className="flex items-center gap-3 text-sm text-white/50">
            <ImageIcon size={18} className="text-lemon" />
            <span>
              {images.length} {images.length === 1 ? "image" : "images"}
            </span>
          </div>
        </div>

        <div className="mb-10 flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <button
              key={category.value}
              onClick={() => setActiveCategory(category.value)}
              className={`rounded-full border px-5 py-2.5 text-xs font-semibold transition-all ${
                activeCategory === category.value
                  ? "border-lemon bg-lemon text-navy"
                  : "border-white/15 text-white/65 hover:border-lemon hover:text-lemon"
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>

        {galleryQuery.isLoading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="aspect-[4/3] animate-pulse rounded-xl bg-white/5"
              />
            ))}
          </div>
        ) : galleryQuery.isError ? (
          <div className="rounded-xl border border-white/10 py-16 text-center">
            <p className="text-white/70">
              Gallery images could not be loaded.
            </p>
            <button
              onClick={() => galleryQuery.refetch()}
              className="mt-4 text-sm font-semibold text-lemon hover:underline"
            >
              Try again
            </button>
          </div>
        ) : images.length === 0 ? (
          <div className="rounded-xl border border-white/10 py-20 text-center">
            <ImageIcon className="mx-auto mb-4 text-lemon" size={32} />
            <h3 className="text-xl font-semibold text-white">
              No images available yet
            </h3>
            <p className="mt-2 text-sm text-white/50">
              Published gallery images will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((image, index) => (
              <motion.button
                key={image.id}
                type="button"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: (index % 3) * 0.08,
                }}
                onClick={() => setSelectedImage(image.id)}
                className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-white/5 text-left"
              >
                <img
                  src={image.imagePath}
                  alt={image.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-navy/95 via-navy/10 to-transparent opacity-90" />

                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="text-xs font-bold uppercase tracking-widest text-lemon">
                    {CATEGORIES.find(
                      (item) => item.value === image.category
                    )?.label ?? image.category}
                  </p>

                  <h3 className="mt-2 text-lg font-bold text-white">
                    {image.title}
                  </h3>

                  {image.location && (
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-white/65">
                      <MapPin size={13} />
                      {image.location}
                    </p>
                  )}
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedImage(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 md:p-10"
          >
            <button
              type="button"
              onClick={() => setSelectedImage(null)}
              aria-label="Close image viewer"
              className="absolute right-5 top-5 z-10 rounded-full bg-white/10 p-3 text-white transition hover:bg-lemon hover:text-navy"
            >
              <X size={22} />
            </button>

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-5xl"
            >
              <img
                src={selected.imagePath}
                alt={selected.title}
                className="max-h-[75vh] w-full rounded-xl object-contain"
              />

              <div className="mt-5 text-center">
                <h3 className="text-xl font-bold text-white">
                  {selected.title}
                </h3>

                {selected.description && (
                  <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-white/65">
                    {selected.description}
                  </p>
                )}

                {selected.location && (
                  <p className="mt-3 text-sm text-lemon">
                    {selected.location}
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
