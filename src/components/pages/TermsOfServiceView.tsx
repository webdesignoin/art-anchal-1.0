/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from "react";
import { ViewState } from "../../types";
import { ArrowLeft, Mail, Phone, MapPin, ScrollText } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

interface TermsOfServiceViewProps {
  setView: (view: ViewState) => void;
}

interface TermSection {
  number: string;
  title: string;
  body?: string;
  bullets?: string[];
}

const ENGLISH_SECTIONS: TermSection[] = [
  {
    number: "01",
    title: "Acceptance of Terms",
    body: "By visiting banarasizarihouse.in, creating an account, booking a consultation, or placing an order with Banarasi Zari House, you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, please refrain from using our platform. We reserve the right to update these terms from time to time, with changes taking effect upon publication on this page.",
  },
  {
    number: "02",
    title: "The Nature of Heritage Banarasi Weaves",
    body: "Every saree curated by Banarasi Zari House is master-crafted in Varanasi's legacy weaving workshops using pure silk and genuine zari. Because heritage Banarasi weaving is a living craft — not uniform factory printing — no two drapes are ever completely identical. Subtle variations in weave tension, zari lustre, dye depth, and motif placement are natural hallmarks of authentic craftsmanship and shall not be considered defects. Please also note that saree shades may appear slightly different depending on lighting and your device screen.",
  },
  {
    number: "03",
    title: "Pricing & Payment",
    bullets: [
      "All prices are listed in Indian Rupees (INR) unless stated otherwise.",
      "International customers are responsible for any applicable customs duties, import taxes, or VAT levied by their destination country.",
      "Full payment is required at the time of placing a standard online order, and orders are confirmed subject to stock availability.",
      "We accept secure online payments via Razorpay (UPI, credit/debit cards, net banking, and other methods listed at checkout) as well as approved direct transfers for showroom orders.",
    ],
  },
  {
    number: "04",
    title: "Custom Tailoring & Bespoke Commissions",
    body: "Custom blouse stitching, fall/pico finishing, and bespoke bridal weaving requests are prepared specifically to your measurements and design notes. Bespoke weaving commissions require a 50% advance upon order confirmation; this advance is non-refundable once the design is approved and weaving has commenced. The remaining balance is due prior to dispatch. Lead times vary based on weave complexity — from simpler Tanchoi drapes to intricate Shikargah or Antique Tissue masterpieces.",
  },
  {
    number: "05",
    title: "Shipping & Delivery",
    bullets: [
      "Domestic orders are typically dispatched within 5–7 working days of payment confirmation.",
      "International orders are typically dispatched within 7–14 working days via insured express courier and require customs documentation.",
      "Every piece is carefully inspected for weave quality, zari work, and finishing prior to dispatch, and tracking details are shared once shipped.",
      "Banarasi Zari House is not liable for delays caused by customs clearance, courier disruptions, weather events, or acts of nature.",
    ],
  },
  {
    number: "06",
    title: "Authenticity & Craft Provenance",
    body: "Our sarees are sourced directly from Varanasi's weaving workshops with fair artisan participation and zero hidden middlemen. Every saree is inspected before dispatch, and creations in our Gold Zari series include a detailed specification card confirming material details, zari work, and workshop origin. Unauthorized reproduction, imitation, or misrepresentation of Banarasi Zari House weaves or provenance is strictly prohibited under applicable Indian law.",
  },
  {
    number: "07",
    title: "Intellectual Property",
    body: "All product photography, drape visuals, motif designs, written stories, logos, videos, and brand assets on this website are the exclusive intellectual property of Banarasi Zari House. You may not reproduce, distribute, or commercially exploit any content from this site without our written permission. Sharing our stories and sarees on social media with proper attribution is always appreciated.",
  },
  {
    number: "08",
    title: "Limitation of Liability",
    body: "To the fullest extent permitted by law, Banarasi Zari House shall not be liable for any indirect, incidental, or consequential damages arising from your use of our website or products. Our total liability in any dispute relating to an order shall not exceed the purchase price paid for the item in question.",
  },
  {
    number: "09",
    title: "Governing Law & Jurisdiction",
    body: "These Terms of Service shall be governed by and construed in accordance with the laws of India. Any disputes arising under or in connection with these terms shall be subject to the exclusive jurisdiction of the courts in Varanasi, Uttar Pradesh, India.",
  },
];

