import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDown, ArrowUp, Eye, Plus, Trash2, Upload, X } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { ProjectCover } from "@/components/site/ProjectCover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { adminSaveProject } from "@/lib/admin.functions";
import {
  COVER_LABELS,
  COVER_STYLES,
  PROJECT_STATUSES,
  STATUS_LABELS,
  SUGGESTED_SECTIONS,
  projectInputSchema,
  slugify,
  type ProjectInput,
} from "@/lib/portfolio";
import { uploadProjectImage } from "@/lib/uploads";

function Group({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <fieldset className="rounded-sm border border-border bg-card p-5">
      <legend className="px-1 text-sm font-semibold">{title}</legend>
      {hint ? <p className="mb-4 text-sm text-muted-foreground">{hint}</p> : null}
      <div className="space-y-4">{children}</div>
    </fieldset>
  );
}

const selectClass = "mt-1.5 h-10 w-full rounded-sm border border-input bg-background px-3 text-sm";

export function ProjectForm({
  projectId,
  initial,
  categories,
}: {
  projectId: string | null;
  initial: ProjectInput;
  categories: string[];
}) {
  const [form, setForm] = useState<ProjectInput>(initial);
  const [slugEdited, setSlugEdited] = useState(projectId !== null);
  const [tagDraft, setTagDraft] = useState("");
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const save = useServerFn(adminSaveProject);

  const set = <K extends keyof ProjectInput>(key: K, value: ProjectInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const mutation = useMutation({
    mutationFn: save,
    onSuccess: async (result) => {
      if (!result.ok) {
        setErrors([result.error]);
        return;
      }
      await queryClient.invalidateQueries();
      toast.success("Project saved");
      if (projectId === null) {
        await navigate({ to: "/admin/projects/$id", params: { id: result.id } });
      }
    },
    onError: () => setErrors(["The project could not be saved. Please try again."]),
  });

  function addTag() {
    const tag = tagDraft.trim().replace(/,$/, "");
    if (tag && !form.technologies.includes(tag)) set("technologies", [...form.technologies, tag]);
    setTagDraft("");
  }

  async function onFiles(files: FileList | null, target: "thumbnail" | "screenshots") {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      if (target === "thumbnail") {
        const file = files[0];
        if (file) set("thumbnail_url", await uploadProjectImage(file));
      } else {
        const added: ProjectInput["screenshots"] = [];
        for (const file of Array.from(files)) {
          added.push({ url: await uploadProjectImage(file), caption: "" });
        }
        setForm((f) => ({ ...f, screenshots: [...f.screenshots, ...added] }));
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const candidate = {
      ...form,
      technologies: tagDraft.trim() ? [...form.technologies, tagDraft.trim()] : form.technologies,
      workflow_steps: form.workflow_steps.map((s) => s.trim()).filter(Boolean),
      sections: form.sections.filter((s) => s.title.trim() !== "" || s.body.trim() !== ""),
      metrics: form.metrics.filter((m) => m.label.trim() !== "" || m.value.trim() !== ""),
    };
    const parsed = projectInputSchema.safeParse(candidate);
    if (!parsed.success) {
      setErrors([
        ...new Set(parsed.error.issues.map((i) => `${String(i.path[0] ?? "")}: ${i.message}`)),
      ]);
      window.scrollTo({ top: 0 });
      return;
    }
    setErrors([]);
    setTagDraft("");
    setForm(parsed.data);
    mutation.mutate({ data: { id: projectId, input: parsed.data } });
  }

  const moveSection = (i: number, dir: -1 | 1) =>
    setForm((f) => {
      const next = [...f.sections];
      const a = next[i];
      const b = next[i + dir];
      if (!a || !b) return f;
      next[i] = b;
      next[i + dir] = a;
      return { ...f, sections: next };
    });

  const unusedSuggestions = SUGGESTED_SECTIONS.filter(
    (t) => !form.sections.some((s) => s.title.toLowerCase() === t.toLowerCase()),
  );

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      {errors.length > 0 ? (
        <div
          role="alert"
          className="rounded-sm border border-destructive/50 p-4 text-sm text-destructive"
        >
          <p className="font-medium">Please fix the following:</p>
          <ul className="mt-1 list-disc pl-5">
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <Group title="Basics">
        <div>
          <Label htmlFor="p-title">Title</Label>
          <Input
            id="p-title"
            value={form.title}
            onChange={(e) => {
              const title = e.target.value;
              setForm((f) => ({ ...f, title, ...(slugEdited ? {} : { slug: slugify(title) }) }));
            }}
            className="mt-1.5"
          />
        </div>
        <div>
          <Label htmlFor="p-slug">URL slug</Label>
          <Input
            id="p-slug"
            value={form.slug}
            onChange={(e) => {
              setSlugEdited(true);
              set("slug", e.target.value);
            }}
            className="mt-1.5 font-mono text-sm"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Page address: /projects/{form.slug || "…"}
          </p>
        </div>
        <div>
          <Label htmlFor="p-category">Category</Label>
          <Input
            id="p-category"
            list="p-categories"
            value={form.category}
            onChange={(e) => set("category", e.target.value)}
            className="mt-1.5"
          />
          <datalist id="p-categories">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          <p className="mt-1 text-xs text-muted-foreground">
            Pick an existing category or type a new one.
          </p>
        </div>
        <div>
          <Label htmlFor="p-short">Short description</Label>
          <Textarea
            id="p-short"
            rows={3}
            value={form.short_description}
            onChange={(e) => set("short_description", e.target.value)}
            className="mt-1.5"
          />
        </div>
        <div>
          <Label htmlFor="p-tag">Technology tags</Label>
          {form.technologies.length > 0 ? (
            <ul className="mt-2 flex flex-wrap gap-2">
              {form.technologies.map((t) => (
                <li
                  key={t}
                  className="inline-flex items-center gap-1 rounded-sm border border-border bg-background py-1 pl-2 pr-1 font-mono text-xs"
                >
                  {t}
                  <button
                    type="button"
                    aria-label={`Remove ${t}`}
                    onClick={() =>
                      set(
                        "technologies",
                        form.technologies.filter((x) => x !== t),
                      )
                    }
                    className="inline-flex size-6 items-center justify-center rounded-sm hover:bg-surface"
                  >
                    <X className="size-3" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <div className="mt-2 flex gap-2">
            <Input
              id="p-tag"
              value={tagDraft}
              placeholder="Type a technology and press Enter"
              onChange={(e) => setTagDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === ",") {
                  e.preventDefault();
                  addTag();
                }
              }}
            />
            <Button type="button" variant="outline" onClick={addTag}>
              Add
            </Button>
          </div>
        </div>
      </Group>

      <Group title="Status and visibility">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="p-status">Development status</Label>
            <select
              id="p-status"
              value={form.project_status}
              onChange={(e) => {
                const v = PROJECT_STATUSES.find((s) => s === e.target.value);
                if (v) set("project_status", v);
              }}
              className={selectClass}
            >
              {PROJECT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="p-order">Display order</Label>
            <Input
              id="p-order"
              type="number"
              min={0}
              max={9999}
              value={form.display_order}
              onChange={(e) =>
                set("display_order", Math.max(0, Math.round(Number(e.target.value) || 0)))
              }
              className="mt-1.5"
            />
            <p className="mt-1 text-xs text-muted-foreground">Lower numbers appear first.</p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
          <div>
            <Label htmlFor="p-published">Published</Label>
            <p className="text-xs text-muted-foreground">
              Off = draft: only you can see it. On = visible to everyone.
            </p>
          </div>
          <Switch
            id="p-published"
            checked={form.is_published}
            onCheckedChange={(v) => set("is_published", v)}
          />
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
          <div>
            <Label htmlFor="p-featured">Featured</Label>
            <p className="text-xs text-muted-foreground">
              Featured projects are shown on the home page.
            </p>
          </div>
          <Switch
            id="p-featured"
            checked={form.is_featured}
            onCheckedChange={(v) => set("is_featured", v)}
          />
        </div>
      </Group>

      <Group title="Links">
        <div>
          <Label htmlFor="p-github">GitHub link</Label>
          <Input
            id="p-github"
            type="url"
            placeholder="https://github.com/…"
            value={form.github_url}
            onChange={(e) => set("github_url", e.target.value)}
            className="mt-1.5"
          />
        </div>
        <div>
          <Label htmlFor="p-demo">Live demo link</Label>
          <Input
            id="p-demo"
            type="url"
            placeholder="https://…"
            value={form.demo_url}
            onChange={(e) => set("demo_url", e.target.value)}
            className="mt-1.5"
          />
        </div>
      </Group>

      <Group
        title="Thumbnail"
        hint="PNG, JPG or WebP, up to 5 MB. Until you upload one, a drawn placeholder is shown."
      >
        <div className="grid gap-4 sm:grid-cols-[16rem_minmax(0,1fr)]">
          <ProjectCover
            title={form.title || "Project"}
            thumbnailUrl={form.thumbnail_url}
            style={form.cover_style}
            eager
          />
          <div className="space-y-3">
            <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-sm border border-input px-4 text-sm font-medium hover:bg-surface">
              <Upload className="size-4" aria-hidden />
              {uploading
                ? "Uploading…"
                : form.thumbnail_url
                  ? "Replace thumbnail"
                  : "Upload thumbnail"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                disabled={uploading}
                aria-label="Upload thumbnail"
                onChange={(e) => {
                  void onFiles(e.target.files, "thumbnail");
                  e.target.value = "";
                }}
              />
            </label>
            {form.thumbnail_url ? (
              <div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => set("thumbnail_url", "")}
                >
                  Remove thumbnail
                </Button>
              </div>
            ) : (
              <div>
                <Label htmlFor="p-cover">Placeholder style</Label>
                <select
                  id="p-cover"
                  value={form.cover_style}
                  onChange={(e) => {
                    const v = COVER_STYLES.find((s) => s === e.target.value);
                    if (v) set("cover_style", v);
                  }}
                  className={selectClass}
                >
                  {COVER_STYLES.map((s) => (
                    <option key={s} value={s}>
                      {COVER_LABELS[s]}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      </Group>

      <Group
        title="Documentation"
        hint="Write in plain text. Leave a blank line between paragraphs; start lines with “- ” for a bullet list. Sections left empty are hidden from visitors."
      >
        <div>
          <Label htmlFor="p-full">Project overview</Label>
          <Textarea
            id="p-full"
            rows={6}
            value={form.full_description}
            onChange={(e) => set("full_description", e.target.value)}
            className="mt-1.5"
          />
        </div>
        <div>
          <Label htmlFor="p-notice">Important notice (optional)</Label>
          <Textarea
            id="p-notice"
            rows={3}
            value={form.notice}
            onChange={(e) => set("notice", e.target.value)}
            className="mt-1.5"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Shown in a highlighted box, for example a health-information disclaimer.
          </p>
        </div>
        <div>
          <Label htmlFor="p-workflow">Workflow steps (optional, one per line)</Label>
          <Textarea
            id="p-workflow"
            rows={5}
            value={form.workflow_steps.join("\n")}
            onChange={(e) => set("workflow_steps", e.target.value.split("\n"))}
            className="mt-1.5 font-mono text-sm"
          />
          <p className="mt-1 text-xs text-muted-foreground">Drawn as a top-to-bottom diagram.</p>
        </div>

        <div className="space-y-4 border-t border-border pt-4">
          <p className="text-sm font-medium">Sections</p>
          {form.sections.map((s, i) => (
            <div key={i} className="rounded-sm border border-border bg-background p-4">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                <Input
                  aria-label={`Section ${i + 1} title`}
                  value={s.title}
                  placeholder="Section title"
                  onChange={(e) =>
                    set(
                      "sections",
                      form.sections.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)),
                    )
                  }
                />
                <div className="flex gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Move section up"
                    disabled={i === 0}
                    onClick={() => moveSection(i, -1)}
                  >
                    <ArrowUp />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Move section down"
                    disabled={i === form.sections.length - 1}
                    onClick={() => moveSection(i, 1)}
                  >
                    <ArrowDown />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Remove section"
                    onClick={() =>
                      set(
                        "sections",
                        form.sections.filter((_, j) => j !== i),
                      )
                    }
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
              <Textarea
                aria-label={`${s.title || `Section ${i + 1}`} content`}
                rows={4}
                value={s.body}
                placeholder="Empty — hidden from visitors until you write something."
                onChange={(e) =>
                  set(
                    "sections",
                    form.sections.map((x, j) => (j === i ? { ...x, body: e.target.value } : x)),
                  )
                }
                className="mt-2"
              />
            </div>
          ))}
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => set("sections", [...form.sections, { title: "", body: "" }])}
            >
              <Plus /> Add section
            </Button>
            {unusedSuggestions.map((t) => (
              <Button
                key={t}
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => set("sections", [...form.sections, { title: t, body: "" }])}
              >
                + {t}
              </Button>
            ))}
          </div>
        </div>
      </Group>

      <Group
        title="Evaluation results"
        hint="Only add real measured results (e.g. Accuracy, Precision, Recall, F1-score). Leave empty to hide this table."
      >
        {form.metrics.map((m, i) => (
          <div key={i} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-2">
            <Input
              aria-label={`Metric ${i + 1} name`}
              placeholder="Metric"
              value={m.label}
              onChange={(e) =>
                set(
                  "metrics",
                  form.metrics.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)),
                )
              }
            />
            <Input
              aria-label={`Metric ${i + 1} value`}
              placeholder="Value"
              value={m.value}
              onChange={(e) =>
                set(
                  "metrics",
                  form.metrics.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)),
                )
              }
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Remove metric"
              onClick={() =>
                set(
                  "metrics",
                  form.metrics.filter((_, j) => j !== i),
                )
              }
            >
              <Trash2 />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => set("metrics", [...form.metrics, { label: "", value: "" }])}
        >
          <Plus /> Add metric
        </Button>
      </Group>

      <Group
        title="Screenshots"
        hint="Upload screenshots, charts (confusion matrix, loss curves) or architecture diagrams. PNG, JPG or WebP, up to 5 MB each."
      >
        {form.screenshots.length > 0 ? (
          <ul className="grid gap-4 sm:grid-cols-2">
            {form.screenshots.map((s, i) => (
              <li key={s.url} className="rounded-sm border border-border bg-background p-3">
                <img src={s.url} alt="" className="aspect-[16/10] w-full rounded-sm object-cover" />
                <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                  <Input
                    aria-label={`Screenshot ${i + 1} caption`}
                    placeholder="Caption (optional)"
                    value={s.caption}
                    onChange={(e) =>
                      set(
                        "screenshots",
                        form.screenshots.map((x, j) =>
                          j === i ? { ...x, caption: e.target.value } : x,
                        ),
                      )
                    }
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove screenshot ${i + 1}`}
                    onClick={() =>
                      set(
                        "screenshots",
                        form.screenshots.filter((_, j) => j !== i),
                      )
                    }
                  >
                    <Trash2 />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
        <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-sm border border-input px-4 text-sm font-medium hover:bg-surface">
          <Upload className="size-4" aria-hidden />
          {uploading ? "Uploading…" : "Upload screenshots"}
          <input
            type="file"
            multiple
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            disabled={uploading}
            aria-label="Upload screenshots"
            onChange={(e) => {
              void onFiles(e.target.files, "screenshots");
              e.target.value = "";
            }}
          />
        </label>
      </Group>

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-3 border-t border-border bg-background/95 px-4 py-4 backdrop-blur-sm sm:-mx-8 sm:px-8">
        <Button type="submit" disabled={mutation.isPending || uploading} className="h-11 px-6">
          {mutation.isPending ? "Saving…" : "Save project"}
        </Button>
        {projectId ? (
          <Button asChild variant="outline" className="h-11">
            <Link to="/admin/projects/$id/preview" params={{ id: projectId }}>
              <Eye /> Preview
            </Link>
          </Button>
        ) : null}
        <p className="text-xs text-muted-foreground">
          {form.is_published
            ? "Visible to everyone once saved."
            : "Draft — not visible to visitors."}
        </p>
      </div>
    </form>
  );
}
