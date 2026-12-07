import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useLocation } from "wouter";
import {
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Users,
  Globe,
  UserPlus,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  Mail,
  MessageSquare,
  Phone,
  MessageCircle,
  ImagePlus,
  Upload,
} from "lucide-react";
import { toast } from "sonner";

import { useAdminAuth } from "@/_core/hooks/useAdminAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";

type ProjectFormData = {
  slug: string;
  name: string;
  sector: string;
  location: string;
  year: string;
  status: "ongoing" | "completed";
  scope: string;
  metric: string;
  accent: "lemon" | "glacier";
  isPublished: 0 | 1;
  sortOrder: number;
};

type EnquiryStatus = "new" | "read" | "responded";

type PendingImage = {
  id: string;
  file: File;
  dataUrl: string;
  altText: string;
};

const MAX_IMAGE_SIZE = 7 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error(`Unable to read ${file.name}.`));
    };
    reader.onerror = () => reject(new Error(`Unable to read ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

const emptyProject: ProjectFormData = {
  slug: "",
  name: "",
  sector: "",
  location: "",
  year: "",
  status: "completed",
  scope: "",
  metric: "",
  accent: "lemon",
  isPublished: 1,
  sortOrder: 0,
};

const glassCard = "glass-card p-5";
const glassInner = "glass-card p-4";
const glassInput =
  "w-full rounded-lg border border-white/15 bg-navy-700/80 px-3 py-2.5 text-white outline-none transition focus:border-lemon focus:ring-1 focus:ring-lemon/30 placeholder:text-white/35";
const outlineButton =
  "border-white/20 text-glacier-soft transition hover:border-glacier/40 hover:bg-white/10";

function getPhoneLinks(phone: string) {
  const digits = phone.replace(/\D/g, "");
  let internationalNumber = digits;

  if (digits.startsWith("0")) {
    internationalNumber = `254${digits.slice(1)}`;
  } else if (digits.length === 9 && /^[17]/.test(digits)) {
    internationalNumber = `254${digits}`;
  }

  return {
    tel: `+${internationalNumber}`,
    whatsapp: internationalNumber,
  };
}

export default function AdminDashboard() {
  const { admin, loading, isAuthenticated, logout } = useAdminAuth();
  const [, setLocation] = useLocation();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [adminLevel, setAdminLevel] = useState<"creator" | "owner">("owner");
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [showProjectForm, setShowProjectForm] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<number | null>(null);
  const [projectForm, setProjectForm] =
    useState<ProjectFormData>(emptyProject);

  const [selectedUploadProjectId, setSelectedUploadProjectId] =
    useState<number | null>(null);
  const [pendingImages, setPendingImages] = useState<PendingImage[]>([]);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const isCreator = admin?.adminLevel === "creator";
  const utils = trpc.useUtils();

  const adminsQuery = trpc.adminAuth.list.useQuery(undefined, {
    enabled: Boolean(isCreator),
    retry: false,
  });

  const projectsQuery = trpc.projects.adminList.useQuery(undefined, {
    enabled: Boolean(isAuthenticated),
    retry: false,
  });

  const enquiriesQuery = trpc.enquiries.adminList.useQuery(undefined, {
    enabled: Boolean(isAuthenticated),
    retry: false,
  });

  const refreshProjects = async () => {
    await Promise.all([
      utils.projects.adminList.invalidate(),
      utils.projects.publicList.invalidate(),
    ]);
  };

  const refreshEnquiries = async () => {
    await utils.enquiries.adminList.invalidate();
  };

  const updateEnquiryStatus = trpc.enquiries.updateStatus.useMutation({
    onSuccess: async () => {
      await refreshEnquiries();
      toast.success("Enquiry status updated.");
    },
    onError: (error) => toast.error(error.message),
  });

  const createAdmin = trpc.adminAuth.create.useMutation({
    onSuccess: async () => {
      await utils.adminAuth.list.invalidate();
      toast.success("Administrator account created.");
      setName("");
      setEmail("");
      setPassword("");
      setAdminLevel("owner");
      setShowCreateForm(false);
    },
    onError: (error) => toast.error(error.message),
  });

  const updateAdmin = trpc.adminAuth.update.useMutation({
    onSuccess: async () => {
      await utils.adminAuth.list.invalidate();
      toast.success("Administrator account updated.");
    },
    onError: (error) => toast.error(error.message),
  });

  const createProject = trpc.projects.create.useMutation({
    onSuccess: async () => {
      await refreshProjects();
      toast.success("Project created successfully.");
      setProjectForm(emptyProject);
      setShowProjectForm(false);
      setEditingProjectId(null);
    },
    onError: (error) => toast.error(error.message),
  });

  const updateProject = trpc.projects.update.useMutation({
    onSuccess: async () => {
      await refreshProjects();
      toast.success("Project updated successfully.");
      setProjectForm(emptyProject);
      setShowProjectForm(false);
      setEditingProjectId(null);
    },
    onError: (error) => toast.error(error.message),
  });

  const setPublished = trpc.projects.setPublished.useMutation({
    onSuccess: async () => {
      await refreshProjects();
      toast.success("Project publication status updated.");
    },
    onError: (error) => toast.error(error.message),
  });

  const deleteProject = trpc.projects.delete.useMutation({
    onSuccess: async () => {
      await refreshProjects();
      toast.success("Project deleted successfully.");
    },
    onError: (error) => toast.error(error.message),
  });

  const uploadProjectImage = trpc.projects.uploadImage.useMutation();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      setLocation("/admin/login");
    }
  }, [loading, isAuthenticated, setLocation]);

  const handleLogout = async () => {
    try {
      await logout();
      setLocation("/admin/login");
    } catch {
      toast.error("Unable to sign out. Please try again.");
    }
  };

  const handleEnquiryStatusChange = async (
    id: number,
    status: EnquiryStatus,
  ) => {
    await updateEnquiryStatus.mutateAsync({ id, status });
  };

  const formatEnquiryDate = (date: Date | string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString("en-KE", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const handleCreateAdmin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    await createAdmin.mutateAsync({
      name: name.trim(),
      email: email.trim(),
      password,
      adminLevel,
    });
  };

  const handleToggleStatus = async (id: number, currentStatus: number) => {
    await updateAdmin.mutateAsync({
      id,
      isActive: currentStatus === 1 ? 0 : 1,
    });
  };

  const handleRoleChange = async (
    id: number,
    role: "creator" | "owner",
  ) => {
    await updateAdmin.mutateAsync({
      id,
      adminLevel: role,
    });
  };

  const openNewProjectForm = () => {
    setEditingProjectId(null);
    setProjectForm({
      ...emptyProject,
      sortOrder: projectsQuery.data?.length ?? 0,
    });
    setShowProjectForm(true);
  };

  const openEditProjectForm = (project: {
    id: number;
    slug: string;
    name: string;
    sector: string;
    location: string;
    year: string;
    status: "ongoing" | "completed";
    scope: string;
    metric: string;
    accent: "lemon" | "glacier";
    isPublished: number;
    sortOrder: number;
  }) => {
    setEditingProjectId(project.id);
    setProjectForm({
      slug: project.slug,
      name: project.name,
      sector: project.sector,
      location: project.location,
      year: project.year,
      status: project.status,
      scope: project.scope,
      metric: project.metric,
      accent: project.accent,
      isPublished: project.isPublished === 1 ? 1 : 0,
      sortOrder: project.sortOrder,
    });
    setShowProjectForm(true);
  };

  const handleProjectSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const payload = {
      ...projectForm,
      slug: projectForm.slug.trim(),
      name: projectForm.name.trim(),
      sector: projectForm.sector.trim(),
      location: projectForm.location.trim(),
      year: projectForm.year.trim(),
      scope: projectForm.scope.trim(),
      metric: projectForm.metric.trim(),
    };

    if (editingProjectId !== null) {
      await updateProject.mutateAsync({
        id: editingProjectId,
        ...payload,
      });
    } else {
      await createProject.mutateAsync(payload);
    }
  };

  const handleDeleteProject = async (id: number, projectName: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${projectName}"? This will also delete its registered project images.`,
    );

    if (!confirmed) return;

    await deleteProject.mutateAsync({ id });
  };

  const handleImageSelection = async (
    projectId: number,
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const selectedFiles = Array.from(event.target.files ?? []);
    event.target.value = "";

    if (selectedFiles.length === 0) return;

    if (selectedUploadProjectId !== null && selectedUploadProjectId !== projectId) {
      setPendingImages([]);
    }
    setSelectedUploadProjectId(projectId);

    const validFiles = selectedFiles.filter((file) => {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        toast.error(`${file.name}: use JPG, PNG or WebP images only.`);
        return false;
      }
      if (file.size > MAX_IMAGE_SIZE) {
        toast.error(`${file.name}: each image must be 7 MB or smaller.`);
        return false;
      }
      return true;
    });

    try {
      const preparedImages = await Promise.all(
        validFiles.map(async (file) => ({
          id: `${file.name}-${file.lastModified}-${Math.random()}`,
          file,
          dataUrl: await readFileAsDataUrl(file),
          altText: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
        })),
      );
      setPendingImages((current) => [
        ...(selectedUploadProjectId === projectId ? current : []),
        ...preparedImages,
      ]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to prepare selected images.");
    }
  };

  const updatePendingImageAlt = (id: string, altText: string) => {
    setPendingImages((current) =>
      current.map((image) => image.id === id ? { ...image, altText } : image),
    );
  };

  const removePendingImage = (id: string) => {
    setPendingImages((current) => current.filter((image) => image.id !== id));
  };

  const handleUploadImages = async (projectId: number, existingImageCount: number) => {
    if (selectedUploadProjectId !== projectId || pendingImages.length === 0) {
      toast.error("Select one or more images for this project first.");
      return;
    }

    setIsUploadingImages(true);
    setUploadProgress(0);
    let uploadedCount = 0;

    try {
      for (let index = 0; index < pendingImages.length; index += 1) {
        const image = pendingImages[index];
        await uploadProjectImage.mutateAsync({
          projectId,
          dataUrl: image.dataUrl,
          altText: image.altText.trim() || image.file.name,
          sortOrder: existingImageCount + index,
        });
        uploadedCount += 1;
        setUploadProgress(Math.round((uploadedCount / pendingImages.length) * 100));
      }

      await refreshProjects();
      setPendingImages([]);
      setSelectedUploadProjectId(null);
      toast.success(`${uploadedCount} image${uploadedCount === 1 ? "" : "s"} uploaded successfully.`);
    } catch (error) {
      if (uploadedCount > 0) {
        setPendingImages((current) => current.slice(uploadedCount));
        await refreshProjects();
      }
      toast.error(error instanceof Error ? error.message : "Image upload failed. Please try again.");
    } finally {
      setIsUploadingImages(false);
    }
  };

  const closeProjectForm = () => {
    setShowProjectForm(false);
    setEditingProjectId(null);
    setProjectForm(emptyProject);
  };

  const isSavingProject =
    createProject.isPending || updateProject.isPending;

  if (loading || !isAuthenticated || !admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy text-glacier-soft">
        <p className="text-sm text-muted-foreground">
          Verifying administrator session...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-navy text-glacier-soft">
      <header className="border-b border-white/10 bg-navy-700/80 px-6 py-4 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-7 w-7 text-lemon" />
            <div>
              <h1 className="font-display text-lg font-bold tracking-wide">
                GERAMIA
              </h1>
              <p className="text-xs text-glacier">Administration Portal</p>
            </div>
          </div>

          <Button
            variant="outline"
            onClick={handleLogout}
            className={outlineButton}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sign out
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-10">
          <p className="mb-2 text-sm text-glacier">
            Administrator dashboard
          </p>
          <h2 className="text-3xl font-bold text-white">
            Welcome, {admin.name}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Manage your Geramia Construction website and administration.
          </p>
        </div>

        {/* DASHBOARD OVERVIEW */}
        <div className="mb-8 grid gap-5 md:grid-cols-3">
          <div className={`${glassCard} transition-transform duration-300 hover:-translate-y-1`}>
            <div className="mb-4 flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 text-lemon" />
              <h3 className="font-semibold">Account information</h3>
            </div>
            <p className="text-sm text-glacier">Name: {admin.name}</p>
            <p className="mt-2 text-sm text-glacier">Email: {admin.email}</p>
            <p className="mt-2 text-sm text-glacier">
              Role: {isCreator ? "Creator" : "Owner"}
            </p>
          </div>

          <div className={`${glassCard} transition-transform duration-300 hover:-translate-y-1`}>
            <div className="mb-4 flex items-center gap-3">
              <Globe className="h-5 w-5 text-lemon" />
              <h3 className="font-semibold">Website management</h3>
            </div>
            <p className="text-sm text-glacier">
              Manage website projects and their publication status.
            </p>
            <p className="mt-2 text-sm text-glacier">
              {projectsQuery.data?.length ?? 0} projects registered
            </p>
          </div>

          <div className={`${glassCard} transition-transform duration-300 hover:-translate-y-1`}>
            <div className="mb-4 flex items-center gap-3">
              <Mail className="h-5 w-5 text-lemon" />
              <h3 className="font-semibold">Contact enquiries</h3>
            </div>
            <p className="text-sm text-glacier">
              Messages submitted through your website.
            </p>
            <p className="mt-2 text-sm text-glacier">
              {enquiriesQuery.data?.length ?? 0} enquiries received
            </p>
          </div>
        </div>

        {/* CONTACT ENQUIRIES */}
        <section className={`${glassCard} mb-8`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Mail className="h-6 w-6 text-lemon" />
              <div>
                <h3 className="text-lg font-semibold">Contact enquiries</h3>
                <p className="text-sm text-muted-foreground">
                  View and manage messages submitted through the contact form.
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              onClick={() => enquiriesQuery.refetch()}
              disabled={enquiriesQuery.isFetching}
              className={outlineButton}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              {enquiriesQuery.isFetching ? "Refreshing..." : "Refresh enquiries"}
            </Button>
          </div>

          <div className="mt-6 space-y-4">
            {enquiriesQuery.isLoading && (
              <p className="text-sm text-muted-foreground">
                Loading contact enquiries...
              </p>
            )}

            {enquiriesQuery.isError && (
              <p className="rounded-lg border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-300">
                Unable to load enquiries: {enquiriesQuery.error.message}
              </p>
            )}

            {enquiriesQuery.data?.map((enquiry) => (
              <article key={enquiry.id} className={`${glassInner} transition-transform duration-300 hover:-translate-y-0.5`}>
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                  <div className="min-w-0">
                    <h4 className="text-lg font-semibold text-white">
                      {enquiry.name}
                    </h4>

                    <a
                      href={`mailto:${enquiry.email}`}
                      className="mt-1 inline-block break-all text-sm text-lemon hover:underline"
                    >
                      {enquiry.email}
                    </a>

                    {enquiry.phoneNumber && (
                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2 text-sm text-glacier">
                          <Phone className="h-4 w-4 text-lemon" />
                          <span>{enquiry.phoneNumber}</span>
                        </div>

                        {(() => {
                          const links = getPhoneLinks(enquiry.phoneNumber);

                          return (
                            <>
                              <a
                                href={`tel:${links.tel}`}
                                className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-xs font-medium text-glacier-soft transition hover:bg-white/10"
                                aria-label={`Call ${enquiry.name}`}
                              >
                                <Phone className="h-4 w-4" />
                                Call
                              </a>

                              <a
                                href={`https://wa.me/${links.whatsapp}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 rounded-lg border border-green-400/20 bg-green-600/15 px-3 py-2 text-xs font-medium text-green-300 transition hover:bg-green-600/25"
                                aria-label={`WhatsApp ${enquiry.name}`}
                              >
                                <MessageCircle className="h-4 w-4" />
                                WhatsApp
                              </a>
                            </>
                          );
                        })()}
                      </div>
                    )}

                    <p className="mt-2 text-xs text-muted-foreground">
                      Submitted: {formatEnquiryDate(enquiry.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <span className="text-xs text-glacier">
                      Enquiry status
                    </span>

                    <select
                      value={enquiry.status}
                      disabled={updateEnquiryStatus.isPending}
                      onChange={(event) =>
                        handleEnquiryStatusChange(
                          enquiry.id,
                          event.target.value as EnquiryStatus,
                        )
                      }
                      className="rounded-lg border border-white/20 bg-navy-700 px-3 py-2 text-sm text-white outline-none focus:border-lemon disabled:opacity-50"
                      aria-label={`Change enquiry status for ${enquiry.name}`}
                    >
                      <option value="new">New</option>
                      <option value="read">Read</option>
                      <option value="responded">Responded</option>
                    </select>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 border-t border-white/10 pt-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Company</p>
                    <p className="mt-1 text-sm text-glacier">
                      {enquiry.company || "Not provided"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Project type</p>
                    <p className="mt-1 text-sm text-glacier">
                      {enquiry.projectType}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Budget</p>
                    <p className="mt-1 text-sm text-glacier">
                      {enquiry.budget || "Not provided"}
                    </p>
                  </div>
                </div>

                <div className="mt-5 rounded-xl border border-white/5 bg-white/[0.04] p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-lemon" />
                    <p className="text-sm font-semibold text-white">
                      Enquiry message
                    </p>
                  </div>
                  <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-glacier">
                    {enquiry.message}
                  </p>
                </div>
              </article>
            ))}

            {enquiriesQuery.data?.length === 0 && !enquiriesQuery.isLoading && (
              <div className="rounded-xl border border-dashed border-white/20 p-8 text-center">
                <Mail className="mx-auto mb-3 h-8 w-8 text-glacier" />
                <p className="font-semibold text-white">No enquiries yet</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Contact form submissions will appear here.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* PROJECT MANAGEMENT */}
        <section className={`${glassCard} mb-8`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <LayoutDashboard className="h-6 w-6 text-lemon" />
              <div>
                <h3 className="text-lg font-semibold">Website projects</h3>
                <p className="text-sm text-muted-foreground">
                  Add, edit, publish and manage construction projects.</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={() => projectsQuery.refetch()}
                disabled={projectsQuery.isFetching}
                className={outlineButton}
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh
              </Button>
              <Button
                onClick={openNewProjectForm}
                className="bg-lemon text-navy hover:bg-lemon/90"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add project
              </Button>
            </div>
          </div>

          {showProjectForm && (
            <form
              onSubmit={handleProjectSubmit}
              className={`${glassInner} mt-6 space-y-5`}
            >
              <div className="flex items-center justify-between gap-3">
                <h4 className="text-lg font-semibold text-white">
                  {editingProjectId !== null ? "Edit project" : "New project"}
                </h4>
                <button
                  type="button"
                  onClick={closeProjectForm}
                  className="rounded-lg p-2 text-glacier transition hover:bg-white/10"
                  aria-label="Close project form"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm">Project name</label>
                  <input
                    required
                    maxLength={255}
                    value={projectForm.name}
                    onChange={(event) =>
                      setProjectForm({ ...projectForm, name: event.target.value })
                    }
                    className={glassInput}
                    placeholder="Project name"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm">Project slug</label>
                  <input
                    required
                    maxLength={180}
                    value={projectForm.slug}
                    onChange={(event) =>
                      setProjectForm({ ...projectForm, slug: event.target.value })
                    }
                    className={glassInput}
                    placeholder="project-name"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm">Sector</label>
                  <input
                    required
                    maxLength={120}
                    value={projectForm.sector}
                    onChange={(event) =>
                      setProjectForm({ ...projectForm, sector: event.target.value })
                    }
                    className={glassInput}
                    placeholder="Residential, Road Marking, Industrial..."
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm">Location</label>
                  <input
                    required
                    maxLength={255}
                    value={projectForm.location}
                    onChange={(event) =>
                      setProjectForm({ ...projectForm, location: event.target.value })
                    }
                    className={glassInput}
                    placeholder="Project location"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm">Year</label>
                  <input
                    required
                    maxLength={20}
                    value={projectForm.year}
                    onChange={(event) =>
                      setProjectForm({ ...projectForm, year: event.target.value })
                    }
                    className={glassInput}
                    placeholder="2026"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm">Project status</label>
                  <select
                    value={projectForm.status}
                    onChange={(event) =>
                      setProjectForm({
                        ...projectForm,
                        status: event.target.value as "ongoing" | "completed",
                      })
                    }
                    className={glassInput}
                  >
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm">Display metric</label>
                  <input
                    required
                    maxLength={255}
                    value={projectForm.metric}
                    onChange={(event) =>
                      setProjectForm({ ...projectForm, metric: event.target.value })
                    }
                    className={glassInput}
                    placeholder="e.g. 300 m³ Underground Water Tank"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm">Accent colour</label>
                  <select
                    value={projectForm.accent}
                    onChange={(event) =>
                      setProjectForm({
                        ...projectForm,
                        accent: event.target.value as "lemon" | "glacier",
                      })
                    }
                    className={glassInput}
                  >
                    <option value="lemon">Lemon</option>
                    <option value="glacier">Glacier</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm">Sort order</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={projectForm.sortOrder}
                    onChange={(event) =>
                      setProjectForm({
                        ...projectForm,
                        sortOrder: Number(event.target.value),
                      })
                    }
                    className={glassInput}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm">Publication</label>
                  <select
                    value={projectForm.isPublished}
                    onChange={(event) =>
                      setProjectForm({
                        ...projectForm,
                        isPublished: Number(event.target.value) as 0 | 1,
                      })
                    }
                    className={glassInput}
                  >
                    <option value={1}>Published</option>
                    <option value={0}>Unpublished</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm">
                  Project description / scope
                </label>
                <textarea
                  required
                  rows={4}
                  value={projectForm.scope}
                  onChange={(event) =>
                    setProjectForm({ ...projectForm, scope: event.target.value })
                  }
                  className={glassInput}
                  placeholder="Describe the construction work carried out..."
                />
              </div>

              <div className="flex flex-wrap gap-3">
                <Button
                  type="submit"
                  disabled={isSavingProject}
                  className="bg-lemon text-navy hover:bg-lemon/90"
                >
                  <Save className="mr-2 h-4 w-4" />
                  {isSavingProject
                    ? "Saving..."
                    : editingProjectId !== null
                      ? "Save changes"
                      : "Create project"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeProjectForm}
                  className={outlineButton}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}

          <div className="mt-6 space-y-3">
            {projectsQuery.isLoading && (
              <p className="text-sm text-muted-foreground">Loading projects...</p>
            )}

            {projectsQuery.isError && (
              <p className="text-sm text-red-300">
                Unable to load projects: {projectsQuery.error.message}
              </p>
            )}

            {projectsQuery.data?.map((project) => (
              <div key={project.id} className={`${glassInner} transition-transform duration-300 hover:-translate-y-0.5`}>
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <h4 className="font-semibold text-white">{project.name}</h4>
                    <p className="mt-1 text-sm text-glacier">
                      {project.sector} · {project.location}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs">
                      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
                        {project.status === "ongoing" ? "Ongoing" : "Completed"}
                      </span>
                      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
                        {project.isPublished === 1 ? "Published" : "Unpublished"}
                      </span>
                      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
                        {project.images.length} images
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={setPublished.isPending}
                      onClick={() =>
                        setPublished.mutate({
                          id: project.id,
                          isPublished: project.isPublished === 1 ? 0 : 1,
                        })
                      }
                      className={outlineButton}
                    >
                      {project.isPublished === 1 ? "Unpublish" : "Publish"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openEditProjectForm(project)}
                      className={outlineButton}
                    >
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={deleteProject.isPending}
                      onClick={() =>
                        handleDeleteProject(project.id, project.name)
                      }
                      className="border-red-400/30 text-red-300 transition hover:bg-red-500/10"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </Button>
                  </div>
                </div>

                <div className="mt-5 border-t border-white/10 pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="flex items-center gap-2 text-sm font-semibold text-white">
                        <ImagePlus className="h-4 w-4 text-lemon" />
                        Project images
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Add multiple JPG, PNG or WebP images. Maximum 7 MB each.
                      </p>
                    </div>
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm text-glacier-soft transition hover:bg-white/10">
                      <Plus className="h-4 w-4" />
                      Select images
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        className="sr-only"
                        disabled={isUploadingImages}
                        onChange={(event) => handleImageSelection(project.id, event)}
                      />
                    </label>
                  </div>

                  {selectedUploadProjectId === project.id && pendingImages.length > 0 && (
                    <div className="mt-4 space-y-3">
                      <p className="text-xs text-glacier">
                        {pendingImages.length} image{pendingImages.length === 1 ? "" : "s"} ready to upload
                      </p>
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {pendingImages.map((image) => (
                          <div key={image.id} className="overflow-hidden rounded-lg border border-white/10 bg-white/[0.03]">
                            <img
                              src={image.dataUrl}
                              alt={image.altText}
                              className="h-36 w-full object-cover"
                            />
                            <div className="space-y-2 p-3">
                              <input
                                type="text"
                                value={image.altText}
                                maxLength={255}
                                onChange={(event) => updatePendingImageAlt(image.id, event.target.value)}
                                className={glassInput}
                                aria-label={`Alternative text for ${image.file.name}`}
                                placeholder="Image description"
                              />
                              <button
                                type="button"
                                onClick={() => removePendingImage(image.id)}
                                disabled={isUploadingImages}
                                className="text-xs text-red-300 hover:text-red-200 disabled:opacity-50"
                              >
                                Remove image
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {isUploadingImages && (
                        <div className="space-y-2">
                          <div className="h-2 overflow-hidden rounded-full bg-white/10">
                            <div
                              className="h-full rounded-full bg-lemon transition-all"
                              style={{ width: `${uploadProgress}%` }}
                            />
                          </div>
                          <p className="text-xs text-glacier">Uploading... {uploadProgress}%</p>
                        </div>
                      )}

                      <Button
                        type="button"
                        onClick={() => handleUploadImages(project.id, project.images.length)}
                        disabled={isUploadingImages || pendingImages.length === 0}
                        className="bg-lemon text-navy hover:bg-lemon/90"
                      >
                        <Upload className="mr-2 h-4 w-4" />
                        {isUploadingImages ? "Uploading images..." : `Upload ${pendingImages.length} image${pendingImages.length === 1 ? "" : "s"}`}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {projectsQuery.data?.length === 0 && (
              <p className="text-sm text-muted-foreground">No projects found.</p>
            )}
          </div>
        </section>

        {/* CREATOR-ONLY ADMINISTRATOR MANAGEMENT */}
        {isCreator && (
          <section className={glassCard}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Users className="h-6 w-6 text-lemon" />
                <div>
                  <h3 className="text-lg font-semibold">
                    Administrator accounts
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Create and manage authorized website administrators.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  onClick={() => adminsQuery.refetch()}
                  disabled={adminsQuery.isFetching}
                  className={outlineButton}
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Refresh
                </Button>
                <Button
                  onClick={() => setShowCreateForm(!showCreateForm)}
                  className="bg-lemon text-navy hover:bg-lemon/90"
                >
                  <UserPlus className="mr-2 h-4 w-4" />
                  Create administrator
                </Button>
              </div>
            </div>

            {showCreateForm && (
              <form
                onSubmit={handleCreateAdmin}
                className={`${glassInner} mt-6 grid gap-4 md:grid-cols-2`}
              >
                <div>
                  <label className="mb-2 block text-sm">Full name</label>
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                    maxLength={160}
                    className={glassInput}
                    placeholder="Administrator name"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm">Email address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                    maxLength={320}
                    className={glassInput}
                    placeholder="admin@example.com"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm">
                    Temporary password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    minLength={12}
                    maxLength={1024}
                    autoComplete="new-password"
                    className={glassInput}
                    placeholder="At least 12 characters"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm">
                    Administrator role
                  </label>
                  <select
                    value={adminLevel}
                    onChange={(event) =>
                      setAdminLevel(event.target.value as "creator" | "owner")
                    }
                    className={glassInput}
                  >
                    <option value="owner">Owner</option>
                    <option value="creator">Creator</option>
                  </select>
                </div>
                <div className="flex flex-wrap gap-3 md:col-span-2">
                  <Button
                    type="submit"
                    disabled={createAdmin.isPending}
                    className="bg-lemon text-navy hover:bg-lemon/90"
                  >
                    {createAdmin.isPending
                      ? "Creating account..."
                      : "Save administrator"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowCreateForm(false)}
                    className={outlineButton}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}

            <div className="mt-6">
              {adminsQuery.isLoading && (
                <p className="text-sm text-muted-foreground">
                  Loading administrator accounts...
                </p>
              )}

              {adminsQuery.isError && (
                <p className="text-sm text-red-300">
                  Unable to load administrator accounts: {adminsQuery.error.message}
                </p>
              )}

              <div className="grid gap-4">
                {adminsQuery.data?.map((account) => {
                  const isCurrentAdmin = account.id === admin.id;

                  return (
                    <div key={account.id} className={glassInner}>
                      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div>
                          <h4 className="font-semibold text-white">
                            {account.name}
                            {isCurrentAdmin && (
                              <span className="ml-2 text-xs text-lemon">You</span>
                            )}
                          </h4>
                          <p className="mt-1 text-sm text-glacier">
                            {account.email}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-2 text-xs">
                            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
                              {account.adminLevel === "creator" ? "Creator" : "Owner"}
                            </span>
                            <span
                              className={`rounded-full px-3 py-1 ${
                                account.isActive === 1
                                  ? "bg-green-500/10 text-green-300"
                                  : "bg-red-500/10 text-red-300"
                              }`}
                            >
                              {account.isActive === 1 ? "Active" : "Inactive"}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={account.adminLevel}
                            disabled={isCurrentAdmin || updateAdmin.isPending}
                            onChange={(event) =>
                              handleRoleChange(
                                account.id,
                                event.target.value as "creator" | "owner",
                              )
                            }
                            className="rounded-lg border border-white/20 bg-navy-700 px-3 py-2 text-sm text-white disabled:opacity-50"
                            aria-label={`Change role for ${account.name}`}
                          >
                            <option value="creator">Creator</option>
                            <option value="owner">Owner</option>
                          </select>
                          <Button
                            variant="outline"
                            disabled={isCurrentAdmin || updateAdmin.isPending}
                            onClick={() =>
                              handleToggleStatus(account.id, account.isActive)
                            }
                            className={outlineButton}
                          >
                            {account.isActive === 1 ? "Deactivate" : "Activate"}
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {adminsQuery.data?.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No administrator accounts found.
                </p>
              )}
            </div>
          </section>
        )}

        <footer className="mt-12 border-t border-white/10 pt-6">
  <div className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
    <div className="space-y-1">
      <p className="text-xs leading-6 text-[#DCE4EE]/70">
        © 2026 Geramia Constructions Ltd. All Rights Reserved.
      </p>

      <p className="text-xs leading-6 text-[#DCE4EE]/70">
        Website designed &amp; developed by{" "}
        <span className="font-semibold text-[#DCE4EE]">
          Samuel Masiga.
        </span>
      </p>
    </div>

    <p className="text-xs font-medium text-amber-400">
      Built on Trust, Driven by Quality.
    </p>
  </div>
</footer>
      </main>
    </div>
  );
}