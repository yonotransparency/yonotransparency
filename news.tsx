import { Link } from "wouter";
import { useListNews, getListNewsQueryKey } from "@workspace/api-client-react";

export default function NewsPage() {
  const { data: posts, isLoading } = useListNews({ query: { queryKey: getListNewsQueryKey() } });

  return (
    <div className="mobile-container px-4 py-4 pb-10">
      <div className="text-center py-6 mb-5">
        <div className="inline-flex items-center gap-1.5 glass-pill px-3 py-1 text-xs text-primary font-semibold mb-3">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 01-2.25 2.25M16.5 7.5V18a2.25 2.25 0 002.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 002.25 2.25h13.5M6 7.5h3v3H6v-3z" />
          </svg>
          Latest Updates
        </div>
        <h1 className="text-2xl font-black text-foreground tracking-tight">
          News &amp; <span className="text-primary">Updates</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-2 max-w-xs mx-auto">
          Stay informed with the latest from our team.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="glass-card h-40 animate-pulse bg-muted/40" />
          ))}
        </div>
      ) : !posts?.length ? (
        <div className="text-center py-12">
          <div className="w-14 h-14 rounded-2xl bg-muted/40 flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 01-2.25 2.25M16.5 7.5V18a2.25 2.25 0 002.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 002.25 2.25h13.5M6 7.5h3v3H6v-3z" />
            </svg>
          </div>
          <p className="text-sm font-semibold text-foreground mb-1">No news yet</p>
          <p className="text-xs text-muted-foreground">Check back soon for updates.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map(post => (
            <Link key={post.id} href={`/news/${post.id}`} className="block no-underline hover-elevate">
              <div className="glass-card overflow-hidden cursor-pointer">
                {post.imageUrl && (
                  <div className="w-full h-44 overflow-hidden">
                    <img
                      src={post.imageUrl}
                      alt={post.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-4">
                  <p className="text-[11px] text-muted-foreground mb-1.5">
                    {new Date(post.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                  </p>
                  <h2 className="font-black text-base text-foreground leading-snug mb-2">{post.title}</h2>
                  <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">{post.content}</p>
                  {post.link && (
                    <div className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary">
                      {post.linkLabel || "Read more"}
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                      </svg>
                    </div>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
