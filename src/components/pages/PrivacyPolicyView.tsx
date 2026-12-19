/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from "react";
import { ViewState } from "../../types";
import { ArrowLeft, Mail, Phone, MapPin, ShieldCheck } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

interface PrivacyPolicyViewProps {
  setView: (view: ViewState) => void;
}

interface PolicySection {
  number: string;
  title: string;
  body?: string;
  bullets?: string[];
}

const ENGLISH_SECTIONS: PolicySection[] = [
  {
    number: "01",
    title: "Information We Collect",
    body: "When you visit our showroom or website, create an account, place an order, or book a bridal or video consultation, we may collect your name, email address, phone or WhatsApp number, shipping and billing addresses, order history, and any custom blouse tailoring or saree preferences you share. If you sign in with Google, we receive your basic profile details (name, email address, and profile photo) from Google. If you contact us through email, phone, WhatsApp, Instagram, or Facebook, we retain that correspondence to serve you better.",
  },
  {
    number: "02",
    title: "How We Use Your Information",
    bullets: [
      "To process, tailor, and fulfill your Banarasi saree orders and custom bridal requests.",
      "To communicate order confirmations, invoices, shipping updates, and silk and zari after-care guidance.",
      "To coordinate showroom appointments, virtual video sittings, and WhatsApp consultations.",
      "To send you occasional dispatches about private collections and master weaver stories, if you have opted in.",
      "To improve our storefront experience and understand how patrons discover Banarasi Zari House.",
      "To comply with legal, tax, and artisan trade or export obligations.",
    ],
  },
  {
    number: "03",
    title: "Data Security",
    body: "Every piece of information you share with us is treated with the same reverence we extend to our Varanasi weaving heritage. We do not sell, trade, or rent your personal data to third parties. Information is transmitted over encrypted HTTPS connections, stored securely via Supabase with access controls, and accessed only by authorized members of the Banarasi Zari House team on a need-to-know basis. Payment card, UPI, and banking details are handled directly by Razorpay and are never stored on our servers.",
  },
  {
    number: "04",
    title: "Cookies & Local Storage",
    body: "Our website uses minimal, essential cookies and browser local storage to keep your shopping bag, curated wishlist, language preference (English or Hindi), sign-in session, and catalog cache working smoothly. We do not deploy intrusive third-party tracking or advertising cookies. You may clear or disable cookies and site storage at any time through your browser settings, though features such as cart persistence or staying signed in may be affected.",
  },
  {
    number: "05",
    title: "Third-Party Services",
    body: "We share limited information only with trusted partners strictly required to operate our storefront and deliver your order:",
    bullets: [
      "Razorpay — for secure online payment processing and payment verification.",
      "Supabase — for account authentication, database storage, and catalog media hosting.",
      "Google OAuth — only when you choose to sign in using Continue with Google.",
      "Shipping and courier carriers — strictly to pack, insure, and deliver your saree.",
      "Netlify — for secure website hosting and serverless API delivery.",
      "WhatsApp and social media platforms — when you choose to contact us or book a video shopping sitting.",
    ],
  },
  {
    number: "06",
    title: "Your Rights",
    bullets: [
      "Request access to the personal data we hold about you.",
      "Request correction or deletion of your account and personal information.",
      "Withdraw consent for newsletter or marketing communications at any time.",
      "Lodge a complaint with a relevant data protection authority, including under India's Digital Personal Data Protection Act, 2023.",
    ],
  },
];

