import { Header } from "../components/Header";
import { Footer } from "../components/Footer";

const stats = [
  { value: "170", label: "Crypto assets" },
  { value: "$8B", label: "Crypto delivered" },
  { value: "35M", label: "Accounts created" },
  { value: "180", label: "Countries supported" },
];

function AboutUs() {
  return (
    <>
      <Header></Header>
      <main id="main-content" className="flex justify-center bg-white px-6 pb-24 pt-36 md:pt-44">
        <section className="w-full max-w-5xl">
          <div className="mx-auto flex max-w-3xl flex-col gap-8 text-center">
            <h1 className="display text-[clamp(2.75rem,6vw,4.5rem)] leading-[1.02] text-charcoal">About Us</h1>
            <p className="text-[1.375rem] leading-relaxed text-charcoal md:text-2xl">
              Centuri simplifies access to buy, sell and trade crypto using
              everyday payment methods like cards, Apple Pay, PayPal and Venmo,
              while also providing simple tools to send, receive and manage
              stablecoins.
            </p>
            <p className="text-xl leading-relaxed text-subtle">
              Whether you are new to digital money or a company exploring new
              ways to use it, Centuri provides the trusted infrastructure to
              onboard users into the blockchain-based financial ecosystem safely
              and seamlessly.
            </p>
            <p className="text-xl leading-relaxed text-subtle">
              With nearly 30 million customers and powering the infrastructure
              for nearly 500 companies across the decentralized economy, Centuri
              is a key driver behind mainstream crypto adoption. It is fully
              licensed in the U.S. and regulated in the UK, EU, Canada and
              Australia—and has been certified for its enterprise-grade
              security.
            </p>
            <p className="mx-auto mt-2 border-t border-line pt-8 font-serif text-[clamp(1.75rem,3vw,2.25rem)] font-semibold text-charcoal">
              Centuri is changing payments.
            </p>
          </div>

          <dl className="mt-16 grid grid-cols-2  overflow-hidden rounded-3xl gap-0 bg-transparent text-white shadow-[0_24px_60px_-30px_rgb(17_17_17/0.5)] lg:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse items-center justify-center gap-2 bg-charcoal px-4 py-10 text-center md:py-12">
                <dt className="text-lg text-white/75">{stat.label}</dt>
                <dd className="font-display text-[clamp(2.5rem,5vw,3.5rem)] font-semibold leading-none tracking-[-0.03em]">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
      <Footer></Footer>
    </>
  );
}

export default AboutUs;
