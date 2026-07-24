import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { MessageSquare, Megaphone, Lightbulb, Send, Plus } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/forum")({
  component: ForumPage,
  head: () => ({ meta: [{ title: "Komunitas — Kopita" }] }),
});

const TIPE_OPTIONS = [
  { value: "diskusi", label: "Diskusi", icon: MessageSquare },
  { value: "aspirasi", label: "Aspirasi", icon: Lightbulb },
  { value: "pengumuman", label: "Pengumuman", icon: Megaphone },
];

function tipeMeta(tipe: string) {
  return TIPE_OPTIONS.find((t) => t.value === tipe) ?? TIPE_OPTIONS[0];
}

function useAnggota(userId?: string) {
  return useQuery({
    enabled: !!userId,
    queryKey: ["anggota-me", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("anggota_koperasi")
        .select("*")
        .eq("user_id", userId!)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

function usePosts(koperasiRef?: string, filterTipe?: string) {
  return useQuery({
    enabled: !!koperasiRef,
    queryKey: ["forum-post", koperasiRef, filterTipe],
    queryFn: async () => {
      let query = supabase
        .from("forum_post")
        .select("*, anggota_koperasi(nama), pengurus_koperasi(nama), forum_komentar(count)")
        .eq("koperasi_ref", koperasiRef!)
        .order("dibuat_pada", { ascending: false });
      if (filterTipe && filterTipe !== "semua") {
        query = query.eq("tipe", filterTipe);
      }
      const { data, error } = await query;
      if (error) throw error;
      return (data ?? []) as any[];
    },
  });
}

function useComments(postId?: string) {
  return useQuery({
    enabled: !!postId,
    queryKey: ["forum-komentar", postId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("forum_komentar")
        .select("*, anggota_koperasi(nama), pengurus_koperasi(nama)")
        .eq("post_id", postId!)
        .order("dibuat_pada", { ascending: true });
      if (error) throw error;
      return (data ?? []) as any[];
    },
  });
}

function ForumPage() {
  const { user } = useAuth();
  const { data: anggota } = useAnggota(user?.id);
  const [filterTipe, setFilterTipe] = useState("semua");
  const [openPostId, setOpenPostId] = useState<string | null>(null);
  const [newPostOpen, setNewPostOpen] = useState(false);
  const [judul, setJudul] = useState("");
  const [konten, setKonten] = useState("");
  const [tipe, setTipe] = useState("diskusi");
  const [komentarText, setKomentarText] = useState("");

  const { data: posts, isLoading } = usePosts(anggota?.koperasi_ref, filterTipe);
  const { data: comments } = useComments(openPostId ?? undefined);
  const queryClient = useQueryClient();

  const createPost = useMutation({
    mutationFn: async () => {
      if (!anggota?.anggota_ref || !anggota?.koperasi_ref) throw new Error("Anggota tidak ditemukan");
      if (!konten.trim()) throw new Error("Konten tidak boleh kosong");
      const { error } = await supabase.from("forum_post").insert({
        koperasi_ref: anggota.koperasi_ref,
        anggota_ref: anggota.anggota_ref,
        judul: judul.trim() || null,
        konten: konten.trim(),
        tipe,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setJudul("");
      setKonten("");
      setNewPostOpen(false);
      queryClient.invalidateQueries({ queryKey: ["forum-post"] });
    },
  });

  const createComment = useMutation({
    mutationFn: async () => {
      if (!anggota?.anggota_ref) throw new Error("Anggota tidak ditemukan");
      if (!openPostId || !komentarText.trim()) return;
      const { error } = await supabase.from("forum_komentar").insert({
        post_id: openPostId,
        anggota_ref: anggota.anggota_ref,
        konten: komentarText.trim(),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setKomentarText("");
      queryClient.invalidateQueries({ queryKey: ["forum-komentar", openPostId] });
      queryClient.invalidateQueries({ queryKey: ["forum-post"] });
    },
  });

  return (
    <AppShell variant="member">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-semibold">Komunitas</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Diskusi, aspirasi, dan pengumuman dari koperasi Anda.
            </p>
          </div>
          <Dialog open={newPostOpen} onOpenChange={setNewPostOpen}>
            <DialogTrigger asChild>
              <Button className="gap-1.5">
                <Plus className="h-4 w-4" /> Buat Postingan
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Buat Postingan Baru</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <Select value={tipe} onValueChange={setTipe}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TIPE_OPTIONS.filter((t) => t.value !== "pengumuman").map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  placeholder="Judul (opsional)"
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                />
                <Textarea
                  placeholder="Tulis diskusi atau aspirasi Anda…"
                  rows={5}
                  value={konten}
                  onChange={(e) => setKonten(e.target.value)}
                />
                {createPost.isError && (
                  <p className="text-xs text-destructive">
                    {(createPost.error as Error)?.message ?? "Gagal membuat postingan"}
                  </p>
                )}
                <Button
                  className="w-full"
                  disabled={createPost.isPending}
                  onClick={() => createPost.mutate()}
                >
                  Kirim Postingan
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs value={filterTipe} onValueChange={setFilterTipe}>
          <TabsList>
            <TabsTrigger value="semua">Semua</TabsTrigger>
            <TabsTrigger value="diskusi">Diskusi</TabsTrigger>
            <TabsTrigger value="aspirasi">Aspirasi</TabsTrigger>
            <TabsTrigger value="pengumuman">Pengumuman</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="space-y-4">
          {isLoading && <p className="text-sm text-muted-foreground">Memuat postingan…</p>}
          {!isLoading && (posts ?? []).length === 0 && (
            <Card className="border-dashed border-border/60">
              <CardContent className="p-8 text-center text-sm text-muted-foreground">
                Belum ada postingan di kategori ini. Jadilah yang pertama!
              </CardContent>
            </Card>
          )}
          {(posts ?? []).map((post) => {
            const meta = tipeMeta(post.tipe);
            const authorName =
              post.anggota_koperasi?.nama ?? post.pengurus_koperasi?.nama ?? "Anggota";
            const isOpen = openPostId === post.post_id;
            const commentCount = post.forum_komentar?.[0]?.count ?? 0;
            return (
              <Card key={post.post_id} className="border-border/60 shadow-soft">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary">
                        {authorName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-sm font-medium">{authorName}</div>
                        <div className="text-xs text-muted-foreground">
                          {post.dibuat_pada
                            ? new Date(post.dibuat_pada).toLocaleDateString("id-ID", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })
                            : ""}
                        </div>
                      </div>
                    </div>
                    <Badge variant="secondary" className="gap-1">
                      <meta.icon className="h-3 w-3" /> {meta.label}
                    </Badge>
                  </div>

                  {post.judul && <h3 className="mt-3 font-display text-lg font-semibold">{post.judul}</h3>}
                  <p className="mt-1 whitespace-pre-line text-sm text-foreground/90">{post.konten}</p>

                  <button
                    onClick={() => setOpenPostId(isOpen ? null : post.post_id)}
                    className="mt-4 flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    {commentCount} komentar
                  </button>

                  {isOpen && (
                    <div className="mt-4 space-y-3 border-t border-border/60 pt-4">
                      {(comments ?? []).map((c) => {
                        const cName = c.anggota_koperasi?.nama ?? c.pengurus_koperasi?.nama ?? "Anggota";
                        return (
                          <div key={c.komentar_id} className="rounded-lg bg-muted/50 p-3">
                            <div className="text-xs font-semibold">{cName}</div>
                            <div className="mt-0.5 text-sm">{c.konten}</div>
                          </div>
                        );
                      })}
                      {(comments ?? []).length === 0 && (
                        <p className="text-xs text-muted-foreground">Belum ada komentar.</p>
                      )}
                      <div className="flex gap-2">
                        <Input
                          placeholder="Tulis komentar…"
                          value={komentarText}
                          onChange={(e) => setKomentarText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") createComment.mutate();
                          }}
                        />
                        <Button
                          size="icon"
                          disabled={createComment.isPending}
                          onClick={() => createComment.mutate()}
                        >
                          <Send className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}