const HINDI_SECTIONS: PolicySection[] = [
  {
    number: "01",
    title: "हम कौन सी जानकारी एकत्र करते हैं",
    body: "जब आप हमारे शोरूम या वेबसाइट पर आते हैं, खाता बनाते हैं, ऑर्डर देते हैं, या ब्राइडल अथवा वीडियो परामर्श बुक करते हैं, तो हम आपका नाम, ईमेल पता, फोन या व्हाट्सएप नंबर, शिपिंग और बिलिंग पता, ऑर्डर इतिहास, और कस्टम ब्लाउज़ सिलाई या साड़ी से जुड़ी आपकी प्राथमिकताएँ एकत्र कर सकते हैं। यदि आप गूगल से साइन इन करते हैं, तो हमें गूगल से आपकी मूल प्रोफ़ाइल जानकारी (नाम, ईमेल पता और प्रोफ़ाइल फ़ोटो) प्राप्त होती है। ईमेल, फोन, व्हाट्सएप, इंस्टाग्राम या फेसबुक के माध्यम से संपर्क करने पर हम बेहतर सेवा देने हेतु उस संवाद को सुरक्षित रखते हैं।",
  },
  {
    number: "02",
    title: "हम आपकी जानकारी का उपयोग कैसे करते हैं",
    bullets: [
      "आपके बनारसी साड़ी ऑर्डर और कस्टम ब्राइडल अनुरोधों को प्रोसेस, तैयार और पूरा करने के लिए।",
      "ऑर्डर पुष्टि, चालान (इनवॉइस), शिपिंग अपडेट और रेशम व ज़री की देखभाल से जुड़ी जानकारी देने के लिए।",
      "शोरूम अपॉइंटमेंट, वर्चुअल वीडियो सिटिंग और व्हाट्सएप परामर्श के समन्वय के लिए।",
      "यदि आपने सहमति दी है, तो निजी संग्रहों और मास्टर बुनकरों की कहानियों के बारे में कभी-कभी सूचना भेजने के लिए।",
      "हमारे वेबसाइट अनुभव को बेहतर बनाने और यह समझने के लिए कि ग्राहक बनारसी ज़री हाउस तक कैसे पहुँचते हैं।",
      "कानूनी, कर (टैक्स) और कारीगर व्यापार अथवा निर्यात संबंधी दायित्वों का पालन करने के लिए।",
    ],
  },
  {
    number: "03",
    title: "डेटा सुरक्षा",
    body: "आप हमारे साथ जो भी जानकारी साझा करते हैं, उसका सम्मान हम अपनी वाराणसी बुनाई परंपरा की तरह ही करते हैं। हम आपका व्यक्तिगत डेटा किसी तीसरे पक्ष को न बेचते हैं, न ही उसका व्यापार या किराया करते हैं। जानकारी एन्क्रिप्टेड HTTPS कनेक्शन से भेजी जाती है, Supabase पर सुरक्षा नियंत्रणों के साथ संग्रहीत रहती है, और केवल अधिकृत बनारसी ज़री हाउस टीम सदस्यों को आवश्यकतानुसार उपलब्ध होती है। कार्ड, UPI और बैंकिंग विवरण सीधे Razorpay द्वारा प्रोसेस किए जाते हैं और हमारे सर्वर पर कभी संग्रहीत नहीं होते।",
  },
  {
    number: "04",
    title: "कुकीज़ और लोकल स्टोरेज",
    body: "हमारी वेबसाइट आपके शॉपिंग बैग, विशलिस्ट, भाषा पसंद (अंग्रेज़ी या हिन्दी), लॉगिन सत्र और कैटलॉग कैश को सुचारु रूप से चलाने के लिए न्यूनतम, आवश्यक कुकीज़ और ब्राउज़र लोकल स्टोरेज का उपयोग करती है। हम दखल देने वाली तृतीय-पक्ष ट्रैकिंग या विज्ञापन कुकीज़ का उपयोग नहीं करते। आप अपनी ब्राउज़र सेटिंग्स से किसी भी समय कुकीज़ या साइट स्टोरेज को बंद या साफ़ कर सकते हैं, हालाँकि इससे कार्ट या लॉगिन सत्र सुरक्षित रखने जैसी सुविधाएँ प्रभावित हो सकती हैं।",
  },
  {
    number: "05",
    title: "तृतीय-पक्ष सेवाएँ",
    body: "हम सीमित जानकारी केवल उन्हीं विश्वसनीय साझेदारों के साथ साझा करते हैं जो हमारी वेबसाइट संचालन और आपके ऑर्डर की डिलीवरी के लिए आवश्यक हैं:",
    bullets: [
      "Razorpay — सुरक्षित ऑनलाइन भुगतान प्रोसेसिंग और सत्यापन के लिए।",
      "Supabase — खाता प्रमाणीकरण (ऑथेंटिकेशन), डेटाबेस स्टोरेज और कैटलॉग मीडिया होस्टिंग के लिए।",
      "Google OAuth — केवल तब जब आप 'गूगल के साथ जारी रखें' का विकल्प चुनते हैं।",
      "शिपिंग और कूरियर पार्टनर्स — केवल आपकी साड़ी की सुरक्षित पैकिंग और डिलीवरी के लिए।",
      "Netlify — सुरक्षित वेबसाइट होस्टिंग और सर्वरलेस API संचालन के लिए।",
      "व्हाट्सएप और सोशल मीडिया प्लेटफ़ॉर्म — जब आप स्वयं हमसे संपर्क करते हैं या वीडियो शॉपिंग सिटिंग बुक करते हैं।",
    ],
  },
  {
    number: "06",
    title: "आपके अधिकार",
    bullets: [
      "हमारे पास आपके बारे में संग्रहीत व्यक्तिगत डेटा तक पहुँच का अनुरोध करना।",
      "अपने खाते और व्यक्तिगत जानकारी में सुधार या उसे हटाने का अनुरोध करना।",
      "न्यूज़लेटर या मार्केटिंग संदेशों के लिए अपनी सहमति किसी भी समय वापस लेना।",
      "भारत के डिजिटल व्यक्तिगत डेटा संरक्षण अधिनियम, 2023 सहित संबंधित डेटा सुरक्षा प्राधिकरण के समक्ष शिकायत दर्ज करना।",
    ],
  },
];

