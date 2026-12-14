
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import "./AdminDashboard.css";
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
  Menu,
  FolderKanban,
  Images,
  ChevronRight,
  Building2,
  CircleUserRound,
} from "lucide-react";
import { toast } from "sonner";

import { useAdminAuth } from "@/_core/hooks/useAdminAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { GalleryManager } from "@/components/admin/GalleryManager";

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

type DashboardSection =
  | "overview"
  | "projects"
  | "enquiries"
  | "gallery"
  | "administrators";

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
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error(`Unable to read ${file.name}.`));
      }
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

  const [activeSection, setActiveSection] =
    useState<DashboardSection>("overview");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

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

  // Keeps the selected upload project synchronised immediately,
  // including while image files are being read asynchronously.
  const uploadProjectIdRef = useRef<number | null>(null);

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

  const deleteEnquiry = trpc.enquiries.deleteResponded.useMutation({
    onSuccess: async () => {
      await refreshEnquiries();
      toast.success("Enquiry permanently deleted.");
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

  const deleteAdmin = trpc.adminAuth.deleteInactive.useMutation({
    onSuccess: async () => {
      await utils.adminAuth.list.invalidate();
      toast.success("Administrator account permanently deleted.");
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

  useEffect(() => {
    if (!isCreator && activeSection === "administrators") {
      setActiveSection("overview");
    }
  }, [isCreator, activeSection]);

  const navigateTo = (section: DashboardSection) => {
    setActiveSection(section);
    setIsSidebarOpen(false);
  };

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

  const handleDeleteEnquiry = async (id: number, enquiryName: string) => {
    const confirmed = window.confirm(
      `Permanently delete the responded enquiry from "${enquiryName}"? This action cannot be undone.`,
    );

    if (!confirmed) return;
    await deleteEnquiry.mutateAsync({ id });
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

  const handleDeleteAdmin = async (id: number, accountName: string) => {
    const confirmed = window.confirm(
      `Permanently delete the inactive administrator account belonging to "${accountName}"? This action cannot be undone.`,
    );

    if (!confirmed) return;
    await deleteAdmin.mutateAsync({ id });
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

  // IMAGE SELECTION
  const handleImageSelection = async (
    projectId: number,
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const selectedFiles = Array.from(event.target.files ?? []);
    event.target.value = "";

    if (selectedFiles.length === 0) return;

    // Compare against the ref instead of captured React state.
    // This prevents stale-state errors when switching projects.
    const isSameProject = uploadProjectIdRef.current === projectId;

    if (!isSameProject) {
      setPendingImages([]);
    }

    uploadProjectIdRef.current = projectId;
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

    if (validFiles.length === 0) return;

    try {
      const preparedImages = await Promise.all(
        validFiles.map(async (file) => ({
          id: `${file.name}-${file.lastModified}-${Math.random()}`,
          file,
          dataUrl: await readFileAsDataUrl(file),
          altText: file.name
            .replace(/\.[^.]+$/, "")
            .replace(/[-_]+/g, " "),
        })),
      );

      // Ignore files if the user switched to another project
      // while the browser was reading the selected images.
      if (uploadProjectIdRef.current !== projectId) {
        return;
      }

      setPendingImages((current) => [
        ...(isSameProject ? current : []),
        ...preparedImages,
      ]);
    } catch (error) {
      if (uploadProjectIdRef.current === projectId) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to prepare selected images.",
        );
      }
    }
  };

  const updatePendingImageAlt = (id: string, altText: string) => {
    setPendingImages((current) =>
      current.map((image) =>
        image.id === id ? { ...image, altText } : image,
      ),
    );
  };

  const removePendingImage = (id: string) => {
    setPendingImages((current) =>
      current.filter((image) => image.id !== id),
    );
  };

  // IMAGE UPLOAD
  const handleUploadImages = async (
    projectId: number,
    existingImageCount: number,
  ) => {
    if (
      uploadProjectIdRef.current !== projectId ||
      selectedUploadProjectId !== projectId ||
      pendingImages.length === 0
    ) {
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

        setUploadProgress(
          Math.round((uploadedCount / pendingImages.length) * 100),
        );
      }

      await refreshProjects();

      setPendingImages([]);
      setSelectedUploadProjectId(null);
      uploadProjectIdRef.current = null;

      toast.success(
        `${uploadedCount} image${uploadedCount === 1 ? "" : "s"} uploaded successfully.`,
      );
    } catch (error) {
      if (uploadedCount > 0) {
        setPendingImages((current) => current.slice(uploadedCount));
        await refreshProjects();
      }

      toast.error(
        error instanceof Error
          ? error.message
          : "Image upload failed. Please try again.",
      );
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

  const projectCount = projectsQuery.data?.length ?? 0;
  const enquiryCount = enquiriesQuery.data?.length ?? 0;

  const newEnquiryCount =
    enquiriesQuery.data?.filter((enquiry) => enquiry.status === "new").length ??
    0;

  const publishedProjectCount =
    projectsQuery.data?.filter((project) => project.isPublished === 1).length ??
    0;

  const navigationItems = [
    {
      id: "overview" as const,
      label: "Overview",
      description: "Dashboard summary",
      icon: LayoutDashboard,
    },
    {
      id: "projects" as const,
      label: "Projects",
      description: "Construction portfolio",
      icon: FolderKanban,
    },
    {
      id: "enquiries" as const,
      label: "Enquiries",
      description: "Client messages",
      icon: Mail,
      count: newEnquiryCount,
    },
    {
      id: "gallery" as const,
      label: "Gallery",
      description: "Website imagery",
      icon: Images,
    },
    ...(isCreator
      ? [
          {
            id: "administrators" as const,
            label: "Administrators",
            description: "Access management",
            icon: Users,
          },
        ]
      : []),
  ];

  const sectionTitles: Record<DashboardSection, string> = {
    overview: "Overview",
    projects: "Project management",
    enquiries: "Contact enquiries",
    gallery: "Website gallery",
    administrators: "Administrator accounts",
  };

  if (loading || !isAuthenticated || !admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy text-glacier-soft">
        <div className="text-center">
          <ShieldCheck className="mx-auto mb-4 h-9 w-9 animate-pulse text-lemon" />
          <p className="text-sm text-muted-foreground">
            Verifying administrator session...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard min-h-screen bg-navy text-glacier-soft">
      {/* MOBILE SIDEBAR BACKDROP */}
      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setIsSidebarOpen(false)}
          className="admin-sidebar-backdrop fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`admin-sidebar fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-white/10 bg-[#071321]/95 backdrop-blur-2xl transition-transform duration-300 lg:translate-x-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-lemon/25 bg-lemon/10">
              <ShieldCheck className="h-6 w-6 text-lemon" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold tracking-[0.18em] text-white">
                GERAMIA
              </h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-glacier/60">
                Administration
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsSidebarOpen(false)}
            className="rounded-lg p-2 text-glacier/70 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5 pb-3 pt-7">
          <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-glacier/40">
            Workspace
          </p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-4">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`admin-nav-item group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-all duration-200 ${
                  isActive
                    ? "admin-nav-item-active border border-lemon/20 bg-lemon/10 text-lemon"
                    : "border border-transparent text-glacier/65 hover:border-white/10 hover:bg-white/[0.05] hover:text-white"
                }`}
              >
                <Icon
                  className={`h-[19px] w-[19px] shrink-0 ${
                    isActive
                      ? "text-lemon"
                      : "text-glacier/50 group-hover:text-glacier"
                  }`}
                />

                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">
                    {item.label}
                  </span>
                  <span
                    className={`mt-0.5 block text-[10px] ${
                      isActive ? "text-lemon/60" : "text-glacier/35"
                    }`}
                  >
                    {item.description}
                  </span>
                </span>

                {item.count !== undefined && item.count > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-lemon px-1.5 text-[10px] font-bold text-navy">
                    {item.count}
                  </span>
                )}

                {isActive && (
                  <ChevronRight className="h-4 w-4 text-lemon/70" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="mb-3 flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.035] p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-lemon/10">
              <CircleUserRound className="h-5 w-5 text-lemon" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">
                {admin.name}
              </p>
              <p className="text-[10px] uppercase tracking-wider text-glacier/45">
                {isCreator ? "Creator account" : "Owner account"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-glacier/65 transition hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>

          <p className="mt-4 text-center text-[9px] tracking-wider text-glacier/25">
            GERAMIA CONSTRUCTIONS LTD
          </p>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}
      <div className="admin-main min-h-screen lg:ml-[270px]">
        {/* TOP BAR */}
        <header className="admin-topbar sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-white/[0.08] bg-[#091827]/75 px-5 backdrop-blur-2xl sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-glacier hover:bg-white/10 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-glacier/40">
                Geramia / Administration
              </p>
              <h2 className="mt-1 text-sm font-semibold text-white sm:text-base">
                {sectionTitles[activeSection]}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-medium text-white">{admin.name}</p>
              <p className="mt-0.5 text-[10px] text-glacier/45">
                {isCreator ? "Creator" : "Owner"}
              </p>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-lemon/20 bg-lemon/10">
              <CircleUserRound className="h-5 w-5 text-lemon" />
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className={`${outlineButton} hidden sm:inline-flex`}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </Button>
          </div>
        </header>

        <main className="admin-content mx-auto w-full max-w-[1600px] px-5 py-7 sm:px-8 sm:py-9">
          {/* PAGE INTRODUCTION */}
          <div className="admin-welcome mb-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-lemon/80">
                  <span className="h-px w-6 bg-lemon/70" />
                  Administrator dashboard
                </p>
                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Welcome back, {admin.name}
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-glacier/55">
                  Manage your Geramia Constructions website, projects and
                  business enquiries from one central workspace.
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.035] px-4 py-3">
                <p className="text-[10px] uppercase tracking-[0.17em] text-glacier/40">
                  Account access
                </p>
                <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-white">
                  <ShieldCheck className="h-4 w-4 text-lemon" />
                  {isCreator ? "Creator privileges" : "Owner privileges"}
                </p>
              </div>
            </div>
          </div>

          {/* OVERVIEW WORKSPACE */}
          <section
            className="admin-workspace"
            hidden={activeSection !== "overview"}
          >
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-white">
                Business overview
              </h3>
              <p className="mt-1 text-sm text-glacier/45">
                A quick snapshot of your website activity and administration.
              </p>
            </div>

            <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className={`${glassCard} admin-stat-card`}>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-glacier/55">
                    Registered projects
                  </p>
                  <div className="rounded-lg bg-lemon/10 p-2.5">
                    <FolderKanban className="h-5 w-5 text-lemon" />
                  </div>
                </div>
                <p className="mt-5 text-3xl font-bold tabular-nums text-white">
                  {projectCount}
                </p>
                <p className="mt-1 text-xs text-glacier/40">
                  Construction projects
                </p>
              </div>

              <div className={`${glassCard} admin-stat-card`}>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-glacier/55">
                    Published projects
                  </p>
                  <div className="rounded-lg bg-emerald-400/10 p-2.5">
                    <Globe className="h-5 w-5 text-emerald-300" />
                  </div>
                </div>
                <p className="mt-5 text-3xl font-bold tabular-nums text-white">
                  {publishedProjectCount}
                </p>
                <p className="mt-1 text-xs text-glacier/40">
                  Visible on the website
                </p>
              </div>

              <div className={`${glassCard} admin-stat-card`}>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-glacier/55">
                    Total enquiries
                  </p>
                  <div className="rounded-lg bg-sky-400/10 p-2.5">
                    <Mail className="h-5 w-5 text-sky-300" />
                  </div>
                </div>
                <p className="mt-5 text-3xl font-bold tabular-nums text-white">
                  {enquiryCount}
                </p>
                <p className="mt-1 text-xs text-glacier/40">
                  Website contact submissions
                </p>
              </div>

              <div className={`${glassCard} admin-stat-card`}>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-glacier/55">
                    New enquiries
                  </p>
                  <div className="rounded-lg bg-amber-400/10 p-2.5">
                    <MessageSquare className="h-5 w-5 text-amber-300" />
                  </div>
                </div>
                <p className="mt-5 text-3xl font-bold tabular-nums text-white">
                  {newEnquiryCount}
                </p>
                <p className="mt-1 text-xs text-glacier/40">
                  Awaiting your attention
                </p>
              </div>
            </div>

            <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
              <div className={`${glassCard} admin-overview-panel`}>
                <div className="mb-5 flex items-center gap-3">
                  <div className="rounded-lg bg-lemon/10 p-2.5">
                    <Building2 className="h-5 w-5 text-lemon" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">
                      Account information
                    </h3>
                    <p className="text-xs text-glacier/40">
                      Your administrator profile
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex flex-wrap justify-between gap-2 border-b border-white/[0.07] pb-3">
                    <span className="text-sm text-glacier/45">Full name</span>
                    <span className="text-sm font-medium text-white">
                      {admin.name}
                    </span>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 border-b border-white/[0.07] pb-3">
                    <span className="text-sm text-glacier/45">
                      Email address
                    </span>
                    <span className="break-all text-sm font-medium text-white">
                      {admin.email}
                    </span>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <span className="text-sm text-glacier/45">
                      Administrator role
                    </span>
                    <span className="rounded-full border border-lemon/20 bg-lemon/10 px-3 py-1 text-xs font-semibold text-lemon">
                      {isCreator ? "Creator" : "Owner"}
                    </span>
                  </div>
                </div>
              </div>

              <div className={`${glassCard} admin-overview-panel`}>
                <div className="mb-5">
                  <h3 className="font-semibold text-white">
                    Quick management
                  </h3>
                  <p className="mt-1 text-xs text-glacier/40">
                    Jump directly to a workspace.
                  </p>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => navigateTo("projects")}
                    className="admin-quick-link flex w-full items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.025] p-3 text-left transition hover:border-lemon/20 hover:bg-lemon/[0.05]"
                  >
                    <span className="flex items-center gap-3">
                      <FolderKanban className="h-4 w-4 text-lemon" />
                      <span className="text-sm text-glacier">
                        Manage projects
                      </span>
                    </span>
                    <ChevronRight className="h-4 w-4 text-glacier/35" />
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateTo("enquiries")}
                    className="admin-quick-link flex w-full items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.025] p-3 text-left transition hover:border-lemon/20 hover:bg-lemon/[0.05]"
                  >
                    <span className="flex items-center gap-3">
                      <Mail className="h-4 w-4 text-lemon" />
                      <span className="text-sm text-glacier">
                        Review enquiries
                      </span>
                    </span>
                    <ChevronRight className="h-4 w-4 text-glacier/35" />
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateTo("gallery")}
                    className="admin-quick-link flex w-full items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.025] p-3 text-left transition hover:border-lemon/20 hover:bg-lemon/[0.05]"
                  >
                    <span className="flex items-center gap-3">
                      <Images className="h-4 w-4 text-lemon" />
                      <span className="text-sm text-glacier">
                        Manage gallery
                      </span>
                    </span>
                    <ChevronRight className="h-4 w-4 text-glacier/35" />
                  </button>

                  {isCreator && (
                    <button
                      type="button"
                      onClick={() => navigateTo("administrators")}
                      className="admin-quick-link flex w-full items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.025] p-3 text-left transition hover:border-lemon/20 hover:bg-lemon/[0.05]"
                    >
                      <span className="flex items-center gap-3">
                        <Users className="h-4 w-4 text-lemon" />
                        <span className="text-sm text-glacier">
                          Administrator access
                        </span>
                      </span>
                      <ChevronRight className="h-4 w-4 text-glacier/35" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* CONTACT ENQUIRIES WORKSPACE */}
          <section
            className="admin-workspace"
            hidden={activeSection !== "enquiries"}
          >
            <div className={`${glassCard} admin-section-panel`}>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-lemon/10 p-3">
                    <Mail className="h-5 w-5 text-lemon" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      Contact enquiries
                    </h3>
                    <p className="text-sm text-glacier/45">
                      View and manage messages submitted through your website.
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
                  {enquiriesQuery.isFetching ? "Refreshing..." : "Refresh"}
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
                  <article
                    key={enquiry.id}
                    className={`${glassInner} admin-record-card`}
                  >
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
                          disabled={
                            updateEnquiryStatus.isPending ||
                            deleteEnquiry.isPending
                          }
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

                        {enquiry.status === "responded" && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={deleteEnquiry.isPending}
                            onClick={() =>
                              handleDeleteEnquiry(enquiry.id, enquiry.name)
                            }
                            className="border-red-400/30 text-red-300 transition hover:bg-red-500/10"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </Button>
                        )}
                      </div>
                    </div>

                    <div className="mt-5 grid gap-4 border-t border-white/10 pt-4 sm:grid-cols-2 lg:grid-cols-3">
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Company
                        </p>
                        <p className="mt-1 text-sm text-glacier">
                          {enquiry.company || "Not provided"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground">
                          Project type
                        </p>
                        <p className="mt-1 text-sm text-glacier">
                          {enquiry.projectType}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground">
                          Budget
                        </p>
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

                {enquiriesQuery.data?.length === 0 &&
                  !enquiriesQuery.isLoading && (
                    <div className="rounded-xl border border-dashed border-white/20 p-8 text-center">
                      <Mail className="mx-auto mb-3 h-8 w-8 text-glacier" />
                      <p className="font-semibold text-white">
                        No enquiries yet
                      </p>
                      <p className="mt-2 text-sm text-muted-foreground">
                        Contact form submissions will appear here.
                      </p>
                    </div>
                  )}
              </div>
            </div>
          </section>

          {/* PROJECT MANAGEMENT WORKSPACE */}
          <section
            className="admin-workspace"
            hidden={activeSection !== "projects"}
          >
            <div className={`${glassCard} admin-section-panel`}>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-lemon/10 p-3">
                    <FolderKanban className="h-5 w-5 text-lemon" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      Website projects
                    </h3>
                    <p className="text-sm text-glacier/45">
                      Add, edit, publish and manage construction projects.
                    </p>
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
                      {editingProjectId !== null
                        ? "Edit project"
                        : "New project"}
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
                      <label className="mb-2 block text-sm">
                        Project name
                      </label>
                      <input
                        required
                        maxLength={255}
                        value={projectForm.name}
                        onChange={(event) =>
                          setProjectForm({
                            ...projectForm,
                            name: event.target.value,
                          })
                        }
                        className={glassInput}
                        placeholder="Project name"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm">
                        Project slug
                      </label>
                      <input
                        required
                        maxLength={180}
                        value={projectForm.slug}
                        onChange={(event) =>
                          setProjectForm({
                            ...projectForm,
                            slug: event.target.value,
                          })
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
                          setProjectForm({
                            ...projectForm,
                            sector: event.target.value,
                          })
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
                          setProjectForm({
                            ...projectForm,
                            location: event.target.value,
                          })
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
                          setProjectForm({
                            ...projectForm,
                            year: event.target.value,
                          })
                        }
                        className={glassInput}
                        placeholder="2026"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm">
                        Project status
                      </label>
                      <select
                        value={projectForm.status}
                        onChange={(event) =>
                          setProjectForm({
                            ...projectForm,
                            status: event.target.value as
                              | "ongoing"
                              | "completed",
                          })
                        }
                        className={glassInput}
                      >
                        <option value="ongoing">Ongoing</option>
                        <option value="completed">Completed</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm">
                        Display metric
                      </label>
                      <input
                        required
                        maxLength={255}
                        value={projectForm.metric}
                        onChange={(event) =>
                          setProjectForm({
                            ...projectForm,
                            metric: event.target.value,
                          })
                        }
                        className={glassInput}
                        placeholder="e.g. 300 m³ Underground Water Tank"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm">
                        Accent colour
                      </label>
                      <select
                        value={projectForm.accent}
                        onChange={(event) =>
                          setProjectForm({
                            ...projectForm,
                            accent: event.target.value as
                              | "lemon"
                              | "glacier",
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
                      <label className="mb-2 block text-sm">
                        Publication
                      </label>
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
                        setProjectForm({
                          ...projectForm,
                          scope: event.target.value,
                        })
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
                  <p className="text-sm text-muted-foreground">
                    Loading projects...
                  </p>
                )}

                {projectsQuery.isError && (
                  <p className="text-sm text-red-300">
                    Unable to load projects: {projectsQuery.error.message}
                  </p>
                )}

                {projectsQuery.data?.map((project) => (
                  <div
                    key={project.id}
                    className={`${glassInner} admin-record-card`}
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div className="min-w-0">
                        <h4 className="font-semibold text-white">
                          {project.name}
                        </h4>

                        <p className="mt-1 text-sm text-glacier/60">
                          {project.sector} · {project.location}
                        </p>

                        <div className="mt-2 flex flex-wrap gap-2 text-xs">
                          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
                            {project.status === "ongoing"
                              ? "Ongoing"
                              : "Completed"}
                          </span>

                          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
                            {project.isPublished === 1
                              ? "Published"
                              : "Unpublished"}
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
                              isPublished:
                                project.isPublished === 1 ? 0 : 1,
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
                          <p className="mt-1 text-xs text-glacier/40">
                            Add multiple JPG, PNG or WebP images. Maximum 7 MB
                            each.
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
                            onChange={(event) =>
                              handleImageSelection(project.id, event)
                            }
                          />
                        </label>
                      </div>

                      {selectedUploadProjectId === project.id &&
                        pendingImages.length > 0 && (
                          <div className="mt-4 space-y-3">
                            <p className="text-xs text-glacier">
                              {pendingImages.length} image
                              {pendingImages.length === 1 ? "" : "s"} ready to
                              upload
                            </p>

                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                              {pendingImages.map((image) => (
                                <div
                                  key={image.id}
                                  className="overflow-hidden rounded-lg border border-white/10 bg-white/[0.03]"
                                >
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
                                      onChange={(event) =>
                                        updatePendingImageAlt(
                                          image.id,
                                          event.target.value,
                                        )
                                      }
                                      className={glassInput}
                                      aria-label={`Alternative text for ${image.file.name}`}
                                      placeholder="Image description"
                                    />

                                    <button
                                      type="button"
                                      onClick={() =>
                                        removePendingImage(image.id)
                                      }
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
                                <p className="text-xs text-glacier">
                                  Uploading... {uploadProgress}%
                                </p>
                              </div>
                            )}

                            <Button
                              type="button"
                              onClick={() =>
                                handleUploadImages(
                                  project.id,
                                  project.images.length,
                                )
                              }
                              disabled={
                                isUploadingImages || pendingImages.length === 0
                              }
                              className="bg-lemon text-navy hover:bg-lemon/90"
                            >
                              <Upload className="mr-2 h-4 w-4" />
                              {isUploadingImages
                                ? "Uploading images..."
                                : `Upload ${pendingImages.length} image${pendingImages.length === 1 ? "" : "s"}`}
                            </Button>
                          </div>
                        )}
                    </div>
                  </div>
                ))}

                {projectsQuery.data?.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    No projects found.
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* GALLERY MANAGEMENT WORKSPACE */}
          <section
            className="admin-workspace"
            hidden={activeSection !== "gallery"}
          >
            <div className={`${glassCard} admin-section-panel`}>
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-lemon/10 p-3">
                  <Images className="h-5 w-5 text-lemon" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    Website gallery
                  </h3>
                  <p className="text-sm text-glacier/45">
                    Manage the images displayed in your website gallery.
                  </p>
                </div>
              </div>

              <GalleryManager />
            </div>
          </section>

          {/* CREATOR-ONLY ADMINISTRATOR MANAGEMENT */}
          {isCreator && (
            <section
              className="admin-workspace"
              hidden={activeSection !== "administrators"}
            >
              <div className={`${glassCard} admin-section-panel`}>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-lemon/10 p-3">
                      <Users className="h-5 w-5 text-lemon" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        Administrator accounts
                      </h3>
                      <p className="text-sm text-glacier/45">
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
                      <label className="mb-2 block text-sm">
                        Email address
                      </label>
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
                          setAdminLevel(
                            event.target.value as "creator" | "owner",
                          )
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
                      Unable to load administrator accounts:{" "}
                      {adminsQuery.error.message}
                    </p>
                  )}

                  <div className="grid gap-4">
                    {adminsQuery.data?.map((account) => {
                      const isCurrentAdmin = account.id === admin.id;
                      const canDeleteAccount =
                        account.adminLevel === "owner" &&
                        account.isActive === 0 &&
                        !isCurrentAdmin;

                      return (
                        <div
                          key={account.id}
                          className={`${glassInner} admin-record-card`}
                        >
                          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                            <div>
                              <h4 className="font-semibold text-white">
                                {account.name}
                                {isCurrentAdmin && (
                                  <span className="ml-2 text-xs text-lemon">
                                    You
                                  </span>
                                )}
                              </h4>

                              <p className="mt-1 text-sm text-glacier/60">
                                {account.email}
                              </p>

                              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
                                  {account.adminLevel === "creator"
                                    ? "Creator"
                                    : "Owner"}
                                </span>

                                <span
                                  className={`rounded-full px-3 py-1 ${
                                    account.isActive === 1
                                      ? "bg-green-500/10 text-green-300"
                                      : "bg-red-500/10 text-red-300"
                                  }`}
                                >
                                  {account.isActive === 1
                                    ? "Active"
                                    : "Inactive"}
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <select
                                value={account.adminLevel}
                                disabled={
                                  isCurrentAdmin || updateAdmin.isPending
                                }
                                onChange={(event) =>
                                  handleRoleChange(
                                    account.id,
                                    event.target.value as
                                      | "creator"
                                      | "owner",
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
                                disabled={
                                  isCurrentAdmin || updateAdmin.isPending
                                }
                                onClick={() =>
                                  handleToggleStatus(
                                    account.id,
                                    account.isActive,
                                  )
                                }
                                className={outlineButton}
                              >
                                {account.isActive === 1
                                  ? "Deactivate"
                                  : "Activate"}
                              </Button>

                              {canDeleteAccount && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={deleteAdmin.isPending}
                                  onClick={() =>
                                    handleDeleteAdmin(
                                      account.id,
                                      account.name,
                                    )
                                  }
                                  className="border-red-400/30 text-red-300 transition hover:bg-red-500/10"
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete permanently
                                </Button>
                              )}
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
              </div>
            </section>
          )}

          {/* DASHBOARD FOOTER */}
          <footer className="admin-footer mt-12 border-t border-white/10 pt-6">
            <div className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
              <div className="space-y-1">
                <p className="text-xs leading-6 text-[#DCE4EE]/50">
                  © 2026 Geramia Constructions Ltd. All Rights Reserved.
                </p>
                <p className="text-xs leading-6 text-[#DCE4EE]/50">
                  Website designed &amp; developed by{" "}
                  <span className="font-semibold text-[#DCE4EE]/80">
                    Samuel Masiga.
                  </span>
                </p>
              </div>

              <p className="text-xs font-medium tracking-wide text-amber-400">
                Built on Trust, Driven by Quality.
              </p>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
