/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, FormEvent } from "react";
import { ViewState } from "../types";
import { ArrowRight, ShieldCheck, Gem, UserCheck, CheckCircle2 } from "lucide-react";

const InstagramIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const FacebookIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);
import { useLanguage } from "../context/LanguageContext";

interface FooterProps {
  setView: (view: ViewState) => void;
}

export default function Footer({ setView }: FooterProps) {
  const { language, t } = useLanguage();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail("");
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  const navTo = (view: ViewState) => {
    setView(view);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-[#1C050E] text-[#F9F5F0] overflow-hidden relative" id="footer-container">
      {/* Decorative large background text */}
      <div className="absolute top-0 left-0 w-full overflow-hidden pointer-events-none opacity-[0.03] select-none flex justify-center">
        <h2 className="text-[clamp(1.85rem,7.8vw,8.5rem)] tracking-[0.06em] leading-none font-serif text-brand-gold whitespace-nowrap">BANARASI ZARI HOUSE</h2>
      </div>

      {/* ── Premium Newsletter & Story Section ─────────────────────── */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-28 border-b border-brand-gold/10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-14 lg:gap-24 items-center">
          
          {/* Story & Promise */}
          <div className="space-y-4 sm:space-y-6 lg:space-y-8">
            <h3 className="serif-heading text-2xl sm:text-4xl lg:text-6xl font-light text-brand-ivory leading-tight">
              {language === "hi" ? (
                <>
                  रेशम राजवंश का <br />
                  <span className="italic text-brand-gold font-serif">संरक्षण।</span>
                </>
              ) : (
                <>
                  Preserving the <br />
                  <span className="italic text-brand-gold font-serif">Silk Dynasty.</span>
                </>
              )}
            </h3>
            <p className="text-xs sm:text-sm lg:text-base text-brand-warm-gray leading-relaxed max-w-md font-light">
              {t("foot_desc")}
            </p>
            <div className="grid grid-cols-2 gap-3 sm:gap-6 pt-1 sm:pt-4">
              <div className="flex items-start gap-2 sm:gap-3">
                <Gem className="w-4 h-4 sm:w-5 sm:h-5 text-brand-gold flex-shrink-0 mt-0.5" />
                <span className="text-[11px] sm:text-xs text-[#C7B7AE] font-medium leading-snug sm:leading-relaxed">
                  {language === "hi" ? "वाराणसी की असली बनारसी बुनाई और उत्तम ज़री" : "Authentic Banarasi Weaves & Fine Zari"}
                </span>
              </div>
              <div className="flex items-start gap-2 sm:gap-3">
                <UserCheck className="w-4 h-4 sm:w-5 sm:h-5 text-brand-gold flex-shrink-0 mt-0.5" />
                <span className="text-[11px] sm:text-xs text-[#C7B7AE] font-medium leading-snug sm:leading-relaxed">
                  {language === "hi" ? "75% सीधा कारीगर लाभ साझाकरण" : "75% Direct Artisan Profit Share"}
                </span>
              </div>
            </div>
          </div>

          {/* Oversized Newsletter Signup */}
          <div className="bg-brand-sand/5 border border-brand-gold/20 p-4 sm:p-8 lg:p-12 backdrop-blur-sm rounded-sm">
            <h4 className="text-[9px] sm:text-[10px] tracking-[0.25em] sm:tracking-[0.3em] uppercase text-brand-gold font-bold mb-2 sm:mb-4">
              {language === "hi" ? "गिल्ड में शामिल हों" : "Join The Guild"}
            </h4>
            <p className="font-serif text-base sm:text-xl lg:text-2xl text-brand-ivory mb-4 sm:mb-8 leading-snug">
              {language === "hi" 
                ? "निजी संग्रहों, करघा प्रेषणों और विशेष मास्टर बुनकर साक्षात्कारों तक पहुंच प्राप्त करें।" 
                : "Gain access to private collections, atelier dispatches, and exclusive master weaver interviews."}
            </p>
            
            <form onSubmit={handleSubscribe} className="relative flex flex-col sm:flex-row gap-2.5 sm:gap-4">
              <input
                type="email"
                placeholder={language === "hi" ? "अपना ईमेल पता दर्ज करें" : "Enter your email address"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 bg-transparent border-b-2 border-brand-gold/30 text-[#F9F5F0] placeholder-[#7E726B] text-sm sm:text-lg focus:outline-none focus:border-brand-gold transition-colors py-2 sm:py-3"
                required
                id="newsletter-email-input"
              />
              <button 
                type="submit" 
                className={`flex items-center justify-center gap-2 px-6 sm:px-8 py-2.5 sm:py-4 font-bold uppercase tracking-widest text-[10px] sm:text-xs transition-all duration-300 ${
                  subscribed ? "bg-emerald-600 text-white" : "bg-brand-gold text-brand-maroon hover:bg-white"
                }`}
                id="newsletter-btn"
              >
                {subscribed ? (
                  <>{language === "hi" ? "शामिल हुए" : "Joined"}</>
                ) : (
                  <>{language === "hi" ? "सदस्यता लें" : "Subscribe"}</>
                )}
              </button>
            </form>
            <p className="text-[9px] sm:text-[10px] text-[#7E726B] mt-3 sm:mt-6 font-mono tracking-wide">
              {language === "hi" ? "हम आपके इनबॉक्स का सम्मान करते हैं। किसी भी समय अनसब्सक्राइब करें।" : "We respect your inbox. Unsubscribe at any time."}
            </p>
          </div>
        </div>
      </div>

      {/* ── Main Navigation Grid ───────────────────────────────────── */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16 grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-7 sm:gap-10 lg:gap-8">
        
        {/* Explore */}
        <div>
          <h4 className="font-sans text-[10px] tracking-[0.2em] uppercase text-brand-gold font-bold mb-3 sm:mb-6">
            {language === "hi" ? "एक्सप्लोर" : "Explore"}
          </h4>
          <ul className="space-y-2.5 sm:space-y-4">
            {["home", "shop", "collections", "artisan-stories"].map((v) => {
              const navKeys: Record<string, string> = {
                "home": "nav_home",
                "shop": "nav_shop",
                "collections": "nav_collections",
                "artisan-stories": "nav_artisans"
              };
              return (
                <li key={v}>
                  <button
                    onClick={() => navTo(v as ViewState)}
                    className="text-[11px] sm:text-xs text-[#C7B7AE] hover:text-[#F9F5F0] hover:translate-x-1 transition-all tracking-wider sm:tracking-widest uppercase font-semibold cursor-pointer text-left"
                  >
                    {t(navKeys[v] || v)}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* About */}
        <div>
          <h4 className="font-sans text-[10px] tracking-[0.2em] uppercase text-brand-gold font-bold mb-3 sm:mb-6">
            {language === "hi" ? "ब्रांड के बारे में" : "About the Brand"}
          </h4>
          <ul className="space-y-2.5 sm:space-y-4">
            {(language === "hi" 
              ? ["हमारी कहानी", "बुनाई की तकनीक", "तीन महिला संस्थापक"] 
              : ["Our Story", "Weaving Techniques", "Three Women Founders"]
            ).map((item) => (
              <li key={item}>
                <button 
                  onClick={() => navTo("about")} 
                  className="text-[11px] sm:text-xs text-[#C7B7AE] hover:text-[#F9F5F0] hover:translate-x-1 transition-all tracking-wider sm:tracking-widest uppercase font-semibold cursor-pointer text-left"
                >
                  {item}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Support */}
        <div>
          <h4 className="font-sans text-[10px] tracking-[0.2em] uppercase text-brand-gold font-bold mb-3 sm:mb-6">
            {language === "hi" ? "सहायता" : "Support"}
          </h4>
          <ul className="space-y-2.5 sm:space-y-4">
            {(language === "hi"
              ? ["संपर्क करें", "शिपिंग और रिटर्न", "वर्चुअल सिटिंग"]
              : ["Contact Us", "Shipping & Returns", "Virtual Sittings"]
            ).map((item) => (
              <li key={item}>
                <button 
                  onClick={() => navTo("contact")} 
                  className="text-[11px] sm:text-xs text-[#C7B7AE] hover:text-[#F9F5F0] hover:translate-x-1 transition-all tracking-wider sm:tracking-widest uppercase font-semibold cursor-pointer text-left"
                >
                  {item}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Social & Contact */}
        <div>
          <h4 className="font-sans text-[10px] tracking-[0.2em] uppercase text-brand-gold font-bold mb-3 sm:mb-6">
            {language === "hi" ? "जुड़ें" : "Connect"}
          </h4>
          <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-8">
            <a href="https://www.instagram.com/banarasizarihouse/" target="_blank" rel="noopener noreferrer" aria-label="Banarasi Zari House on Instagram" className="p-2 sm:p-3 bg-brand-sand/10 hover:bg-brand-gold text-brand-gold hover:text-brand-maroon rounded-full transition-all duration-300">
              <InstagramIcon className="w-4 h-4 sm:w-5 sm:h-5" />
            </a>
            <a href="https://www.facebook.com/profile.php?id=61597565079666" target="_blank" rel="noopener noreferrer" aria-label="Banarasi Zari House on Facebook" className="p-2 sm:p-3 bg-brand-sand/10 hover:bg-brand-gold text-brand-gold hover:text-brand-maroon rounded-full transition-all duration-300">
              <FacebookIcon className="w-4 h-4 sm:w-5 sm:h-5" />
            </a>
          </div>
          <address className="not-italic space-y-1 sm:space-y-2">
            <span className="block text-[11px] sm:text-xs text-[#C7B7AE] font-mono leading-relaxed">
              Vishwanath Gali, Kotwalipura,<br />
              Lahori Tola, Varanasi,<br />
              Uttar Pradesh 221001
            </span>
            <span className="block text-[11px] sm:text-xs text-brand-gold font-mono tracking-tight">
              +91 75250 51124
            </span>
          </address>
        </div>

      </div>

      {/* ── Bottom Underbar ────────────────────────────────────────── */}
      <div className="border-t border-brand-gold/10 py-5 sm:py-8 px-4 sm:px-6 lg:px-8 text-[#7E726B] text-[9px] sm:text-[10px] tracking-[0.12em] sm:tracking-[0.15em] uppercase font-bold relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row justify-between items-center gap-3.5 sm:gap-6 text-center lg:text-left">
          <div className="flex flex-col lg:flex-row items-center gap-2 sm:gap-4">
            <img src="/bzh_emblem_transparent.png" alt="Banarasi Zari House Logo" className="h-9 sm:h-11 w-auto opacity-85" />
            <p>© {new Date().getFullYear()} {t("foot_rights")}</p>
          </div>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 sm:gap-8">
            <a
              href="/artisan-security-code"
              onClick={(e) => {
                e.preventDefault();
                navTo("artisan-security-code");
              }}
              className="hover:text-brand-gold transition cursor-pointer"
            >
              {language === "hi" ? "कारीगर सुरक्षा कोड" : "Security Code of Artisans"}
            </a>
            <a
              href="/privacy-policy"
              onClick={(e) => {
                e.preventDefault();
                navTo("privacy-policy");
              }}
              className="hover:text-brand-gold transition cursor-pointer"
            >
              {language === "hi" ? "गोपनीयता नीति" : "Privacy Policy"}
            </a>
            <a
              href="/terms-of-service"
              onClick={(e) => {
                e.preventDefault();
                navTo("terms-of-service");
              }}
              className="hover:text-brand-gold transition cursor-pointer"
            >
              {language === "hi" ? "सेवा की शर्तें" : "Terms of Service"}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
