import { useEffect, useState, useCallback } from "react";
import { Users, ArrowLeft, MessageCircle, FileText, Phone, BookOpen, Send, Loader2, Trash2, ExternalLink, Landmark, Sprout, CloudSun, Megaphone } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import type { User } from "@supabase/supabase-js";

interface Post {
  id: string;
  user_id: string;
  author_name: string;
  title: string;
  body: string;
  language: string;
  created_at: string;
  reply_count?: number;
}

interface Reply {
  id: string;
  post_id: string;
  user_id: string;
  author_name: string;
  body: string;
  created_at: string;
}

const schemes = [
  {
    title: "PM-KISAN Samman Nidhi",
    description: "₹6,000 per year direct income support to farmer families, paid in 3 installments of ₹2,000.",
    link: "https://pmkisan.gov.in",
  },
  {
    title: "PM Fasal Bima Yojana (PMFBY)",
    description: "Crop insurance covering losses from drought, flood, pests and disease at very low premium.",
    link: "https://pmfby.gov.in",
  },
  {
    title: "Kisan Credit Card (KCC)",
    description: "Low-interest crop loans up to ₹3 lakh at 4% effective interest with timely repayment.",
    link: "https://www.india.gov.in/spotlight/kisan-credit-card-kcc-scheme",
  },
  {
    title: "Soil Health Card Scheme",
    description: "Free soil testing and a card with crop-wise fertilizer recommendations for your land.",
    link: "https://soilhealth.dac.gov.in",
  },
  {
    title: "PM Krishi Sinchayee Yojana",
    description: "Subsidies for drip and sprinkler irrigation — 'Har Khet Ko Pani, Per Drop More Crop'.",
    link: "https://pmksy.gov.in",
  },
  {
    title: "e-NAM (National Agriculture Market)",
    description: "Sell your produce online across mandis in India and get better prices.",
    link: "https://enam.gov.in",
  },
];

const guides = [
  {
    title: "Kharif Season Sowing Guide",
    description: "Best sowing times for paddy, cotton, maize and soybean after monsoon onset. Prepare land with the first rains and use certified seeds.",
  },
  {
    title: "Rabi Season Crop Planning",
    description: "Wheat, chickpea and mustard perform best when sown by mid-November. Ensure residual moisture or one light irrigation at sowing.",
  },
  {
    title: "Drip Irrigation Basics",
    description: "Save 40–60% water with drip systems. Government subsidy covers up to 90% for small farmers under PMKSY.",
  },
  {
    title: "Natural Pest Management",
    description: "Neem oil spray, pheromone traps and yellow sticky traps reduce chemical costs and protect beneficial insects.",
  },
  {
    title: "Post-Harvest Storage",
    description: "Dry grains to below 12% moisture, use hermetic bags or metal bins, and treat storage areas to avoid weevil losses.",
  },
  {
    title: "Soil Testing & Fertilizer Balance",
    description: "Test soil every 2 years. Balanced NPK based on the Soil Health Card cuts fertilizer cost and improves yield.",
  },
];

const helplines = [
  { name: "Kisan Call Center (All India)", number: "1800-180-1551", note: "Free, 24/7, in 22 languages" },
  { name: "PM-KISAN Helpline", number: "155261 / 011-24300606", note: "Installment & registration queries" },
  { name: "PMFBY Crop Insurance", number: "14447", note: "Claim and enrollment support" },
  { name: "Kisan Credit Card Info", number: "1800-180-1111", note: "Banking & loan assistance" },
];

const updates = [
  {
    title: "PM-KISAN Installment Schedule",
    date: "Sep 2026",
    description: "Next ₹2,000 installment expected soon. Complete e-KYC at pmkisan.gov.in to avoid delays.",
  },
  {
    title: "Monsoon Advisory",
    date: "Sep 2026",
    description: "IMD forecasts normal rainfall for the retreating monsoon. Plan Rabi land preparation and seed purchase early.",
  },
  {
    title: "PMFBY Enrollment Open",
    date: "Sep 2026",
    description: "Enroll Rabi crops for insurance before the season cutoff at your nearest bank or CSC center.",
  },
];

const languageLabels: Record<string, string> = {
  en: "English",
  te: "తెలుగు",
  hi: "हिन्दी",
  ta: "தமிழ்",
  kn: "ಕನ್ನಡ",
  mr: "मराठी",
};