export default function PrivacyPolicyView({ setView }: PrivacyPolicyViewProps) {
  const { language } = useLanguage();
  const isHi = language === "hi";
  const sections = isHi ? HINDI_SECTIONS : ENGLISH_SECTIONS;

  useEffect(() => {
    document.title = isHi
      ? "गोपनीयता नीति | बनारसी ज़री हाउस"
      : "Privacy Policy | Banarasi Zari House";
    const meta =
      document.querySelector('meta[name="description"]') ||
      document.createElement("meta");
    (meta as HTMLMetaElement).name = "description";
    (meta as HTMLMetaElement).content =
      "Privacy Policy for Banarasi Zari House — how we collect, use, and protect your personal information when you shop our authentic Banarasi silk sarees.";
    if (!document.querySelector('meta[name="description"]')) {
      document.head.appendChild(meta);
    }
  }, [isHi]);

  return (
    <div
      className="bg-[#FDFBF7] min-h-screen py-14 sm:py-20 px-4 sm:px-6 lg:px-8 font-sans"
      id="privacy-policy-container"
    >
      <div className="max-w-4xl mx-auto space-y-12 sm:space-y-16">
        {/* Back link */}
        <div>
          <button
            type="button"
            onClick={() => setView("home")}
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] font-semibold text-brand-warm-gray hover:text-brand-maroon transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {isHi ? "होम पर लौटें" : "Back to Home"}
          </button>
        </div>

        {/* Header */}
        <header className="text-center space-y-4 border-b border-brand-gold/20 pb-10 sm:pb-12">
          <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.25em] uppercase text-brand-gold-dark font-bold">
            <ShieldCheck className="w-3.5 h-3.5 text-brand-gold" />
            {isHi ? "कानूनी और पारदर्शिता" : "Legal & Transparency"}
          </span>

          <h1 className="serif-heading text-4xl sm:text-5xl lg:text-6xl text-brand-maroon font-serif font-light leading-tight">
            {isHi ? (
              <>
                गोपनीयता <span className="italic text-brand-gold-dark">नीति</span>
              </>
            ) : (
              <>
                Privacy <span className="italic text-brand-gold-dark">Policy</span>
              </>
            )}
          </h1>

          <p className="text-[11px] sm:text-xs text-brand-warm-gray font-mono tracking-wide">
            {isHi
              ? "प्रभावी तिथि: दिसंबर 2026  ·  बनारसी ज़री हाउस (banarasizarihouse.in)"
              : "Effective: December 2026  ·  Banarasi Zari House (banarasizarihouse.in)"}
          </p>

          <div className="w-16 h-0.5 bg-brand-gold mx-auto my-4" />

          <p className="text-sm sm:text-base text-brand-warm-gray max-w-2xl mx-auto leading-relaxed font-light">
            {isHi
              ? "बनारसी ज़री हाउस में, आपका विश्वास हमारे लिए उतना ही मूल्यवान है जितना कि हमारा शुद्ध रेशम और असली ज़री। यह नीति सरल और ईमानदार शब्दों में बताती है कि हम कौन सी जानकारी एकत्र करते हैं, उसका उपयोग क्यों करते हैं, और उसे कैसे सुरक्षित रखते हैं।"
              : "At Banarasi Zari House, your trust is as precious to us as the pure silk and genuine zari we weave with. This policy explains — plainly and honestly — what information we collect, why we collect it, and how we keep it safe."}
          </p>
        </header>

        {/* Numbered Policy Sections */}
        <div className="space-y-8 sm:space-y-10">
          {sections.map((section) => (
            <section
              key={section.number}
              className="bg-[#FAF7F2] border border-brand-gold/20 p-6 sm:p-9 space-y-4"
            >
              <div className="flex items-baseline gap-4 border-b border-brand-gold/15 pb-3">
                <span className="font-mono text-xs sm:text-sm font-bold text-brand-gold tracking-widest flex-shrink-0">
                  {section.number}
                </span>
                <h2 className="serif-heading text-xl sm:text-2xl text-brand-maroon font-serif font-medium tracking-wide">
                  {section.title}
                </h2>
              </div>

              {section.body && (
                <p className="text-xs sm:text-sm text-[#4A3F3A] leading-relaxed font-light">
                  {section.body}
                </p>
              )}

              {section.bullets && (
                <ul className="space-y-2.5 pt-1">
                  {section.bullets.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-xs sm:text-sm text-[#4A3F3A] leading-relaxed font-light"
                    >
                      <span
                        className="text-brand-gold text-[10px] mt-1.5 flex-shrink-0"
                        aria-hidden="true"
                      >
                        ◆
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {/* 07 Contact Us */}
          <section className="bg-[#1C050E] text-[#F9F5F0] border border-brand-gold/30 p-6 sm:p-9 space-y-5">
            <div className="flex items-baseline gap-4 border-b border-brand-gold/20 pb-3">
              <span className="font-mono text-xs sm:text-sm font-bold text-brand-gold tracking-widest flex-shrink-0">
                07
              </span>
              <h2 className="serif-heading text-xl sm:text-2xl text-brand-ivory font-serif font-medium tracking-wide">
                {isHi ? "संपर्क करें" : "Contact Us"}
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-[#D6C8C0] leading-relaxed font-light">
              {isHi
                ? "गोपनीयता से जुड़े किसी भी प्रश्न या अनुरोध के लिए कृपया नीचे दिए गए माध्यमों से हमसे संपर्क करें। हम 3 कार्य दिवसों के भीतर उत्तर देने का प्रयास करते हैं।"
                : "For any privacy-related questions, requests, or concerns, please reach out to us using the details below. We endeavour to respond within 3 working days."}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-2">
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-brand-gold flex-shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs min-w-0">
                  <span className="block uppercase tracking-widest text-[9px] text-brand-gold font-bold">
                    {isHi ? "ईमेल" : "Email"}
                  </span>
                  <a
                    href="mailto:banarasizarihouse@gmail.com"
                    className="text-brand-ivory hover:text-brand-gold underline break-all transition"
                  >
                    banarasizarihouse@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-brand-gold flex-shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs">
                  <span className="block uppercase tracking-widest text-[9px] text-brand-gold font-bold">
                    {isHi ? "फोन / व्हाट्सएप" : "Phone / WhatsApp"}
                  </span>
                  <a
                    href="tel:+917525051124"
                    className="text-brand-ivory hover:text-brand-gold font-mono transition"
                  >
                    +91 75250 51124
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-brand-gold flex-shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs">
                  <span className="block uppercase tracking-widest text-[9px] text-brand-gold font-bold">
                    {isHi ? "शोरूम" : "Showroom"}
                  </span>
                  <address className="not-italic text-[#D6C8C0] leading-relaxed">
                    Vishwanath Gali, Kotwalipura, Lahori Tola, Varanasi, Uttar Pradesh 221001, India
                  </address>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setView("contact")}
                className="inline-flex items-center gap-2 border border-brand-gold/50 hover:bg-brand-gold hover:text-[#1C050E] text-brand-gold text-[10px] sm:text-[11px] uppercase tracking-[0.2em] font-bold px-6 py-3 transition cursor-pointer"
              >
                {isHi ? "संपर्क पृष्ठ पर जाएँ" : "Go to Contact Page"}
              </button>
            </div>
          </section>
        </div>

        {/* Bottom Note */}
        <p className="text-center text-[11px] text-brand-warm-gray font-light leading-relaxed pt-2">
          {isHi
            ? "हम समय-समय पर इस नीति को अपडेट कर सकते हैं। किसी भी महत्वपूर्ण बदलाव को इस पृष्ठ पर नई प्रभावी तिथि के साथ प्रकाशित किया जाएगा।"
            : "We may update this Privacy Policy from time to time. Any material changes will be reflected on this page with an updated effective date."}
        </p>
      </div>
    </div>
  );
}
