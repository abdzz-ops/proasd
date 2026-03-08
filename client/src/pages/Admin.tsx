import { Layout } from "@/components/Layout";
import { Button, Input, Textarea, Card } from "@/components/ui";
import { useUser } from "@/hooks/use-auth";
import { useTeam, useCreateTeamMember, useUpdateTeamOrder, useDeleteTeamMember } from "@/hooks/use-team";
import { useProducts, useCreateProduct, useDeleteProduct } from "@/hooks/use-products";
import { useOrders, useUpdateOrderStatus } from "@/hooks/use-orders";
import { useCreateNotification } from "@/hooks/use-notifications";
import { useMedia, useCreateMedia } from "@/hooks/use-media";
import { useGetUsers, useAddCredits, useRemoveCredits } from "@/hooks/use-credits";
import { useDeleteOrder } from "@/hooks/use-reviews";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Reorder } from "framer-motion";
import { GripVertical, Trash2 } from "lucide-react";

export default function Admin() {
  const { data: user, isLoading: isUserLoading } = useUser();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState(1);

  useEffect(() => {
    if (!isUserLoading && (!user || !user.isAdmin)) {
      setLocation("/");
    }
  }, [user, isUserLoading, setLocation]);

  if (!user || !user.isAdmin) return null;

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-display font-bold text-white mb-8">Admin Dashboard</h1>

        <div className="flex flex-wrap gap-2 mb-8 bg-white/5 p-1 rounded-xl w-fit">
          {[
            { id: 1, label: "Admins (Team)" },
            { id: 2, label: "Orders" },
            { id: 3, label: "Products" },
            { id: 4, label: "Montages (Media)" },
            { id: 5, label: "Credits Management" },
          ].map(t => (
            <button
              key={t.id}
              className={`px-6 py-2.5 text-sm font-semibold rounded-lg transition-all ${
                activeTab === t.id ? "bg-primary text-white shadow-lg" : "text-white/60 hover:text-white hover:bg-white/5"
              }`}
              onClick={() => setActiveTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="min-h-[500px]">
          {activeTab === 1 && <AdminTeamTab />}
          {activeTab === 2 && <AdminOrdersTab />}
          {activeTab === 3 && <AdminProductsTab />}
          {activeTab === 4 && <AdminMediaTab />}
          {activeTab === 5 && <AdminCreditsTab />}
        </div>
      </div>
    </Layout>
  );
}

function AdminTeamTab() {
  const { data: team } = useTeam();
  const createMember = useCreateTeamMember();
  const updateOrder = useUpdateTeamOrder();
  const deleteTeamMember = useDeleteTeamMember();
  
  // Local state for dragging
  const [items, setItems] = useState<any[]>([]);
  
  useEffect(() => {
    if (team) {
      setItems([...team].sort((a,b) => (a.orderIndex || 0) - (b.orderIndex || 0)));
    }
  }, [team]);

  const handleReorder = (newItems: any[]) => {
    setItems(newItems);
    const updates = newItems.map((item, index) => ({ id: item.id, orderIndex: index }));
    updateOrder.mutate(updates);
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    createMember.mutate({
      name: fd.get("name") as string,
      description: fd.get("description") as string,
      discordName: fd.get("discordName") as string,
      role: fd.get("role") as string,
      avatar: fd.get("avatar") as string || undefined,
      orderIndex: items.length,
    }, {
      onSuccess: () => (e.target as HTMLFormElement).reset()
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
      <Card className="p-6">
        <h2 className="text-xl font-bold text-white mb-6">Create Team Member</h2>
        <form onSubmit={onSubmit} className="space-y-4">
          <Input name="name" placeholder="Member Name" required />
          <Input name="role" placeholder="Role (e.g. Editor, Owner)" required />
          <Input name="discordName" placeholder="Discord Name" required />
          <Input name="avatar" placeholder="Avatar URL (Optional)" />
          <Textarea name="description" placeholder="Description (Optional)" />
          <Button type="submit" className="w-full" isLoading={createMember.isPending}>Save Profile</Button>
        </form>
      </Card>

      <div>
        <h2 className="text-xl font-bold text-white mb-6">Team Members</h2>
        <p className="text-sm text-white/50 mb-4">Drag to reorder how they appear on the homepage.</p>
        
        <Reorder.Group axis="y" values={items} onReorder={handleReorder} className="space-y-2">
          {items.map((member) => (
            <Reorder.Item key={member.id} value={member} className="glass-panel p-4 rounded-xl flex items-center justify-between cursor-grab active:cursor-grabbing border border-white/10 hover:bg-white/5">
              <div>
                <span className="font-bold text-white">{member.name}</span>
                <span className="text-primary ml-2 text-sm">{member.role}</span>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => { if(confirm("Delete this team member?")) deleteTeamMember.mutate(member.id); }}
                  className="p-1 text-white/40 hover:text-destructive transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <GripVertical className="text-white/30" />
              </div>
            </Reorder.Item>
          ))}
        </Reorder.Group>
      </div>
    </div>
  );
}

function AdminOrdersTab() {
  const { data: orders } = useOrders();
  const updateStatus = useUpdateOrderStatus();
  const createNotification = useCreateNotification();
  const deleteOrder = useDeleteOrder();

  const handleStatusChange = (id: number, newStatus: string) => {
    updateStatus.mutate({ id, status: newStatus });
  };

  const handleNotify = (userId: number, orderUid: string) => {
    const msg = prompt(`Message to send for order ${orderUid}:`);
    if (msg) {
      createNotification.mutate({ userId, message: `Order #${orderUid}: ${msg}` });
    }
  };

  return (
    <div className="space-y-4">
      {orders?.map(order => (
        <Card key={order.id} className="p-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <div className="text-sm text-white/50">Order #{order.orderUid} | User ID: {order.userId}</div>
            <div className="font-bold text-white mt-1">{order.product.name}</div>
          </div>
          
          <div className="flex items-center gap-4">
            <select 
              className="bg-background border border-white/20 text-white rounded-lg px-3 py-2 outline-none focus:border-primary"
              value={order.status || "Pending"}
              onChange={(e) => handleStatusChange(order.id, e.target.value)}
              disabled={updateStatus.isPending}
            >
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
            
            <Button variant="outline" size="sm" onClick={() => handleNotify(order.userId, order.orderUid)}>
              Message User
            </Button>

            <button 
              onClick={() => { if(confirm("Delete this order?")) deleteOrder.mutate(order.id); }}
              className="p-2 text-white/40 hover:text-destructive transition-colors"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </Card>
      ))}
      {orders?.length === 0 && <div className="text-white/50 text-center py-12">No orders found.</div>}
    </div>
  );
}

function AdminProductsTab() {
  const { data: products } = useProducts();
  const createProduct = useCreateProduct();
  const deleteProduct = useDeleteProduct();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    createProduct.mutate({
      name: fd.get("name") as string,
      description: fd.get("description") as string,
      price: parseInt(fd.get("price") as string),
      discordLink: fd.get("discordLink") as string,
      deliveryTime: fd.get("deliveryTime") as string,
      inStock: fd.get("inStock") === "true"
    }, {
      onSuccess: () => (e.target as HTMLFormElement).reset()
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
      <Card className="p-6">
        <h2 className="text-xl font-bold text-white mb-6">Add Product</h2>
        <form onSubmit={onSubmit} className="space-y-4">
          <Input name="name" placeholder="Product Name" required />
          <Textarea name="description" placeholder="Product Description" required />
          <Input type="number" name="price" placeholder="Price (Credits)" required />
          <Input name="discordLink" placeholder="Discord Invite Link" required />
          <Input name="deliveryTime" placeholder="Delivery Time (e.g. 2-3 Days)" required />
          
          <div className="flex items-center gap-3 bg-white/5 p-3 rounded-xl border border-white/10">
            <label className="text-sm font-medium text-white flex-1 cursor-pointer" htmlFor="inStock">In Stock / Available</label>
            <select name="inStock" id="inStock" className="bg-background text-white rounded px-2 py-1 outline-none">
              <option value="true">True</option>
              <option value="false">False</option>
            </select>
          </div>
          
          <Button type="submit" className="w-full" isLoading={createProduct.isPending}>Publish Product</Button>
        </form>
      </Card>

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-white mb-6">Live Products</h2>
        {products?.map(p => (
          <Card key={p.id} className="p-4 flex justify-between items-center border border-white/5">
            <div>
              <div className="font-bold text-white">{p.name}</div>
              <div className="text-sm text-primary">{p.price} Credits</div>
            </div>
            <button 
              onClick={() => { if(confirm("Delete this product?")) deleteProduct.mutate(p.id); }}
              className="p-2 text-white/40 hover:text-destructive transition-colors"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </Card>
        ))}
      </div>
    </div>
  );
}

function AdminMediaTab() {
  const { data: media } = useMedia();
  const createMedia = useCreateMedia();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    createMedia.mutate({
      title: fd.get("title") as string,
      description: fd.get("description") as string,
      url: fd.get("url") as string,
      type: fd.get("type") as string,
    }, {
      onSuccess: () => (e.target as HTMLFormElement).reset()
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
      <Card className="p-6">
        <h2 className="text-xl font-bold text-white mb-6">Add Media</h2>
        <form onSubmit={onSubmit} className="space-y-4">
          <Input name="title" placeholder="Title" required />
          <Textarea name="description" placeholder="Description (Optional)" />
          <div className="flex gap-4">
            <select name="type" className="bg-background/50 border border-white/10 text-white rounded-xl px-4 outline-none focus:border-primary">
              <option value="video">Video (YouTube URL)</option>
              <option value="photo">Photo (Image URL)</option>
            </select>
            <Input name="url" placeholder="URL Link" className="flex-1" required />
          </div>
          <Button type="submit" className="w-full" isLoading={createMedia.isPending}>Publish Media</Button>
        </form>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        {media?.map(m => (
          <Card key={m.id} className="aspect-video bg-black relative group overflow-hidden border border-white/10">
            {m.type === 'photo' ? (
              <img src={m.url} alt={m.title} className="w-full h-full object-cover opacity-50 group-hover:opacity-100 transition-opacity" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-white/5">
                <Play className="w-8 h-8 text-white/50" />
              </div>
            )}
            <div className="absolute bottom-0 left-0 w-full p-2 bg-gradient-to-t from-black/90 to-transparent">
              <div className="text-xs font-bold text-white truncate">{m.title}</div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function AdminCreditsTab() {
  const { data: users } = useGetUsers();
  const addCredits = useAddCredits();
  const removeCredits = useRemoveCredits();
  const [action, setAction] = useState<"add" | "remove" | null>(null);
  const [uid, setUid] = useState("");
  const [amount, setAmount] = useState("");
  const [confirmedUser, setConfirmedUser] = useState<any>(null);

  const handleAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid || !amount) return;
    
    const uidStr = uid.startsWith("#") ? uid : "#" + uid;
    const user = users?.find(u => u.uid === uidStr);
    if (!user) {
      alert("User not found");
      return;
    }
    
    setConfirmedUser(user);
  };

  const handleConfirm = () => {
    if (!action || !confirmedUser) return;
    
    if (action === "add") {
      addCredits.mutate({ uid: confirmedUser.uid, amount: parseInt(amount) }, {
        onSuccess: () => {
          setUid("");
          setAmount("");
          setAction(null);
          setConfirmedUser(null);
        }
      });
    } else {
      removeCredits.mutate({ uid: confirmedUser.uid, amount: parseInt(amount) }, {
        onSuccess: () => {
          setUid("");
          setAmount("");
          setAction(null);
          setConfirmedUser(null);
        }
      });
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Add Credits */}
        <Card className="p-6 border-primary/20">
          <h2 className="text-xl font-bold text-white mb-6">Add Credits</h2>
          {!confirmedUser ? (
            <form onSubmit={handleAction} className="space-y-4">
              <Input 
                placeholder="User ID (e.g., 1 or #1)" 
                value={uid}
                onChange={(e) => setUid(e.target.value)}
                required 
              />
              <Input 
                type="number" 
                placeholder="Amount" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required 
              />
              <Button type="submit" className="w-full" onClick={() => setAction("add")}>
                Next
              </Button>
            </form>
          ) : action === "add" ? (
            <div className="space-y-4">
              <div className="bg-white/5 p-4 rounded-lg border border-white/10">
                <p className="text-white/60 text-sm mb-2">Confirm Details:</p>
                <p className="text-white font-bold">{confirmedUser.username}</p>
                <p className="text-primary mt-1">+{amount} Credits</p>
                <p className="text-white/50 text-sm mt-2">New Balance: {confirmedUser.balance + parseInt(amount)}</p>
              </div>
              <Button onClick={handleConfirm} className="w-full" isLoading={addCredits.isPending}>
                Confirm Add
              </Button>
              <Button variant="outline" onClick={() => setConfirmedUser(null)} className="w-full">
                Cancel
              </Button>
            </div>
          ) : null}
        </Card>

        {/* Remove Credits */}
        <Card className="p-6 border-destructive/20">
          <h2 className="text-xl font-bold text-white mb-6">Remove Credits</h2>
          {!confirmedUser ? (
            <form onSubmit={handleAction} className="space-y-4">
              <Input 
                placeholder="User ID (e.g., 1 or #1)" 
                value={uid}
                onChange={(e) => setUid(e.target.value)}
                required 
              />
              <Input 
                type="number" 
                placeholder="Amount" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required 
              />
              <Button type="submit" className="w-full" onClick={() => setAction("remove")} variant="destructive">
                Next
              </Button>
            </form>
          ) : action === "remove" ? (
            <div className="space-y-4">
              <div className="bg-white/5 p-4 rounded-lg border border-white/10">
                <p className="text-white/60 text-sm mb-2">Confirm Details:</p>
                <p className="text-white font-bold">{confirmedUser.username}</p>
                <p className="text-destructive mt-1">-{amount} Credits</p>
                <p className="text-white/50 text-sm mt-2">New Balance: {Math.max(0, confirmedUser.balance - parseInt(amount))}</p>
              </div>
              <Button onClick={handleConfirm} className="w-full" isLoading={removeCredits.isPending} variant="destructive">
                Confirm Remove
              </Button>
              <Button variant="outline" onClick={() => setConfirmedUser(null)} className="w-full">
                Cancel
              </Button>
            </div>
          ) : null}
        </Card>

        {/* User List */}
        <Card className="p-6">
          <h2 className="text-xl font-bold text-white mb-6">Users</h2>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {users?.map(u => (
              <div key={u.id} className="bg-white/5 p-3 rounded-lg border border-white/10 text-sm">
                <p className="text-white font-medium">{u.username}</p>
                <p className="text-primary">{u.uid}</p>
                <p className="text-white/60 mt-1">Balance: {u.balance}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
