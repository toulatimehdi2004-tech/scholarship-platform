"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingCart, Check, ShieldCheck, ArrowRight } from "lucide-react";
import StudentSidebar from "@/components/StudentSidebar";
import { useLang } from "@/lib/i18n";
import {
  SC_SERVICES,
  PROVIDER_CATEGORIES,
  getCurrentAccount,
  isPremiumStudent,
  toggleCartItem,
  getPartnerListings,
  createServiceOrders,
  type ScAccountMeta,
  type ScPartnerListing,
} from "@/lib/scPlatformStore";

export default function ServicesMarketplacePage() {
  const router = useRouter();
  const { lang } = useLang();
  const l = lang === "ar" ? "ar" : lang === "fr" ? "fr" : "en";

  const [acc, setAcc] = useState<ScAccountMeta | null>(null);
  const [partners, setPartners] = useState<ScPartnerListing[]>([]);

  useEffect(() => {
    const sync = () => {
      setAcc(getCurrentAccount());
      setPartners(getPartnerListings());
    };
    sync();
    window.addEventListener("sc_store_updated", sync);
    return () => window.removeEventListener("sc_store_updated", sync);
  }, []);

  const premium = isPremiumStudent(acc);
  const cart = acc?.cart || [];

  const handleToggleCart = (svcId: string) => {
    if (!acc) {
      router.push("/auth/login?msg=1&next=/services");
      return;
    }
    toggleCartItem(svcId);
  };

  const handleRequestIncluded = (svcId: string, title: string) => {
    if (!acc) {
      router.push("/auth/login?msg=1&next=/services");
      return;
    }
    createServiceOrders([
      {
        serviceId: svcId,
        serviceTitle: title,
        price: 0,
        providerName: "ScholarChina Advisor Team",
        includedInPremium: true,
      },
    ]);
    router.push("/cart");
  };

  const handleOrderPartner = (item: ScPartnerListing) => {
    if (!acc) {
      router.push("/auth/login?msg=1&next=/services");
      return;
    }
    createServiceOrders([
      {
        serviceId: item.id,
        serviceTitle: item.name,
        price: item.price,
        providerEmail: item.ownerEmail,
        providerName: item.company,
      },
    ]);
    router.push("/cart");
  };

  return (
    <div className="min-h-screen bg-[#0a0c12] text-[#f0f2f7] flex flex-col lg:flex-row">
      <StudentSidebar activeTab="services" />

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#b4abff]">
              OFFICIAL &amp; PARTNER MARKETPLACE
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              {l === "ar"
                ? "خدمات التقديم والترجمة والوصول إلى الصين"
                : l === "fr"
                ? "Services d'Accompagnement & Partenaires Vérifiés"
                : "Services Marketplace"}
            </h1>
            <p className="text-xs sm:text-sm text-[#949cb0] mt-1">
              {premium
                ? "⭐ Your Premium Plan includes 10 core application services at $0 extra."
                : "Order individual services à la carte — or get 10 services included in the $499 Premium Plan."}
            </p>
          </div>

          <Link
            href="/cart"
            className="px-4 py-2.5 rounded-xl bg-[#12151f] hover:bg-[#171b27] border border-[#2a3142] text-white text-xs font-bold inline-flex items-center gap-2"
          >
            <ShoppingCart className="w-4 h-4 text-[#b4abff]" />
            <span>
              {l === "ar" ? "السلة وطلباتي" : l === "fr" ? "Panier & Commandes" : "Cart & Orders"} ({cart.length})
            </span>
          </Link>
        </div>

        {/* 12 Official ScholarChina Services */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SC_SERVICES.map((svc) => {
            const included = premium && svc.premiumIncluded;
            const inCart = cart.includes(svc.id);
            return (
              <div
                key={svc.id}
                className="rounded-2xl bg-[#12151f] border border-[#1d2230] hover:border-[#2a3142] p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-2xl">{svc.icon}</span>
                    {svc.premiumIncluded && (
                      <span className="px-2 py-0.5 rounded-full bg-[#6d5ef0]/15 text-[#b4abff] font-mono text-[10px] font-bold">
                        Included in Premium
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-white">{svc.t[l]}</h3>
                  <p className="text-xs text-[#949cb0] mt-1 leading-relaxed">{svc.d[l]}</p>
                </div>

                <div className="pt-3 border-t border-[#1d2230] flex items-center justify-between gap-2">
                  <div>
                    {included ? (
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-mono text-xs font-bold">
                          INCLUDED
                        </span>
                        <s className="text-xs text-[#7e879d]">${svc.price}</s>
                      </div>
                    ) : (
                      <span className="text-lg font-extrabold text-white font-mono">
                        ${svc.price}
                      </span>
                    )}
                  </div>

                  {included ? (
                    <button
                      type="button"
                      onClick={() => handleRequestIncluded(svc.id, svc.t.en)}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                    >
                      Request now
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleToggleCart(svc.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                        inCart
                          ? "bg-[#171b27] border border-[#6d5ef0] text-[#b4abff]"
                          : "bg-[#6d5ef0] hover:bg-[#5b4be0] text-white"
                      }`}
                    >
                      {inCart ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>In cart</span>
                        </>
                      ) : (
                        <span>Add to cart</span>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Verified Partner Services (live-synced with /provider-portal!) */}
        {partners.length > 0 && (
          <section className="space-y-4 pt-4">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span>🤝</span>
                <span>
                  {l === "ar"
                    ? "خدمات من شركاء معتمدين"
                    : l === "fr"
                    ? "Services de nos partenaires vérifiés"
                    : "From Verified Partners"}
                </span>
              </h2>
              <p className="text-xs text-[#949cb0] mt-0.5">
                Funds are held in escrow until your service is delivered and confirmed.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {partners.map((p) => {
                const catObj = PROVIDER_CATEGORIES.find((c) => c.id === p.category);
                return (
                  <div
                    key={p.id}
                    className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#171b27] border border-[#2a3142] text-xs text-[#cfd5e6]">
                          {catObj ? catObj.t[l] : p.category}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[11px] font-bold">
                          <ShieldCheck className="w-3.5 h-3.5" /> Verified Partner
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-[#b4abff] mb-1">{p.company}</div>
                      <h3 className="text-base font-bold text-white">{p.name}</h3>
                      <p className="text-xs text-[#949cb0] mt-1 leading-relaxed">{p.desc}</p>
                    </div>

                    <div className="pt-3 border-t border-[#1d2230] flex items-center justify-between">
                      <span className="text-lg font-extrabold text-white font-mono">${p.price}</span>
                      <button
                        type="button"
                        onClick={() => handleOrderPartner(p)}
                        className="px-4 py-2 rounded-xl bg-[#6d5ef0] hover:bg-[#5b4be0] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Order service</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
