"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ExternalLink,
  FolderKanban,
  LoaderCircle,
  Pencil,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { AdminLoading } from "@/components/admin/AdminLoading";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ImagePicker } from "@/components/admin/ImagePicker";
import { Modal } from "@/components/admin/Modal";
import { Toast, type NoticeState } from "@/components/admin/Toast";
import { cn } from "@/lib/format";
import { CATEGORY_ICON_OPTIONS, getCategoryIcon } from "@/lib/icons";
import { useStore } from "@/lib/store";
import type { Category, CategoryIconKey } from "@/lib/types";

export function CategoriesManager() {
  const { categories, products, ready, saveCategory, deleteCategory } = useStore();
  const [notice, setNotice] = useState<NoticeState | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState<CategoryIconKey>("package");
  const [iconImage, setIconImage] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const counts = useMemo(() => {
    const map = new Map<string, { total: number; active: number }>();
    categories.forEach((category) => map.set(category.id, { total: 0, active: 0 }));
    products.forEach((product) => {
      const entry = map.get(product.categoryId);
      if (!entry) return;
      entry.total += 1;
      if (product.status === "active") entry.active += 1;
    });
    return map;
  }, [categories, products]);

  function openCreate() {
    setEditing(null);
    setName("");
    setDescription("");
    setIcon("package");
    setIconImage("");
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(category: Category) {
    setEditing(category);
    setName(category.name);
    setDescription(category.description);
    setIcon(category.icon);
    setIconImage(category.iconImage ?? "");
    setFormError(null);
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;
    setModalOpen(false);
    setFormError(null);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    if (!name.trim()) {
      setFormError("Nama kategori wajib diisi.");
      return;
    }
    if (!description.trim()) {
      setFormError("Deskripsi singkat kategori wajib diisi.");
      return;
    }
    setSaving(true);
    const result = saveCategory(
      {
        name,
        description,
        icon,
        iconImage: iconImage || undefined,
      },
      editing?.id,
    );
    setSaving(false);

    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    setModalOpen(false);
    setNotice({
      tone: "success",
      message: editing
        ? `Kategori "${result.data.name}" berhasil diperbarui.`
        : `Kategori "${result.data.name}" berhasil ditambahkan.`,
    });
  }

  function handleDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    const result = deleteCategory(deleteTarget.id);
    setDeleting(false);
    const deletedName = deleteTarget.name;
    setDeleteTarget(null);
    setNotice(
      result.ok
        ? { tone: "success", message: `Kategori "${deletedName}" berhasil dihapus.` }
        : { tone: "error", message: result.error },
    );
  }

  if (!ready) return <AdminLoading />;

  const PreviewIcon = getCategoryIcon(icon);

  return (
    <div>
      <AdminPageHeader
        eyebrow="Katalog"
        title="Manage Categories"
        description="Tambah, ubah, atau hapus kategori. Perubahan langsung tercermin di halaman toko."
        actions={
          <button type="button" onClick={openCreate} className="btn-primary">
            <Plus size={16} />
            Tambah Kategori
          </button>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-3 text-xs text-white/45">
        <span className="inline-flex items-center gap-2">
          <FolderKanban size={14} className="text-brand" />
          <strong className="font-semibold text-white">{categories.length}</strong> kategori
        </span>
        <span>
          <strong className="font-semibold text-white">{products.length}</strong> produk
          terhubung
        </span>
        <span className="text-white/30">
          Kategori yang masih dipakai produk tidak dapat dihapus.
        </span>
      </div>

      {categories.length === 0 ? (
        <div className="admin-card flex flex-col items-center px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-brand/10 text-brand">
            <FolderKanban size={24} />
          </span>
          <h2 className="mt-5 font-display text-xl font-semibold text-white">
            Belum ada kategori
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/45">
            Buat kategori pertama agar produk dapat dikelompokkan dengan rapi di katalog.
          </p>
          <button type="button" onClick={openCreate} className="btn-primary mt-6">
            <Plus size={16} />
            Tambah Kategori
          </button>
        </div>
      ) : (
        <div className="grid gap-3.5 md:grid-cols-2">
          {categories.map((category) => {
            const Icon = getCategoryIcon(category.icon);
            const count = counts.get(category.id) ?? { total: 0, active: 0 };
            return (
              <article key={category.id} className="admin-card flex flex-col p-4 sm:p-5">
                <div className="flex items-start gap-4">
                  <span className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-brand/25 bg-brand/10 text-brand">
                    {category.iconImage ? (
                      <img
                        src={category.iconImage}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Icon size={24} strokeWidth={1.8} />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h2 className="min-w-0 truncate font-display text-base font-bold tracking-[-0.02em] text-white">
                        {category.name}
                      </h2>
                      <span className="chip shrink-0 border-white/10 bg-white/[0.04] text-white/55">
                        {count.total} produk
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-white/30">
                      /{category.slug} · {count.active} tampil di toko
                    </p>
                    <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-white/50">
                      {category.description || "Belum ada deskripsi."}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
                  <Link
                    href={`/katalog?kategori=${encodeURIComponent(category.slug)}`}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 text-[11px] text-white/40 transition hover:text-white"
                  >
                    Lihat di toko
                    <ExternalLink size={12} />
                  </Link>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(category)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 font-display text-[11px] font-semibold text-white/65 transition hover:border-brand/40 hover:bg-brand/15 hover:text-white"
                    >
                      <Pencil size={12} />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(category)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/15 bg-rose-500/[0.07] px-3 py-1.5 font-display text-[11px] font-semibold text-rose-200 transition hover:border-rose-400/35 hover:bg-rose-500/15"
                    >
                      <Trash2 size={12} />
                      Hapus
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {modalOpen ? (
        <Modal
          title={editing ? "Edit Kategori" : "Tambah Kategori"}
          description={
            editing
              ? "Perbarui nama, deskripsi, atau ikon kategori. Perubahan tampil langsung di toko."
              : "Kategori baru akan langsung tersedia sebagai filter dan kartu di frontend."
          }
          onClose={closeModal}
          footer={
            <>
              <button type="button" onClick={closeModal} disabled={saving} className="btn-secondary">
                Batal
              </button>
              <button type="submit" form="category-form" disabled={saving} className="btn-primary">
                {saving ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : (
                  <Save size={15} />
                )}
                {editing ? "Simpan Perubahan" : "Simpan Kategori"}
              </button>
            </>
          }
        >
          <form id="category-form" onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label htmlFor="category-name" className="field-label">
                Nama Kategori <span className="text-brand">*</span>
              </label>
              <input
                id="category-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Contoh: Game Items"
                className="input-base"
                maxLength={40}
                autoFocus
              />
            </div>

            <div>
              <label htmlFor="category-description" className="field-label">
                Deskripsi Singkat <span className="text-brand">*</span>
              </label>
              <textarea
                id="category-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={3}
                placeholder="Jelaskan jenis item yang ada di kategori ini."
                className="input-base resize-none"
                maxLength={180}
              />
              <div className="mt-1.5 flex justify-between text-[11px] text-white/30">
                <span>Tampil di kartu kategori halaman toko.</span>
                <span>{description.length}/180</span>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-[1fr_176px]">
              <div>
                <span className="field-label">Icon Kategori</span>
                <div className="grid grid-cols-6 gap-2" role="group" aria-label="Pilih icon kategori">
                  {CATEGORY_ICON_OPTIONS.map((option) => {
                    const OptionIcon = getCategoryIcon(option.key);
                    const active = icon === option.key;
                    return (
                      <button
                        key={option.key}
                        type="button"
                        onClick={() => setIcon(option.key)}
                        aria-label={option.label}
                        aria-pressed={active}
                        title={option.label}
                        className={cn(
                          "flex aspect-square items-center justify-center rounded-xl border transition-all",
                          active
                            ? "border-brand/60 bg-brand text-white shadow-glow-sm"
                            : "border-white/[0.08] bg-white/[0.03] text-white/45 hover:border-white/20 hover:text-white",
                        )}
                      >
                        <OptionIcon size={18} />
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 flex items-center gap-2 text-[11px] text-white/35">
                  Terpilih:
                  <span className="inline-flex items-center gap-1.5 font-display font-semibold text-white/70">
                    <PreviewIcon size={13} className="text-brand" />
                    {CATEGORY_ICON_OPTIONS.find((option) => option.key === icon)?.label}
                  </span>
                </p>
              </div>

              <div>
                <span className="field-label">Gambar Icon (opsional)</span>
                <ImagePicker
                  value={iconImage}
                  onChange={setIconImage}
                  aspect="square"
                  maxDimension={480}
                  maxLength={180_000}
                  emptyTitle="Unggah icon"
                  emptyHint="Menggantikan icon vektor bila diisi."
                />
              </div>
            </div>

            {formError ? (
              <p
                role="alert"
                className="rounded-2xl border border-rose-400/25 bg-rose-500/[0.09] px-4 py-3 text-[13px] leading-relaxed text-rose-100"
              >
                {formError}
              </p>
            ) : null}
          </form>
        </Modal>
      ) : null}

      {deleteTarget ? (
        <ConfirmDialog
          title="Hapus kategori?"
          message={`Kategori "${deleteTarget.name}" akan dihapus dari toko. Tindakan ini tidak dapat dibatalkan.`}
          confirmLabel={deleting ? "Menghapus..." : "Hapus Kategori"}
          loading={deleting}
          onConfirm={handleDelete}
          onCancel={() => {
            if (!deleting) setDeleteTarget(null);
          }}
        />
      ) : null}

      <Toast notice={notice} onClose={() => setNotice(null)} />
    </div>
  );
}
