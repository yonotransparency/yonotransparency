import { useRoute, Link } from "wouter";
import { useGetNewsPost, getGetNewsPostQueryKey } from "@workspace/api-client-react";

export default function NewsPostPage() {
  const [, params] = useRoute("/news/:id");
  const id = Number(params?.id ?? 0);
  const { data: post, isLoading, isError } = useGetNewsPost(id, {
    query: { queryKey: getGetNewsPostQueryKey(id), enabled: !!id }
  });

  if (isLoading) {
    return (
      <div className="mobile-container px-4 py-6 space-y-4">
        <div className="glass-card h-48 animate-pulse bg-muted/40" />
        <div className="glass-card h-64 animate-pulse bg-muted/40" />
      </div>
    );
  }

  if (isError || !post) {
    return (
      <div className="mobile-container px-4 py-10 text-center">
        <p className="text-lg font-semibold mb-2">Post not found</p>
        <Link href="/news" className="text-primary text-sm font-semibold no-underline">← Back to News</Link>
      </div>
    );
  }

  return (
    <div className="mobile-container px-4 py-4 pb-10">
      <Link href="/news" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground mb-4 no-underline hover:text-foreground transition-colors">
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
        </svg>
        Back to News
      </Link>

      {post.imageUrl && (
        <div className="w-full rounded-2xl overflow-hidden mb-4 shadow-lg">
          <img src={post.imageUrl} alt={post.title} className="w-full object-cover max-h-64" />
        </div>
      )}

      <div className="glass-card p-5">
        <p className="text-[11px] text-muted-foreground mb-2">
          {new Date(post.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
        </p>
        <h1 className="text-xl font-black text-foreground leading-tight mb-4">{post.title}</h1>
        <div className="h-px bg-border/50 mb-4" />
        <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{post.content}</p>

        {post.link && (
          <div className="mt-5 pt-4 border-t border-border/50">
            <a
              href={post.link}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full btn-red py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 no-underline"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
              </svg>
              {post.linkLabel || "Read More"}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
