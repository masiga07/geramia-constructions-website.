
import { useEffect, useState } from "react";
import {
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "./SectionHeading";

type ProjectRecord = {
  id: number;
  slug: string;
  name: string;
  sector: string;
  location: string;
  year: string;
  status: "ongoing" | "completed";
  scope: string;
  metric: string;
  images: {
    id: number;
    imagePath: string;
    altText: string;
    sortOrder: number;
  }[];
};

type GalleryImage = {
  imagePath: string;
  altText: string;
  projectName: string;
  location: string;
};

function ProjectCard({
  project,
  index,
  galleryStartIndex,
  onImageClick,
}: {
  project: ProjectRecord;
  index: number;
  galleryStartIndex: number;
  onImageClick: (imageIndex: number) => void;
}) {
  const reduceMotion = useReducedMotion();

  const primaryImage = project.images?.[0];
  const secondaryImage = project.images?.[1];

  const displayYear =
    project.status === "ongoing" ? "Ongoing" : project.year;

  const imageAnimation = (imageIndex: number) => {
    if (reduceMotion) return {};

    const zoomIn = imageIndex % 2 === 0;

    return {
      animate: {
        scale: zoomIn ? [1, 1.06, 1] : [1.06, 1, 1.06],
      },
      transition: {
        duration: 8,
        ease: "easeInOut" as const,
        repeat: Infinity,
        delay: imageIndex * 0.35,
      },
    };
  };

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 48 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-12% 0px" }}
      transition={{
        duration: 0.9,
        delay: (index % 2) * 0.1,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="group relative flex h-full flex-col"
    >
      <div className="glass-card flex flex-1 flex-col overflow-hidden">
        <div className="relative overflow-hidden rounded-[15px] bg-transparent">

          {/* Project photography */}
          {primaryImage ? (
            secondaryImage ? (
              <div className="grid h-[29rem] grid-cols-2 gap-1 overflow-hidden sm:h-[36rem]">

                {/* First project image */}
                <div className="h-full overflow-hidden">
                  <button
                    type="button"
                    onClick={() => onImageClick(galleryStartIndex)}
                    aria-label={`View ${project.name} image 1 in full screen`}
                    className="block h-full w-full cursor-zoom-in overflow-hidden"
                  >
                    <motion.img
                      src={primaryImage.imagePath}
                      alt={primaryImage.altText}
                      className="h-full w-full object-cover"
                      loading="lazy"
                      {...imageAnimation(0)}
                      whileHover={
                        reduceMotion ? undefined : { scale: 1.07 }
                      }
                    />
                  </button>
                </div>

                {/* Second project image */}
                <div className="h-full overflow-hidden">
                  <button
                    type="button"
                    onClick={() => onImageClick(galleryStartIndex + 1)}
                    aria-label={`View ${project.name} image 2 in full screen`}
                    className="block h-full w-full cursor-zoom-in overflow-hidden"
                  >
                    <motion.img
                      src={secondaryImage.imagePath}
                      alt={secondaryImage.altText}
                      className="h-full w-full object-cover"
                      loading="lazy"
                      {...imageAnimation(1)}
                      whileHover={
                        reduceMotion ? undefined : { scale: 1.07 }
                      }
                    />
                  </button>
                </div>
              </div>
            ) : (
              <div className="h-[23rem] overflow-hidden sm:h-[30rem]">
                <button
                  type="button"
                  onClick={() => onImageClick(galleryStartIndex)}
                  aria-label={`View ${project.name} image in full screen`}
                  className="block h-full w-full cursor-zoom-in overflow-hidden"
                >
                  <motion.img
                    src={primaryImage.imagePath}
                    alt={primaryImage.altText}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    {...imageAnimation(0)}
                    whileHover={
                      reduceMotion ? undefined : { scale: 1.07 }
                    }
                  />
                </button>
              </div>
            )
          ) : (
            <div className="flex h-[23rem] items-center justify-center text-sm text-glacier/50 sm:h-[30rem]">
              Project images coming soon
            </div>
          )}

          {/* Image atmosphere */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/95 via-navy/20 to-navy/10 opacity-90 transition-opacity duration-500 group-hover:opacity-100" />

          {/* Top project information */}
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-5">
            <span className="rounded-full border border-glacier/30 bg-navy/65 px-3 py-1.5 font-mono text-[0.55rem] uppercase tracking-[0.2em] text-glacier-soft backdrop-blur-xl">
              {project.sector}
            </span>

            <span
              className={`rounded-full font-mono text-[0.6rem] tracking-[0.15em] backdrop-blur-xl ${
                project.status === "ongoing"
                  ? "border border-lemon/50 bg-navy/75 px-3 py-1.5 text-lemon"
                  : "border border-glacier/25 bg-navy/60 px-3 py-1.5 text-glacier-soft"
              }`}
            >
              {displayYear}
            </span>
          </div>

          {/* Bottom project information */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 pb-7 sm:p-6 sm:pb-8">
            <div className="min-w-0">
              <p className="font-mono text-[0.55rem] uppercase tracking-[0.24em] text-lemon">
                {project.location}
              </p>

              <h3 className="mt-2 font-display text-2xl font-semibold leading-tight tracking-tight text-white sm:text-[1.9rem]">
                {project.name}
              </h3>
            </div>

            <span className="hidden shrink-0 rounded-xl border border-glacier/25 bg-navy/55 px-3 py-2 text-right font-mono text-[0.58rem] uppercase tracking-[0.16em] text-glacier-soft backdrop-blur-lg sm:block">
              {project.metric}
            </span>
          </div>

          {/* Hover enquiry strip */}
          <a
            href="#contact"
            className="absolute inset-x-0 bottom-0 z-10 flex translate-y-full items-center justify-between bg-gradient-to-r from-lemon to-lemon-bright px-4 py-1 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0"
          >
            <span className="font-mono text-[0.48rem] uppercase tracking-[0.16em] text-navy">
              Discuss a project like this
            </span>

            <ArrowUpRight className="h-3 w-3 text-navy" />
          </a>
        </div>
      </div>

      {/* Project description */}
      <div className="mt-5 flex min-h-[7rem] flex-1 items-start justify-between gap-6 px-1">
        <p className="max-w-lg text-[0.84rem] leading-relaxed text-[#DCE4EE]/90 transition-colors duration-300 group-hover:text-glacier-soft">
          {project.scope}
        </p>

        <span className="mt-1 hidden shrink-0 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-glacier/35 transition-colors duration-300 group-hover:text-lemon md:block">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>
    </motion.article>
  );
}

export function Projects() {
  const projectsQuery = trpc.projects.publicList.useQuery();

  const projects = (projectsQuery.data ?? []) as ProjectRecord[];

  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(
    null
  );

  // Collect all project photographs for the image viewer.
  const gallery: GalleryImage[] = projects.flatMap((project) =>
    (project.images ?? []).map((image) => ({
      imagePath: image.imagePath,
      altText: image.altText,
      projectName: project.name,
      location: project.location,
    }))
  );

  // Calculate where each project's images begin in the gallery.
  const galleryStartIndices: number[] = [];
  let nextGalleryIndex = 0;

  projects.forEach((project) => {
    galleryStartIndices.push(nextGalleryIndex);
    nextGalleryIndex += project.images?.length ?? 0;
  });

  const activeImage =
    selectedImageIndex !== null
      ? gallery[selectedImageIndex]
      : null;

  // Keyboard navigation and background scroll locking.
  useEffect(() => {
    if (selectedImageIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedImageIndex(null);
      }

      if (event.key === "ArrowRight") {
        setSelectedImageIndex((current) =>
          current === null
            ? null
            : (current + 1) % gallery.length
        );
      }

      if (event.key === "ArrowLeft") {
        setSelectedImageIndex((current) =>
          current === null
            ? null
            : (current - 1 + gallery.length) % gallery.length
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedImageIndex, gallery.length]);

  const closeViewer = () => setSelectedImageIndex(null);

  return (
    <>
      <section
        id="work"
        className="relative overflow-hidden bg-navy py-24 sm:py-32"
      >
        <div className="pointer-events-none absolute inset-0 blueprint-grid-fine opacity-30" />

        <div className="container relative z-10">
          <SectionHeading
            index="03"
            label="Selected work"
            title="Projects that demonstrate our"
            accent="work."
            description={
              <p>
                Explore selected Geramia Construction Ltd projects across
                residential and industrial construction. Each project reflects
                our commitment to quality workmanship, practical solutions
                and lasting value.
              </p>
            }
          />

          {projectsQuery.isLoading ? (
            <div className="mt-16 py-12 text-center font-mono text-xs uppercase tracking-[0.2em] text-glacier/50">
              Loading projects...
            </div>
          ) : projectsQuery.isError ? (
            <div className="mt-16 py-12 text-center text-sm text-glacier/60">
              Projects are temporarily unavailable. Please try again later.
            </div>
          ) : projects.length === 0 ? (
            <div className="mt-16 py-12 text-center text-sm text-glacier/60">
              No projects are currently available.
            </div>
          ) : (
            <div className="mt-16 grid items-start gap-x-8 gap-y-0 lg:grid-cols-2">
              {projects.map((project, index) => (
                <ProjectCard
                  key={project.slug}
                  project={project}
                  index={index}
                  galleryStartIndex={galleryStartIndices[index]}
                  onImageClick={setSelectedImageIndex}
                />
              ))}
            </div>
          )}

          <Reveal className="mt-20 flex flex-col items-start justify-between gap-6 border-t border-glacier/12 pt-8 sm:flex-row sm:items-center">
            <p className="font-display text-xl font-semibold tracking-tight text-glacier-soft sm:text-2xl">
              Full project index available on request.
            </p>

            <a
              href="#contact"
              className="group inline-flex items-center gap-3 rounded-full border border-glacier/30 px-6 py-3.5 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-glacier transition-all duration-300 hover:border-lemon hover:bg-lemon/10 hover:text-lemon"
            >
              Ask for the index

              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </Reveal>
        </div>
      </section>

      {/* Full-screen project image viewer */}
      {activeImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-3 backdrop-blur-md sm:p-8"
          onClick={closeViewer}
          role="dialog"
          aria-modal="true"
          aria-label={`${activeImage.projectName} image viewer`}
        >
          {/* Viewer content */}
          <div
            className="relative flex h-full w-full max-w-7xl flex-col items-center justify-center"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Image information */}
            <div className="absolute left-0 right-16 top-2 z-20 sm:top-0">
              <p className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-lemon sm:text-xs">
                {activeImage.location}
              </p>

              <h3 className="mt-1 font-display text-lg font-semibold text-white sm:text-2xl">
                {activeImage.projectName}
              </h3>
            </div>

            {/* Close button */}
            <button
              type="button"
              onClick={closeViewer}
              aria-label="Close image viewer"
              className="absolute right-0 top-0 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition-colors hover:border-lemon hover:text-lemon sm:h-12 sm:w-12"
            >
              <X className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>

            {/* Full-size image */}
            <img
              src={activeImage.imagePath}
              alt={activeImage.altText}
              className="max-h-[78vh] max-w-full rounded-md object-contain shadow-2xl sm:max-h-[82vh]"
            />

            {/* Image description and position */}
            <div className="absolute bottom-2 left-0 right-0 flex items-center justify-center gap-3 text-center sm:bottom-0">
              <p className="max-w-[75%] font-mono text-[0.6rem] text-white/70 sm:text-xs">
                {activeImage.altText}
              </p>

              <span className="shrink-0 font-mono text-[0.65rem] text-lemon">
                {selectedImageIndex! + 1} / {gallery.length}
              </span>
            </div>

            {/* Previous image */}
            {gallery.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setSelectedImageIndex(
                    (selectedImageIndex! - 1 + gallery.length) %
                      gallery.length
                  )
                }
                aria-label="Previous project image"
                className="absolute left-0 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md transition-colors hover:border-lemon hover:text-lemon sm:h-14 sm:w-14"
              >
                <ChevronLeft className="h-6 w-6 sm:h-8 sm:w-8" />
              </button>
            )}

            {/* Next image */}
            {gallery.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setSelectedImageIndex(
                    (selectedImageIndex! + 1) % gallery.length
                  )
                }
                aria-label="Next project image"
                className="absolute right-0 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md transition-colors hover:border-lemon hover:text-lemon sm:h-14 sm:w-14"
              >
                <ChevronRight className="h-6 w-6 sm:h-8 sm:w-8" />
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