const HINDI_SECTIONS: TermSection[] = [
  {
    number: "01",
    title: "शर्तों की स्वीकृति",
    body: "banarasizarihouse.in पर विज़िट करके, खाता बनाकर, परामर्श बुक करके, या बनारसी ज़री हाउस से ऑर्डर देकर आप इन सेवा शर्तों से बंधे होने के लिए सहमत होते हैं। यदि आप इन शर्तों के किसी भी हिस्से से सहमत नहीं हैं, तो कृपया हमारे प्लेटफ़ॉर्म का उपयोग न करें। हम समय-समय पर इन शर्तों को अपडेट करने का अधिकार सुरक्षित रखते हैं, और बदलाव इस पृष्ठ पर प्रकाशित होते ही प्रभावी होंगे।",
  },
  {
    number: "02",
    title: "विरासत बनारसी बुनाई की प्रकृति",
    body: "बनारसी ज़री हाउस द्वारा चुनी गई हर साड़ी वाराणसी के पारंपरिक बुनाई कारखानों में शुद्ध रेशम और असली ज़री से कुशल कारीगरों द्वारा तैयार की जाती है। चूँकि बनारसी बुनाई एक जीवंत कला है — न कि एक जैसी फ़ैक्टरी छपाई — इसलिए कोई भी दो साड़ियाँ पूरी तरह एक जैसी नहीं होतीं। बुनाई के तनाव, ज़री की चमक, रंग की गहराई और बूटी/डिज़ाइन के बारीक अंतर प्रामाणिक शिल्प की पहचान हैं और इन्हें दोष नहीं माना जाएगा। कृपया यह भी ध्यान रखें कि रोशनी और डिवाइस स्क्रीन के अनुसार रंग थोड़ा भिन्न दिख सकता है।",
  },
  {
    number: "03",
    title: "मूल्य निर्धारण और भुगतान",
    bullets: [
      "जब तक अन्यथा उल्लेख न हो, सभी कीमतें भारतीय रुपये (INR) में सूचीबद्ध हैं।",
      "अंतर्राष्ट्रीय ग्राहकों को अपने देश में लागू कस्टम शुल्क, आयात कर या VAT का भुगतान स्वयं करना होगा।",
      "मानक ऑनलाइन ऑर्डर देते समय पूरा भुगतान आवश्यक है, और ऑर्डर स्टॉक उपलब्धता के अधीन पुष्ट किए जाते हैं।",
      "हम Razorpay के माध्यम से सुरक्षित ऑनलाइन भुगतान (UPI, क्रेडिट/डेबिट कार्ड, नेट बैंकिंग और चेकआउट पर सूचीबद्ध अन्य माध्यम) तथा शोरूम ऑर्डर के लिए स्वीकृत डायरेक्ट ट्रांसफर स्वीकार करते हैं।",
    ],
  },
  {
    number: "04",
    title: "कस्टम सिलाई और विशेष ऑर्डर",
    body: "कस्टम ब्लाउज़ सिलाई, फॉल/पिको फिनिशिंग और विशेष ब्राइडल बुनाई अनुरोध आपके माप और डिज़ाइन निर्देशों के अनुसार विशेष रूप से तैयार किए जाते हैं। कस्टम बुनाई ऑर्डर के लिए पुष्टि के समय 50% अग्रिम भुगतान आवश्यक होता है; डिज़ाइन स्वीकृत होने और बुनाई शुरू होने के बाद यह अग्रिम राशि वापसी योग्य नहीं होगी। शेष राशि प्रेषण से पहले देय होगी। डिज़ाइन की जटिलता के अनुसार तैयार होने का समय अलग-अलग हो सकता है।",
  },
  {
    number: "05",
    title: "शिपिंग और डिलीवरी",
    bullets: [
      "घरेलू ऑर्डर सामान्यतः भुगतान पुष्टि के 5–7 कार्य दिवसों के भीतर भेजे जाते हैं।",
      "अंतर्राष्ट्रीय ऑर्डर सामान्यतः 7–14 कार्य दिवसों के भीतर बीमित एक्सप्रेस कूरियर से भेजे जाते हैं और इनमें अतिरिक्त कस्टम दस्तावेज़ लगते हैं।",
      "प्रेषण से पहले प्रत्येक साड़ी की बुनाई गुणवत्ता, ज़री कार्य और फिनिशिंग की सावधानीपूर्वक जाँच की जाती है, और डिस्पैच के बाद ट्रैकिंग विवरण साझा किया जाता है।",
      "कस्टम क्लियरेंस, कूरियर बाधाओं, मौसम या प्राकृतिक आपदाओं से होने वाली देरी के लिए बनारसी ज़री हाउस उत्तरदायी नहीं है।",
    ],
  },
  {
    number: "06",
    title: "प्रामाणिकता और शिल्प उद्गम",
    body: "हमारी साड़ियाँ सीधे वाराणसी के बुनाई कारखानों से पारदर्शी कारीगर साझेदारी के साथ आती हैं। डिस्पैच से पहले हर साड़ी की जाँच की जाती है, और हमारी गोल्ड ज़री श्रृंखला की साड़ियों के साथ सामग्री, ज़री कार्य और कारखाने के उद्गम की पुष्टि करने वाला विवरण कार्ड दिया जाता है। हमारे नाम या प्रमाणित बुनाई की अनधिकृत नकल या गलत प्रस्तुति भारतीय कानून के तहत प्रतिबंधित है।",
  },
  {
    number: "07",
    title: "बौद्धिक संपदा",
    body: "इस वेबसाइट पर सभी उत्पाद फ़ोटोग्राफ़ी, ड्रेप चित्र, डिज़ाइन, कहानियाँ, लोगो, वीडियो और ब्रांड संपत्तियाँ बनारसी ज़री हाउस की विशेष बौद्धिक संपदा हैं। हमारी लिखित अनुमति के बिना किसी भी सामग्री की नकल, वितरण या व्यावसायिक उपयोग की अनुमति नहीं है। उचित श्रेय (attribution) के साथ सोशल मीडिया पर साझा करने का हम स्वागत करते हैं।",
  },
  {
    number: "08",
    title: "दायित्व की सीमा",
    body: "कानून द्वारा अनुमत अधिकतम सीमा तक, बनारसी ज़री हाउस हमारी वेबसाइट या उत्पादों के उपयोग से उत्पन्न किसी भी अप्रत्यक्ष, आकस्मिक या परिणामी नुकसान के लिए उत्तरदायी नहीं होगा। किसी भी ऑर्डर विवाद में हमारा कुल दायित्व संबंधित वस्तु के खरीद मूल्य से अधिक नहीं होगा।",
  },
  {
    number: "09",
    title: "शासी कानून और क्षेत्राधिकार",
    body: "ये सेवा शर्तें भारत के कानूनों के अनुसार शासित और व्याख्यायित की जाएंगी। इन शर्तों से संबंधित किसी भी विवाद का निपटारा वाराणसी, उत्तर प्रदेश, भारत के न्यायालयों के अनन्य क्षेत्राधिकार में होगा।",
  },
];