const Community = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [posting, setPosting] = useState(false);
  const [openPost, setOpenPost] = useState<string | null>(null);
  const [replies, setReplies] = useState<Record<string, Reply[]>>({});
  const [replyText, setReplyText] = useState("");
  const [replying, setReplying] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => setUser(session?.user ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);

  const loadPosts = useCallback(async () => {
    setLoadingPosts(true);
    const { data: postsData, error } = await supabase
      .from("community_posts")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) {
      setLoadingPosts(false);
      return;
    }
    const { data: replyCounts } = await supabase.from("community_replies").select("post_id");
    const counts: Record<string, number> = {};
    (replyCounts || []).forEach((r) => {
      counts[r.post_id] = (counts[r.post_id] || 0) + 1;
    });
    setPosts((postsData || []).map((p) => ({ ...p, reply_count: counts[p.id] || 0 })));
    setLoadingPosts(false);
  }, []);

  useEffect(() => {
    if (user) loadPosts();
    else setLoadingPosts(false);
  }, [user, loadPosts]);

  const authorName = () =>
    (user?.user_metadata?.full_name as string) || user?.email?.split("@")[0] || "Farmer";

  const handlePost = async () => {
    if (!user) {
      navigate("/auth");
      return;
    }
    if (!title.trim() || !body.trim()) {
      toast({ title: "Missing details", description: "Please add a title and your question.", variant: "destructive" });
      return;
    }
    setPosting(true);
    const { error } = await supabase.from("community_posts").insert({
      user_id: user.id,
      author_name: authorName(),
      title: title.trim().slice(0, 150),
      body: body.trim().slice(0, 2000),
      language,
    });
    setPosting(false);
    if (error) {
      toast({ title: "Could not post", description: "Please try again.", variant: "destructive" });
      return;
    }
    setTitle("");
    setBody("");
    toast({ title: "Posted!", description: "Your question is now visible to the community." });
    loadPosts();
  };

  const toggleReplies = async (postId: string) => {
    if (openPost === postId) {
      setOpenPost(null);
      return;
    }
    setOpenPost(postId);
    const { data } = await supabase
      .from("community_replies")
      .select("*")
      .eq("post_id", postId)
      .order("created_at", { ascending: true });
    setReplies((prev) => ({ ...prev, [postId]: data || [] }));
  };

  const handleReply = async (postId: string) => {
    if (!user || !replyText.trim()) return;
    setReplying(true);
    const { error } = await supabase.from("community_replies").insert({
      post_id: postId,
      user_id: user.id,
      author_name: authorName(),
      body: replyText.trim().slice(0, 1000),
    });
    setReplying(false);
    if (error) {
      toast({ title: "Could not reply", description: "Please try again.", variant: "destructive" });
      return;
    }
    setReplyText("");
    toggleReplies(postId);
    setOpenPost(postId);
    loadPosts();
  };

  const deletePost = async (postId: string) => {
    await supabase.from("community_posts").delete().eq("id", postId);
    loadPosts();
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>

          <div className="max-w-5xl mx-auto">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground font-display">Farmer Community</h1>
                <p className="text-muted-foreground">Ask questions, share experience, and access government schemes</p>
              </div>
            </div>

            <Tabs defaultValue="forum" className="w-full">
              <TabsList className="grid w-full grid-cols-4 mb-8">
                <TabsTrigger value="forum" className="gap-1.5">
                  <MessageCircle className="w-4 h-4 hidden sm:block" /> Forum
                </TabsTrigger>
                <TabsTrigger value="schemes" className="gap-1.5">
                  <Landmark className="w-4 h-4 hidden sm:block" /> Schemes
                </TabsTrigger>
                <TabsTrigger value="guides" className="gap-1.5">
                  <BookOpen className="w-4 h-4 hidden sm:block" /> Guides
                </TabsTrigger>
                <TabsTrigger value="help" className="gap-1.5">
                  <Phone className="w-4 h-4 hidden sm:block" /> Helpline
                </TabsTrigger>
              </TabsList>

              {/* ===== FORUM ===== */}
              <TabsContent value="forum">
                {!user ? (
                  <div className="bg-card rounded-2xl border border-border p-10 text-center">
                    <MessageCircle className="w-10 h-10 text-primary mx-auto mb-3" />
                    <h3 className="text-lg font-semibold mb-2">Join the conversation</h3>
                    <p className="text-muted-foreground mb-4">Sign in to read and post questions in the farmer forum.</p>
                    <Button onClick={() => navigate("/auth")}>Sign In to Continue</Button>
                  </div>
                ) : (
                  <>
                    {/* New post */}
                    <div className="bg-card rounded-2xl border border-border p-5 mb-8">
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Sprout className="w-4 h-4 text-primary" /> Ask the Community
                      </h3>
                      <div className="space-y-3">
                        <Input
                          placeholder="Title — e.g. Best fertilizer for cotton in black soil?"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          maxLength={150}
                        />
                        <Textarea
                          placeholder="Describe your question or share your experience..."
                          value={body}
                          onChange={(e) => setBody(e.target.value)}
                          rows={3}
                          maxLength={2000}
                        />
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-xs text-muted-foreground">
                            Posting in {languageLabels[language] || "English"} — change language from the header
                          </p>
                          <Button onClick={handlePost} disabled={posting} className="gap-2">
                            {posting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                            Post
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Posts list */}
                    {loadingPosts ? (
                      <div className="flex justify-center py-10">
                        <Loader2 className="w-6 h-6 animate-spin text-primary" />
                      </div>
                    ) : posts.length === 0 ? (
                      <div className="bg-card rounded-2xl border border-border p-10 text-center">
                        <p className="text-muted-foreground">No questions yet — be the first to ask!</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {posts.map((post) => (
                          <div key={post.id} className="bg-card rounded-2xl border border-border p-5">
                            <div className="flex justify-between items-start gap-3 mb-2">
                              <div>
                                <h3 className="font-semibold text-foreground">{post.title}</h3>
                                <p className="text-xs text-muted-foreground">
                                  {post.author_name} · {new Date(post.created_at).toLocaleDateString()} · {languageLabels[post.language] || post.language}
                                </p>
                              </div>
                              {user.id === post.user_id && (
                                <Button variant="ghost" size="icon" onClick={() => deletePost(post.id)} aria-label="Delete post">
                                  <Trash2 className="w-4 h-4 text-destructive" />
                                </Button>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground whitespace-pre-wrap mb-3">{post.body}</p>
                            <Button variant="outline" size="sm" onClick={() => toggleReplies(post.id)} className="gap-2">
                              <MessageCircle className="w-3.5 h-3.5" />
                              {post.reply_count || 0} Replies
                            </Button>

                            {openPost === post.id && (
                              <div className="mt-4 border-t border-border pt-4 space-y-3">
                                {(replies[post.id] || []).map((r) => (
                                  <div key={r.id} className="bg-accent/40 rounded-xl p-3">
                                    <p className="text-xs text-muted-foreground mb-1">
                                      {r.author_name} · {new Date(r.created_at).toLocaleDateString()}
                                    </p>
                                    <p className="text-sm whitespace-pre-wrap">{r.body}</p>
                                  </div>
                                ))}
                                <div className="flex gap-2">
                                  <Input
                                    placeholder="Write a helpful reply..."
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    maxLength={1000}
                                  />
                                  <Button size="icon" onClick={() => handleReply(post.id)} disabled={replying} aria-label="Send reply">
                                    {replying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                                  </Button>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </TabsContent>

              {/* ===== SCHEMES ===== */}
              <TabsContent value="schemes">
                <div className="grid md:grid-cols-2 gap-4">
                  {schemes.map((s) => (
                    <a
                      key={s.title}
                      href={s.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-card rounded-xl border border-border p-5 hover:shadow-lg transition-all hover:-translate-y-1 block"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Landmark className="w-5 h-5 text-primary" />
                        </div>
                        <ExternalLink className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <h3 className="font-semibold text-foreground mb-1">{s.title}</h3>
                      <p className="text-sm text-muted-foreground">{s.description}</p>
                    </a>
                  ))}
                </div>
              </TabsContent>

              {/* ===== GUIDES ===== */}
              <TabsContent value="guides">
                <div className="grid md:grid-cols-2 gap-4">
                  {guides.map((g) => (
                    <div key={g.title} className="bg-card rounded-xl border border-border p-5">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                        <BookOpen className="w-5 h-5 text-primary" />
                      </div>
                      <h3 className="font-semibold text-foreground mb-1">{g.title}</h3>
                      <p className="text-sm text-muted-foreground">{g.description}</p>
                    </div>
                  ))}
                </div>
              </TabsContent>

              {/* ===== HELPLINE ===== */}
              <TabsContent value="help">
                <div className="grid lg:grid-cols-2 gap-8">
                  <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                      <Phone className="w-5 h-5 text-primary" /> Expert Helplines
                    </h2>
                    <div className="space-y-4">
                      {helplines.map((h) => (
                        <div key={h.name} className="bg-primary/5 rounded-xl p-4">
                          <h3 className="font-semibold text-foreground mb-1">{h.name}</h3>
                          <a href={`tel:${h.number.split(" ")[0].replace(/\D/g, "")}`} className="text-xl font-bold text-primary mb-1 block">
                            {h.number}
                          </a>
                          <p className="text-sm text-muted-foreground">{h.note}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                      <Megaphone className="w-5 h-5 text-primary" /> Latest Updates
                    </h2>
                    <div className="space-y-4">
                      {updates.map((u, i) => (
                        <div key={i} className="border-b border-border pb-4 last:border-0 last:pb-0">
                          <div className="flex justify-between items-start mb-1">
                            <h3 className="font-medium text-foreground">{u.title}</h3>
                            <span className="text-xs text-muted-foreground">{u.date}</span>
                          </div>
                          <p className="text-sm text-muted-foreground">{u.description}</p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 bg-accent/40 rounded-xl p-4 flex items-start gap-3">
                      <CloudSun className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                      <p className="text-sm text-muted-foreground">
                        For weather-based crop advice, ask the AgriPath AI assistant or the Robo on the home page.
                      </p>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Community;
