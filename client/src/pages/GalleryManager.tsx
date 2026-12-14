
import { useState, type ChangeEvent, type FormEvent } from "react";
import {
  ImagePlus,
  RefreshCw,
  Upload,
  Trash2,
  Pencil,
  X,
  Save,
  Eye,
  EyeOff,
} from "lucide-react";
import { toast } from "sonner";

import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";

const MAX_IMAGE_SIZE = 7 * 1024 * 1024;

const categories = [
  { value: "residential", label: "Residential" },
  { value: "commercial", label: "Commercial" },
  { value: "industrial", label: "Industrial" },
  { value: "road-marking", label: "Road Marking" },
  { value: "ongoing-projects", label: "Ongoing Projects" },
] as const;

type GalleryCategory = (typeof categories)[number]["value"];

type GalleryForm = {
  title: string;
  description: string;
  category: GalleryCategory;
  location: string;
};

const emptyForm: GalleryForm = {
  title: "",
  description: "",
  category: "residential",
  location: "",
};

const fieldClass =
  "gallery-field !block !w-full !rounded-lg !border !border-slate-500 !bg-[#071426] !text-white !opacity-100 placeholder:!text-slate-400 focus:!border-amber-400 focus:!outline-none focus:!ring-2 focus:!ring-amber-400/30";

const labelClass =
  "gallery-label !mb-2 !block !text-sm !font-semibold !text-white";

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Unable to read the selected image."));
      }
    };

    reader.onerror = () =>
      reject(new Error("Unable to read the selected image."));

    reader.readAsDataURL(file);
  });
}