export default function TermsOfServiceView({ setView }: TermsOfServiceViewProps) {
  const { language } = useLanguage();
  const isHi = language === "hi";
  const sections = isHi ? HINDI_SECTIONS : ENGLISH_SECTIONS;

  useEffect(() => {
    document.title = isHi
      ? "सेवा की शर्तें | बनारसी ज़री हाउस"
      : "Terms of Service | Banarasi Zari House";
    const meta =
      document.querySelector('meta[name="description"]') ||
      document.createElement("meta");
    (meta as HTMLMetaElement).name = "description";
    (meta as HTMLMetaElement).content =
      "Terms of Service for Banarasi Zari House — clear and fair terms governing orders, custom tailoring, shipping, authenticity, and heritage Banarasi silk weaves.";
    if (!document.querySelector('meta[name="description"]')) {
      document.head.appendChild(meta);
    }
  }, [isHi]);

  return (
    <div
      className="bg-[#FDFBF7] min-h-screen py-14 sm:py-20 px-4 sm:px-6 lg:px-8 font-sans"
      id="terms-of-service-container"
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
            <ScrollText className="w-3.5 h-3.5 text-brand-gold" />
            {isHi ? "कानूनी और पारदर्शिता" : "Legal & Transparency"}
          </span>

          <h1 className="serif-heading text-4xl sm:text-5xl lg:text-6xl text-brand-maroon font-serif font-light leading-tight">
            {isHi ? (
              <>
                सेवा की <span className="italic text-brand-gold-dark">शर्तें</span>
              </>
            ) : (
              <>
                Terms of <span className="italic text-brand-gold-dark">Service</span>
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
              ? "ये शर्तें आपके और बनारसी ज़री हाउस के बीच के संबंध को निर्धारित करती हैं। हमने इन्हें स्पष्ट और निष्पक्ष लिखा है — हमारी बुनाई परंपरा और जब आप एक विरासत साड़ी अपनाते हैं तब आपके विश्वास दोनों का सम्मान करते हुए।"
              : "These terms govern the relationship between you and Banarasi Zari House. We have written them to be clear and fair — honouring both the tradition of our Varanasi weaves and the trust you place in us when you bring home a piece of living heritage."}
          </p>
        </header>

        {/* Numbered Terms Sections */}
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

          {/* 10 Contact */}
          <section className="bg-[#1C050E] text-[#F9F5F0] border border-brand-gold/30 p-6 sm:p-9 space-y-5">
            <div className="flex items-baseline gap-4 border-b border-brand-gold/20 pb-3">
              <span className="font-mono text-xs sm:text-sm font-bold text-brand-gold tracking-widest flex-shrink-0">
                10
              </span>
              <h2 className="serif-heading text-xl sm:text-2xl text-brand-ivory font-serif font-medium tracking-wide">
                {isHi ? "संपर्क करें" : "Contact"}
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-[#D6C8C0] leading-relaxed font-light">
              {isHi
                ? "इन शर्तों के बारे में कोई प्रश्न हैं? हमें लिखें या वाराणसी स्थित हमारे शोरूम पर पधारें।"
                : "Questions about these terms? Write to us, call us on WhatsApp, or visit our showroom in Varanasi."}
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

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => setView("contact")}
                className="inline-flex items-center gap-2 border border-brand-gold/50 hover:bg-brand-gold hover:text-[#1C050E] text-brand-gold text-[10px] sm:text-[11px] uppercase tracking-[0.2em] font-bold px-6 py-3 transition cursor-pointer"
              >
                {isHi ? "संपर्क पृष्ठ पर जाएँ" : "Go to Contact Page"}
              </button>
              <a
                href="/privacy-policy"
                onClick={(e) => {
                  e.preventDefault();
                  setView("privacy-policy");
                }}
                className="inline-flex items-center gap-2 border border-brand-ivory/20 hover:border-brand-gold/50 text-brand-ivory/80 hover:text-brand-gold text-[10px] sm:text-[11px] uppercase tracking-[0.2em] font-bold px-6 py-3 transition cursor-pointer"
              >
                {isHi ? "गोपनीयता नीति पढ़ें" : "Read Privacy Policy"}
              </a>
            </div>
          </section>
        </div>

        {/* Bottom Note */}
        <p className="text-center text-[11px] text-brand-warm-gray font-light leading-relaxed pt-2">
          {isHi
            ? "हमारी गोपनीयता प्रक्रियाओं के लिए कृपया हमारी गोपनीयता नीति भी देखें।"
            : "For details on how we handle your personal information, please also review our Privacy Policy."}
        </p>
      </div>
    </div>
  );
}
