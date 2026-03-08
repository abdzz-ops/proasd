import { Layout } from "@/components/Layout";
import { Button, Card, Input, Textarea } from "@/components/ui";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Play, ArrowRight, Star, MessageCircle } from "lucide-react";
import { useTeam } from "@/hooks/use-team";
import { useReviews, useCreateReview } from "@/hooks/use-reviews";
import { useUser } from "@/hooks/use-auth";
import { useState } from "react";

export default function Home() {
  const { data: team } = useTeam();
  const { data: reviews } = useReviews();
  const { data: user } = useUser();
  const createReview = useCreateReview();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    createReview.mutate({
      userId: user.id,
      rating,
      comment,
      username: user.username
    }, {
      onSuccess: () => {
        setComment("");
        setRating(5);
      }
    });
  };

  return (
    <Layout>
      <div className="relative isolate overflow-hidden">
        {/* Abstract hero background */}
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-background to-background" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-32 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <span className="inline-block py-1 px-3 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold mb-6">
              Premium Roblox Visuals
            </span>
            <h1 className="text-5xl md:text-7xl font-display font-extrabold text-white mb-8 leading-tight">
              Turning clips into <br />
              <span className="text-gradient-primary">masterpieces</span>
            </h1>
            <p className="text-lg md:text-xl text-white/60 mb-10 max-w-2xl mx-auto font-medium">
              Professional GFX, stunning montages, and premium editing that elevate your Roblox presence. Stand out in the community with our expert services.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/products" className="w-full sm:w-auto">
                <Button size="lg" className="w-full group">
                  View Products 
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/media" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="w-full">
                  <Play className="ml-2 w-5 h-5 mr-2" /> Watch Montages
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Why Choose Us Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 border-t border-white/5">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-display font-bold text-white mb-4">Why Choose Us</h2>
            <p className="text-white/50 max-w-2xl mx-auto">We deliver professional quality visuals and exceptional service</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { title: "Premium Quality", description: "Industry-leading editing and GFX design tailored to your needs" },
              { title: "Fast Delivery", description: "Quick turnaround times without compromising on quality" },
              { title: "Expert Team", description: "Skilled editors and designers with years of experience" },
              { title: "Affordable Pricing", description: "Competitive rates with flexible credit-based payment system" },
              { title: "24/7 Support", description: "Always available to help with revisions and questions" },
              { title: "Custom Solutions", description: "Personalized services tailored to your unique vision" }
            ].map((item, i) => (
              <motion.div 
                key={i}
                whileHover={{ scale: 1.02, y: -5 }}
                className="relative group rounded-3xl overflow-hidden p-8 bg-white/5 border border-white/10 hover:border-primary/50 transition-all"
              >
                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-primary/20 to-accent/20 rounded-full -mr-10 -mt-10 group-hover:scale-150 transition-transform duration-500" />
                
                <div className="relative z-10">
                  <h3 className="text-xl font-bold text-white mb-3">{item.title}</h3>
                  <p className="text-white/60 text-sm leading-relaxed">{item.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Team Section */}
        {team && team.length > 0 && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 border-t border-white/5">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-display font-bold text-white mb-4">Meet The Team</h2>
              <p className="text-white/50 max-w-2xl mx-auto">The talented creators behind the masterpieces.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {team.sort((a,b) => (a.orderIndex || 0) - (b.orderIndex || 0)).map((member) => (
                <Card key={member.id} className="p-6 text-center hover:border-primary/50 transition-all hover:shadow-lg">
                  {member.avatar ? (
                    <img 
                      src={member.avatar} 
                      alt={member.name}
                      className="w-24 h-24 mx-auto rounded-full object-cover mb-4 border-2 border-primary/30"
                    />
                  ) : (
                    <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-tr from-primary to-accent p-1 mb-4">
                      <div className="w-full h-full rounded-full bg-card flex items-center justify-center text-3xl font-bold">
                        {member.name.charAt(0)}
                      </div>
                    </div>
                  )}
                  <h3 className="text-lg font-bold text-white mb-1">{member.name}</h3>
                  <div className="text-sm text-primary font-semibold mb-3">{member.role}</div>
                  <p className="text-sm text-white/50 min-h-12">{member.description}</p>
                  {member.discordName && (
                    <div className="mt-4 pt-4 border-t border-white/10 text-xs text-white/40">
                      Discord: {member.discordName}
                    </div>
                  )}
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Reviews Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 border-t border-white/5">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-display font-bold text-white mb-4">Client Reviews</h2>
            <p className="text-white/50 max-w-2xl mx-auto">Real feedback from creators who trusted us with their content</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Reviews List */}
            <div className="space-y-4">
              {reviews?.length === 0 ? (
                <Card className="p-8 text-center">
                  <MessageCircle className="w-12 h-12 text-white/20 mx-auto mb-4" />
                  <p className="text-white/50">No reviews yet. Be the first to share your experience!</p>
                </Card>
              ) : (
                reviews?.map((review) => (
                  <Card key={review.id} className="p-6 border-white/5">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="font-bold text-white">{review.username}</p>
                        <div className="flex gap-1 mt-1">
                          {[...Array(review.rating)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-accent text-accent" />
                          ))}
                        </div>
                      </div>
                    </div>
                    <p className="text-white/70 text-sm">{review.comment}</p>
                  </Card>
                ))
              )}
            </div>

            {/* Review Form */}
            {user ? (
              <Card className="p-6 border-primary/20">
                <h3 className="text-xl font-bold text-white mb-6">Share Your Review</h3>
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">Rating</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setRating(num)}
                          className="transition-transform hover:scale-110"
                        >
                          <Star 
                            className={`w-6 h-6 ${num <= rating ? 'fill-accent text-accent' : 'text-white/30'}`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <Textarea 
                    placeholder="Share your experience with us..." 
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    required
                  />
                  <Button type="submit" className="w-full" isLoading={createReview.isPending}>
                    Submit Review
                  </Button>
                </form>
              </Card>
            ) : (
              <Card className="p-6 border-white/10 flex flex-col items-center justify-center text-center">
                <MessageCircle className="w-12 h-12 text-white/30 mb-4" />
                <p className="text-white/60 mb-4">Log in to share your review</p>
                <Link href="/auth" className="w-full">
                  <Button variant="outline" className="w-full">
                    Sign In
                  </Button>
                </Link>
              </Card>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
