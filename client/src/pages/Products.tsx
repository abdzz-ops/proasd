import { Layout } from "@/components/Layout";
import { Button, Card } from "@/components/ui";
import { useProducts, useCreateOrder } from "@/hooks/use-products";
import { useUser } from "@/hooks/use-auth";
import { useOrders } from "@/hooks/use-orders"; // imported correctly from order hooks, wait
import { useCreateOrder as useCreateOrderHook } from "@/hooks/use-orders";
import { Link } from "wouter";
import { Coins, CheckCircle2, Clock } from "lucide-react";

export default function Products() {
  const { data: products, isLoading } = useProducts();
  const { data: user } = useUser();
  const createOrder = useCreateOrderHook();

  const handlePurchase = (productId: number, price: number) => {
    if (!user) {
      window.location.href = "/auth";
      return;
    }
    if (user.balance < price) {
      alert("Insufficient store credits. Please top up your balance.");
      return;
    }
    if (confirm(`Are you sure you want to buy this for ${price} credits?`)) {
      createOrder.mutate(productId);
    }
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-12">
          <h1 className="text-4xl font-display font-bold text-white mb-4">Store</h1>
          <p className="text-white/50 text-lg">Purchase high quality GFX and editing services.</p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <Card key={i} className="h-80 animate-pulse bg-white/5" />
            ))}
          </div>
        ) : products?.length === 0 ? (
          <div className="text-center py-24 glass-panel rounded-3xl">
            <p className="text-white/50 text-lg">No products available at the moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products?.map((product) => (
              <Card key={product.id} className="flex flex-col">
                <div className="p-6 flex-grow">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-2xl font-bold text-white">{product.name}</h3>
                    <div className="flex items-center gap-1.5 px-3 py-1 bg-primary/20 text-primary rounded-lg font-bold">
                      <Coins className="w-4 h-4" />
                      {product.price}
                    </div>
                  </div>
                  <p className="text-white/60 mb-6 min-h-[60px]">{product.description}</p>
                  
                  <div className="space-y-3 mb-6 text-sm text-white/70">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-400" />
                      Status: {product.inStock ? "Available" : "Out of Stock"}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-blue-400" />
                      Delivery: {product.deliveryTime}
                    </div>
                  </div>
                </div>

                <div className="p-6 pt-0 mt-auto">
                  <Button 
                    className="w-full" 
                    variant={product.inStock ? "primary" : "secondary"}
                    disabled={!product.inStock || createOrder.isPending}
                    onClick={() => handlePurchase(product.id, product.price)}
                  >
                    {createOrder.isPending ? "Processing..." : product.inStock ? `Buy for ${product.price} Credits` : "Out of Stock"}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