export function GalleryManager() {
  const utils = trpc.useUtils();
  const galleryQuery = trpc.gallery.adminList.useQuery();

  const [form, setForm] = useState<GalleryForm>(emptyForm);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);

  const uploadImage = trpc.gallery.uploadImage.useMutation({
    onSuccess: async () => {
      await utils.gallery.adminList.invalidate();
      await utils.gallery.publicList.invalidate();
      toast.success("Gallery image uploaded successfully.");
    },
    onError: (error) => toast.error(error.message),
  });

  const updateImage = trpc.gallery.update.useMutation({
    onSuccess: async () => {
      await utils.gallery.adminList.invalidate();
      await utils.gallery.publicList.invalidate();
      setEditingId(null);
      toast.success("Gallery image updated.");
    },
    onError: (error) => toast.error(error.message),
  });

  const setPublished = trpc.gallery.setPublished.useMutation({
    onSuccess: async () => {
      await utils.gallery.adminList.invalidate();
      await utils.gallery.publicList.invalidate();
      toast.success("Gallery publication status updated.");
    },
    onError: (error) => toast.error(error.message),
  });

  const deleteImage = trpc.gallery.delete.useMutation({
    onSuccess: async () => {
      await utils.gallery.adminList.invalidate();
      await utils.gallery.publicList.invalidate();
      toast.success("Gallery image deleted.");
    },
    onError: (error) => toast.error(error.message),
  });

  const refresh = async () => {
    await galleryQuery.refetch();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Please select a JPEG, PNG or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      toast.error("Image must be smaller than 7 MB.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);

    if (!form.title.trim()) {
      setForm((current) => ({
        ...current,
        title: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
      }));
    }
  };

  const handleUpload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedFile) {
      toast.error("Please select an image first.");
      return;
    }

    if (!form.title.trim()) {
      toast.error("Please enter an image title.");
      return;
    }

    setUploading(true);

    try {
      const dataUrl = await readFileAsDataUrl(selectedFile);

      await uploadImage.mutateAsync({
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        category: form.category,
        location: form.location.trim() || undefined,
        dataUrl,
        isPublished: 1,
      });

      setForm(emptyForm);
      setSelectedFile(null);

      const fileInput = document.getElementById(
        "gallery-image-file"
      ) as HTMLInputElement | null;

      if (fileInput) fileInput.value = "";
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Image upload failed."
      );
    } finally {
      setUploading(false);
    }
  };

  const startEditing = (
    image: NonNullable<typeof galleryQuery.data>[number]
  ) => {
    setEditingId(image.id);
    setForm({
      title: image.title,
      description: image.description ?? "",
      category: image.category,
      location: image.location ?? "",
    });
  };

  const handleUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingId) return;

    await updateImage.mutateAsync({
      id: editingId,
      title: form.title.trim(),
      description: form.description,
      category: form.category,
      location: form.location,
    });

    setForm(emptyForm);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const images = galleryQuery.data ?? [];

  return (
    <section className="gallery-manager box-border w-full min-w-0 max-w-full space-y-6 overflow-hidden rounded-2xl border border-slate-700 bg-[#0b1726] p-4 text-white shadow-xl sm:p-5 md:p-7">

      {/* SEPARATE HEADER CARDS */}
      <div className="grid min-w-0 grid-cols-1 items-stretch gap-4 md:grid-cols-[minmax(0,1fr)_auto]">

        {/* WEBSITE GALLERY TITLE CARD */}
        <div className="box-border min-w-0 max-w-full rounded-xl border border-slate-700 bg-[#142338] p-4 sm:p-5">
          <div className="flex min-w-0 items-start gap-3">
            <ImagePlus className="mt-1 h-6 w-6 shrink-0 text-amber-400" />

            <div className="min-w-0 flex-1">
              <h2 className="break-words text-xl font-bold leading-snug !text-white sm:text-2xl">
                Website Gallery
              </h2>

              <p className="mt-2 break-words text-sm leading-6 !text-slate-300">
                Upload, edit, publish and manage website gallery images.
              </p>
            </div>
          </div>
        </div>

        {/* REFRESH BUTTON CARD */}
        <div className="box-border flex min-w-0 max-w-full items-center justify-start rounded-xl border border-slate-700 bg-[#142338] p-4 md:justify-center md:px-6">
          <Button
            type="button"
            variant="outline"
            onClick={refresh}
            disabled={galleryQuery.isFetching}
            className="max-w-full whitespace-nowrap"
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 shrink-0 ${
                galleryQuery.isFetching ? "animate-spin" : ""
              }`}
            />
            {galleryQuery.isFetching ? "Refreshing..." : "Refresh"}
          </Button>
        </div>
      </div>

      {/* GALLERY IMAGE COUNT CARD */}
      <div className="ml-2 box-border w-fit max-w-full rounded-xl border border-slate-700 bg-[#142338] px-5 py-4 sm:ml-8 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-400/10">
            <ImagePlus className="h-5 w-5 text-amber-400" />
          </div>

          <div className="min-w-0">
            <p className="break-words text-sm font-medium !text-slate-300">
              Gallery Images
            </p>
            <p className="mt-1 text-2xl font-bold tabular-nums !text-white">
              {images.length}
            </p>
          </div>
        </div>
      </div>

      {/* UPLOAD AND EDIT FORM */}
      <form
        onSubmit={editingId ? handleUpdate : handleUpload}
        className="min-w-0 space-y-5 rounded-xl border border-slate-700 bg-[#142338] p-4 text-white sm:p-5"
      >
        <h3 className="break-words border-b border-slate-700 pb-3 font-bold !text-white">
          {editingId ? "Edit Gallery Image" : "Upload New Image"}
        </h3>

        {!editingId && (
          <div className="min-w-0">
            <label htmlFor="gallery-image-file" className={labelClass}>
              Select Image
            </label>

            <input
              id="gallery-image-file"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className={`${fieldClass} !min-h-[46px] !cursor-pointer !p-2 file:!mr-3 file:!rounded-md file:!border-0 file:!bg-amber-400 file:!px-3 file:!py-2 file:!font-semibold file:!text-slate-950`}
            />

            <p className="mt-2 text-xs !text-slate-400">
              JPEG, PNG or WebP. Maximum file size: 7 MB.
            </p>
          </div>
        )}

        {selectedFile && (
          <p className="break-all rounded-lg bg-slate-800 px-3 py-2 text-sm !text-emerald-300">
            Selected: {selectedFile.name}
          </p>
        )}

        <div className="grid min-w-0 gap-5 md:grid-cols-2">
          <div className="min-w-0">
            <label htmlFor="gallery-image-title" className={labelClass}>
              Image Title
            </label>
            <input
              id="gallery-image-title"
              type="text"
              value={form.title}
              onChange={(event) =>
                setForm({ ...form, title: event.target.value })
              }
              maxLength={255}
              required
              placeholder="Enter image title"
              className={`${fieldClass} !min-h-[46px] !px-3 !py-3`}
            />
          </div>

          <div className="min-w-0">
            <label htmlFor="gallery-image-category" className={labelClass}>
              Category
            </label>
            <select
              id="gallery-image-category"
              value={form.category}
              onChange={(event) =>
                setForm({
                  ...form,
                  category: event.target.value as GalleryCategory,
                })
              }
              className={`${fieldClass} !min-h-[46px] !px-3 !py-3 [color-scheme:dark]`}
            >
              {categories.map((category) => (
                <option
                  key={category.value}
                  value={category.value}
                  className="bg-[#071426] text-white"
                >
                  {category.label}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0">
            <label htmlFor="gallery-image-location" className={labelClass}>
              Location
            </label>
            <input
              id="gallery-image-location"
              type="text"
              value={form.location}
              onChange={(event) =>
                setForm({ ...form, location: event.target.value })
              }
              maxLength={255}
              placeholder="e.g. Nairobi, Kenya"
              className={`${fieldClass} !min-h-[46px] !px-3 !py-3`}
            />
          </div>

          <div className="min-w-0">
            <label htmlFor="gallery-image-description" className={labelClass}>
              Description
            </label>
            <textarea
              id="gallery-image-description"
              value={form.description}
              onChange={(event) =>
                setForm({ ...form, description: event.target.value })
              }
              maxLength={10000}
              rows={3}
              placeholder="Describe the image or construction work..."
              className={`${fieldClass} !min-h-[100px] !px-3 !py-3`}
              style={{ resize: "vertical" }}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-3 border-t border-slate-700 pt-4">
          <Button
            type="submit"
            disabled={
              uploading || uploadImage.isPending || updateImage.isPending
            }
          >
            {editingId ? (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                {uploading ? "Uploading..." : "Upload Image"}
              </>
            )}
          </Button>

          {editingId && (
            <Button type="button" variant="outline" onClick={cancelEditing}>
              <X className="mr-2 h-4 w-4" />
              Cancel
            </Button>
          )}
        </div>
      </form>

      {/* GALLERY IMAGES */}
      <div className="border-b border-slate-700 pb-3">
        <h3 className="break-words font-bold !text-white">
          Uploaded Gallery Images
        </h3>
      </div>

      {galleryQuery.isLoading ? (
        <p className="text-sm !text-slate-300">
          Loading gallery images...
        </p>
      ) : galleryQuery.isError ? (
        <p className="break-words text-sm !text-red-300">
          Unable to load gallery: {galleryQuery.error.message}
        </p>
      ) : images.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-600 p-8 text-center">
          <ImagePlus className="mx-auto mb-3 h-8 w-8 text-slate-400" />
          <p className="break-words !text-slate-300">
            No gallery images have been uploaded yet.
          </p>
        </div>
      ) : (
        <div className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((image) => (
            <article
              key={image.id}
              className="min-w-0 overflow-hidden rounded-xl border border-slate-700 bg-[#142338]"
            >
              <img
                src={image.imagePath}
                alt={image.title}
                className="h-48 w-full object-cover"
                loading="lazy"
              />

              <div className="min-w-0 space-y-3 p-4">
                <div className="min-w-0">
                  <h4 className="break-words font-bold !text-white">
                    {image.title}
                  </h4>

                  <p className="mt-1 break-words text-xs !text-slate-300">
                    {categories.find(
                      (item) => item.value === image.category
                    )?.label ?? image.category}
                    {image.location ? ` · ${image.location}` : ""}
                  </p>
                </div>

                {image.description && (
                  <p className="break-words text-sm leading-6 !text-slate-300">
                    {image.description}
                  </p>
                )}

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => startEditing(image)}
                  >
                    <Pencil className="mr-1 h-3.5 w-3.5" />
                    Edit
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setPublished.mutate({
                        id: image.id,
                        isPublished: image.isPublished === 1 ? 0 : 1,
                      })
                    }
                    disabled={setPublished.isPending}
                  >
                    {image.isPublished === 1 ? (
                      <>
                        <EyeOff className="mr-1 h-3.5 w-3.5" />
                        Unpublish
                      </>
                    ) : (
                      <>
                        <Eye className="mr-1 h-3.5 w-3.5" />
                        Publish
                      </>
                    )}
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                      if (
                        window.confirm(
                          `Delete "${image.title}" permanently?`
                        )
                      ) {
                        deleteImage.mutate({ id: image.id });
                      }
                    }}
                    disabled={deleteImage.isPending}
                  >
                    <Trash2 className="mr-1 h-3.5 w-3.5" />
                    Delete
                  </Button>
                </div>

                <p
                  className={`text-xs font-semibold ${
                    image.isPublished === 1
                      ? "!text-emerald-400"
                      : "!text-amber-300"
                  }`}
                >
                  {image.isPublished === 1 ? "Published" : "Unpublished"}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}