import { Layout } from "@/components/Layout";
import { useUser } from "@/hooks/use-auth";
import { useOrders } from "@/hooks/use-orders";
import { useNotifications, useMarkNotificationRead } from "@/hooks/use-notifications";
import { Card } from "@/components/ui";
import { format } from "date-fns";
import { Bell, Package, Check, Clock } from "lucide-react";
import { useLocation } from "wouter";
import { useEffect } from "react";

export default function Profile() {
  const { data: user, isLoading: isUserLoading } = useUser();
  const { data: orders, isLoading: isOrdersLoading } = useOrders();
  const { data: notifications } = useNotifications();
  const markRead = useMarkNotificationRead();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isUserLoading && !user) {
      setLocation("/auth");
    }
  }, [user, isUserLoading, setLocation]);

  if (!user) return null;

  const getStatusColor = (status: string | null) => {
    if (!status) return "text-white/50";
    const s = status.toLowerCase();
    if (s.includes("pending")) return "text-yellow-400";
    if (s.includes("progress")) return "text-blue-400";
    if (s.includes("complete")) return "text-green-400";
    return "text-white/70";
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-12">
          <h1 className="text-4xl font-display font-bold text-white mb-2">Welcome, {user.username}</h1>
          <p className="text-white/50">UID: {user.uid}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <h2 className="text-2xl font-bold flex items-center gap-2 text-white">
              <Package className="text-primary" /> Order History
            </h2>
            
            {isOrdersLoading ? (
              <Card className="p-8 animate-pulse bg-white/5 h-40" />
            ) : orders?.length === 0 ? (
              <Card className="p-12 text-center text-white/50">
                You haven't placed any orders yet.
              </Card>
            ) : (
              <div className="space-y-4">
                {orders?.map(order => (
                  <Card key={order.id} className="p-6 border border-white/5 hover:border-white/10 transition-colors">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                      <div>
                        <p className="text-xs text-white/40 mb-1">Order #{order.orderUid}</p>
                        <h3 className="font-bold text-lg text-white">{order.product.name}</h3>
                        <p className="text-sm text-white/50">{format(new Date(order.createdAt!), 'MMM dd, yyyy')}</p>
                      </div>
                      <div className="text-right">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 text-sm font-semibold ${getStatusColor(order.status)}`}>
                          {order.status === "Completed" ? <Check className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                          {order.status || "Pending"}
                        </span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-8">
            <h2 className="text-2xl font-bold flex items-center gap-2 text-white">
              <Bell className="text-primary" /> Notifications
            </h2>
            
            <div className="space-y-4">
              {notifications?.length === 0 ? (
                <Card className="p-8 text-center text-white/50">
                  No notifications.
                </Card>
              ) : (
                notifications?.map(note => (
                  <Card 
                    key={note.id} 
                    className={`p-5 transition-colors ${note.isRead ? 'opacity-60 bg-transparent' : 'bg-primary/5 border-primary/20'}`}
                  >
                    <p className="text-sm text-white/80 mb-3">{note.message}</p>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-white/40">{format(new Date(note.createdAt!), 'MMM dd')}</span>
                      {!note.isRead && (
                        <button 
                          onClick={() => markRead.mutate(note.id)}
                          className="text-primary hover:text-white transition-colors font-medium"
                        >
                          Mark as read
                        </button>
                      )}
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
