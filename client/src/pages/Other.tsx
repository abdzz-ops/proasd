import { Layout } from "@/components/Layout";

export default function Other() {
  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="text-4xl font-display font-bold text-white mb-12">Legal Information</h1>
        
        <div className="space-y-12">
          <section className="glass-panel p-8 rounded-3xl">
            <h2 className="text-2xl font-bold text-primary mb-6">Terms of Service</h2>
            <div className="space-y-4 text-white/70 leading-relaxed">
              <p>Welcome to Pronto Studio. By accessing our website, you agree to these Terms of Service.</p>
              <h3 className="text-lg font-semibold text-white mt-6">1. Services</h3>
              <p>We provide high-quality graphic design and video editing services (montages). Delivery times are estimates and may vary based on complexity.</p>
              <h3 className="text-lg font-semibold text-white mt-6">2. Store Credits & Refunds</h3>
              <p>Store credits are the primary currency. 1 Credit = 1 Euro or 100 Robux. All purchases of digital goods and services are final and non-refundable once work has commenced.</p>
              <h3 className="text-lg font-semibold text-white mt-6">3. Delivery</h3>
              <p>After a successful purchase, you must open a ticket on our Discord server providing your unique Order ID. Failure to do so will delay your order.</p>
            </div>
          </section>

          <section className="glass-panel p-8 rounded-3xl">
            <h2 className="text-2xl font-bold text-primary mb-6">Privacy Policy</h2>
            <div className="space-y-4 text-white/70 leading-relaxed">
              <p>We take your privacy seriously. Here is how we handle your data:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>We only collect necessary information (username, email, discord ID) to provide our services.</li>
                <li>We use cookies to maintain your login session.</li>
                <li>We do not sell your personal data to third parties.</li>
                <li>Your passwords are securely hashed before storage.</li>
              </ul>
            </div>
          </section>
        </div>
      </div>
    </Layout>
  );
}
