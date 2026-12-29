import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Upload, Copy, Trash2, Search, Image as ImageIcon } from "lucide-react";
import { adminService } from "../services/adminService";
import { useAdminAuth } from "../context/AdminAuthContext";
import { useToast } from "../context/AdminToastContext";
import { Card, EmptyState, PageHeader, PrimaryButton, SetupNotice, inputClass } from "../components/AdminUI";

const REPO_QUICK_ASSETS = [
  { name: "Sokoon-Header.svg", url: "/sokoon/Sokoon-Header.svg", folder: "branding" },
  { name: "Sokoon-Transparent.svg", url: "/sokoon/Sokoon-Transparent.svg", folder: "branding" },
  { name: "Sokoon-White.svg", url: "/sokoon/Sokoon-White.svg", folder: "branding" },
  { name: "Sokoon-Branch.svg", url: "/sokoon/Sokoon-Branch.svg", folder: "branding" },
  { name: "Sokoon-Primary.png", url: "/sokoon/Sokoon-Primary.png", folder: "branding" },
  { name: "coffee-tree.webp", url: "/assets/coffee-tree.webp", folder: "hero" },
  { name: "coffee-tree-desktop.webp", url: "/assets/coffee-tree-desktop.webp", folder: "hero" },
  { name: "coffee-tree-mobile.webp", url: "/assets/coffee-tree-mobile.webp", folder: "hero" },
  { name: "bean-green.png", url: "/assets/bean-green.png", folder: "journey" },
  { name: "bean-roasted.png", url: "/assets/bean-roasted.png", folder: "journey" },
];

export default function MediaPage() {
  const { configured } = useAdminAuth();
  const { push } = useToast();
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState("");
  const [folder, setFolder] = useState("general");
  const [uploading, setUploading] = useState(false);

  const mediaQ = useQuery({ queryKey: ["admin", "media"], queryFn: adminService.listMedia });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!configured) {
      push("warning", "وصّل Supabase أولاً لرفع ملفات جديدة إلى مكتبة الوسائط.");
      return;
    }
    setUploading(true);
    try {
      await adminService.uploadMedia(file, folder, file.name, "");
      await qc.invalidateQueries({ queryKey: ["admin", "media"] });
      push("success", "تم رفع الملف بنجاح إلى Supabase Storage.");
    } catch (err) {
      push("error", err instanceof Error ? err.message : "فشل رفع الملف.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const copyUrl = async (url: string) => {
    await navigator.clipboard.writeText(url);
    push("success", "تم نسخ رابط الملف.");
  };

  const uploaded = (mediaQ.data ?? []).filter((m) =>
    !search.trim() || `${m.fileName} ${m.folder} ${m.altAr}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <PageHeader
        title="مكتبة الوسائط"
        description="إدارة الصور والفيديوهات — جميع الأصول الأصلية للموقع محفوظة ولا يمكن حذفها بالخطأ"
        actions={
          <div className="flex items-center gap-2">
            <select value={folder} onChange={(e) => setFolder(e.target.value)} className={`${inputClass} !w-auto`}>
              <option value="general">مجلد: عام</option>
              <option value="banners">مجلد: بانرات</option>
              <option value="products">مجلد: منتجات</option>
              <option value="quiz">مجلد: الاختبار</option>
            </select>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/svg+xml,video/mp4,video/webm" className="hidden" onChange={(e) => void handleUpload(e)} />
            <PrimaryButton disabled={uploading} onClick={() => fileRef.current?.click()}>
              <Upload className="size-4" /> {uploading ? "جاري الرفع…" : "رفع ملف"}
            </PrimaryButton>
          </div>
        }
      />
      {!configured && <SetupNotice />}

      <Card className="mb-4 p-4">
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-[#9A887A]" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="بحث باسم الملف أو المجلد…" className={`${inputClass} ps-9`} />
        </div>
      </Card>

      <h2 className="mb-3 text-sm font-bold text-[#482819]">الملفات المرفوعة ({uploaded.length})</h2>
      <Card className="mb-6 p-4">
        {uploaded.length === 0 ? (
          <EmptyState icon={<ImageIcon className="size-5" />} title="لا توجد ملفات مرفوعة على التخزين السحابي بعد" description="يمكنك استخدام الأصول الأصلية أدناه أو رفع صور وفيديوهات جديدة (حتى 20 ميجابايت)." />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {uploaded.map((asset) => (
              <div key={asset.id} className="overflow-hidden rounded-xl border border-[#E8E2D8] bg-[#FAF8F4]">
                <div className="grid h-32 place-items-center bg-white p-2">
                  {asset.mimeType.startsWith("video/") ? (
                    <video src={asset.publicUrl} className="max-h-full" />
                  ) : (
                    <img src={asset.publicUrl} alt={asset.altAr || asset.fileName} className="max-h-full object-contain" />
                  )}
                </div>
                <div className="p-2">
                  <p className="truncate text-xs font-bold">{asset.fileName}</p>
                  <p className="text-[10px] text-[#7B6557]">{asset.folder} · {(asset.sizeBytes / 1024).toFixed(0)} KB</p>
                  <div className="mt-2 flex gap-1">
                    <button type="button" onClick={() => void copyUrl(asset.publicUrl)} className="flex-1 rounded-lg border border-[#E8E2D8] bg-white py-1 text-[11px] font-bold hover:bg-[#F7F5F0]">
                      <Copy className="mx-auto size-3.5" />
                    </button>
                    {!asset.isRepoAsset && (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await adminService.deleteMedia(asset);
                            await qc.invalidateQueries({ queryKey: ["admin", "media"] });
                            push("success", "تم حذف الملف.");
                          } catch (err) {
                            push("error", err instanceof Error ? err.message : "فشل الحذف.");
                          }
                        }}
                        className="rounded-lg border border-[#E8E2D8] bg-white px-2 py-1 text-[#9A342A] hover:bg-[#FEF2F2]"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <h2 className="mb-3 text-sm font-bold text-[#482819]">أصول الهوية الأساسية في المستودع (للقراءة فقط)</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {REPO_QUICK_ASSETS.map((a) => (
          <div key={a.url} className="overflow-hidden rounded-xl border border-[#E8E2D8] bg-white">
            <div className="grid h-28 place-items-center bg-[#FFF5E7] p-2">
              <img src={a.url} alt={a.name} className="max-h-full object-contain" />
            </div>
            <div className="flex items-center justify-between gap-2 p-2">
              <span className="truncate font-mono text-[11px]">{a.name}</span>
              <button type="button" onClick={() => void copyUrl(a.url)} className="rounded-lg border border-[#E8E2D8] p-1.5 hover:bg-[#F7F5F0]" aria-label="نسخ الرابط">
                <Copy className="size-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
