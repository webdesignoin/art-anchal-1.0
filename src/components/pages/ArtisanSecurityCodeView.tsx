/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from "react";
import { ViewState } from "../../types";
import { ArrowLeft, Mail, Phone, MapPin, Award } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

interface ArtisanSecurityCodeViewProps {
  setView: (view: ViewState) => void;
}

interface CharterSection {
  number: string;
  title: string;
  body?: string;
  bullets?: string[];
}

const ENGLISH_SECTIONS: CharterSection[] = [
  {
    number: "01",
    title: "Direct Trade & Fair Compensation",
    body: "Banarasi Zari House was founded to stand against exploitative middlemen (arhatiyas) and ensure that Varanasi's weaving families receive true value for their craft.",
    bullets: [
      "We partner directly with local master weavers and weaving workshops across Varanasi.",
      "Fair, transparent pricing with our stated 75% direct artisan share commitment — so skill sustains the weaver, not intermediaries.",
      "Timely payment honoring agreed terms upon completion and quality inspection of each saree.",
    ],
  },
  {
    number: "02",
    title: "Safe & Dignified Working Conditions",
    body: "Behind every heirloom drape is a skilled craftsperson whose safety, dignity, and well-being come first.",
    bullets: [
      "Respectful, safe workshop environments free from harassment or coercion.",
      "Zero tolerance for child labor or forced labor across every partnering workshop.",
      "Realistic production timelines that respect the intricate hours required for heritage Banarasi weaving.",
    ],
  },
  {
    number: "03",
    title: "Craft Integrity & Honest Representation",
    body: "We protect both our artisans' reputation and our patrons' trust through transparent standards for materials and workmanship.",
    bullets: [
      "Accurate descriptions of fabric composition, zari type (Gold Zari, Tested Zari, Silver Zari, Water Gold Zari), and weave technique.",
      "Careful pre-dispatch inspection of every saree for weave quality, zari work, and finishing.",
      "Detailed specification cards for our Gold Zari series documenting material details and workshop origin.",
    ],
  },
  {
    number: "04",
    title: "Women-Led Stewardship & Generational Continuity",
    body: "Rooted in Pili Kothi, Varanasi and founded by three women with deep ties to the weaving community, Banarasi Zari House exists to keep heritage weaving viable for the next generation. We encourage long-term artisan relationships rather than one-off transactional buying.",
  },
  {
    number: "05",
    title: "Attribution & Artisan Privacy",
    body: "We believe weavers deserve recognition for their artistry — on their own terms.",
    bullets: [
      "Artisan names, portraits, and stories featured in our Artisan Stories section are shared with respect and consent.",
      "Private contact details, banking/payout records, and household addresses of weavers are kept strictly confidential and never shared publicly.",
    ],
  },
  {
    number: "06",
    title: "Mindful Heritage & Longevity",
    body: "Rather than chasing fast-fashion markups or destructive discounting, we champion heirloom quality — educating patrons on proper silk and zari storage and dry-clean care so every Banarasi saree endures across generations and honors the hands that crafted it.",
  },
];

const HINDI_SECTIONS: CharterSection[] = [
  {
    number: "01",
    title: "सीधा व्यापार और उचित पारिश्रमिक",
    body: "बनारसी ज़री हाउस की स्थापना शोषणकारी बिचौलियों (आढ़तियों) के खिलाफ खड़े होने और यह सुनिश्चित करने के लिए हुई थी कि वाराणसी के बुनकर परिवारों को उनके शिल्प का वास्तविक मूल्य मिले।",
    bullets: [
      "हम वाराणसी भर के स्थानीय मास्टर बुनकरों और बुनाई कारखानों के साथ सीधे काम करते हैं।",
      "हमारी घोषित 75% सीधी कारीगर हिस्सेदारी की प्रतिबद्धता के साथ पारदर्शी और उचित मूल्य निर्धारण — ताकि कला सीधे कलाकार को सशक्त बनाए।",
      "प्रत्येक साड़ी के पूरा होने और गुणवत्ता जाँच के बाद तय शर्तों के अनुसार समय पर भुगतान।",
    ],
  },
  {
    number: "02",
    title: "सुरक्षित और सम्मानजनक कार्य परिस्थितियाँ",
    body: "हर विरासत साड़ी के पीछे एक कुशल कारीगर होता है, जिसकी सुरक्षा, सम्मान और कल्याण हमारे लिए सर्वोपरि है।",
    bullets: [
      "उत्पीड़न और दबाव से मुक्त, सुरक्षित और सम्मानजनक कार्य वातावरण।",
      "हर सहयोगी कारखाने में बाल श्रम या जबरन श्रम के प्रति शून्य सहनशीलता।",
      "व्यावहारिक समय-सीमा जो बनारसी बुनाई के बारीक श्रम और समय का सम्मान करे।",
    ],
  },
  {
    number: "03",
    title: "शिल्प की शुद्धता और ईमानदार प्रस्तुति",
    body: "हम सामग्री और कारीगरी के पारदर्शी मानकों के माध्यम से अपने कारीगरों की प्रतिष्ठा और ग्राहकों के विश्वास दोनों की रक्षा करते हैं।",
    bullets: [
      "कपड़े की संरचना, ज़री के प्रकार (गोल्ड ज़री, टेस्टेड ज़री, सिल्वर ज़री, वॉटर गोल्ड ज़री) और बुनाई तकनीक का सटीक विवरण।",
      "डिस्पैच से पहले प्रत्येक साड़ी की बुनाई गुणवत्ता, ज़री कार्य और फिनिशिंग की सावधानीपूर्वक जाँच।",
      "गोल्ड ज़री श्रृंखला की साड़ियों के साथ सामग्री विवरण और कारखाने के उद्गम का दस्तावेज़ कार्ड।",
    ],
  },
  {
    number: "04",
    title: "महिला नेतृत्व और पीढ़ीगत निरंतरता",
    body: "पीली कोठी, वाराणसी में बुनकर समुदाय से गहरे जुड़ाव वाली तीन महिलाओं द्वारा स्थापित, बनारसी ज़री हाउस का उद्देश्य पारंपरिक बनारसी बुनाई को आने वाली पीढ़ियों के लिए जीवंत और आर्थिक रूप से सम्मानजनक बनाए रखना है।",
  },
  {
    number: "05",
    title: "श्रेय और कारीगर गोपनीयता",
    body: "हमारा मानना है कि बुनकरों को उनकी कला का पूरा सम्मान और पहचान मिलनी चाहिए — उनकी सहमति के साथ।",
    bullets: [
      "हमारी कारीगर कहानियों में दिखाए गए बुनकरों के नाम, चित्र और जीवन-गाथाएँ सम्मान और सहमति से साझा की जाती हैं।",
      "बुनकरों का निजी संपर्क विवरण, भुगतान रिकॉर्ड और आवासीय पता पूर्णतः गोपनीय रखा जाता है और कभी सार्वजनिक नहीं किया जाता।",
    ],
  },
  {
    number: "06",
    title: "सचेत विरासत और दीर्घायु देखभाल",
    body: "फ़ास्ट-फ़ैशन और नुकसानदायक छूट के बजाय हम स्थायी विरासत गुणवत्ता का समर्थन करते हैं — ग्राहकों को रेशम और ज़री के सही रखरखाव और ड्राई-क्लीन देखभाल की जानकारी देकर, ताकि हर साड़ी पीढ़ियों तक सुरक्षित रहे।",
  },
];

export default function ArtisanSecurityCodeView({ setView }: ArtisanSecurityCodeViewProps) {
  const { language } = useLanguage();
  const isHi = language === "hi";
  const sections = isHi ? HINDI_SECTIONS : ENGLISH_SECTIONS;

  useEffect(() => {
    document.title = isHi
      ? "कारीगर सुरक्षा कोड | बनारसी ज़री हाउस"
      : "Security Code of Artisans | Banarasi Zari House";
    const meta =
      document.querySelector('meta[name="description"]') ||
      document.createElement("meta");
    (meta as HTMLMetaElement).name = "description";
    (meta as HTMLMetaElement).content =
      "Banarasi Zari House Security Code of Artisans — our ethical charter for direct trade, fair compensation, safe workshops, authentic craft integrity, and weaver privacy.";
    if (!document.querySelector('meta[name="description"]')) {
      document.head.appendChild(meta);
    }
  }, [isHi]);

  return (
    <div
      className="bg-[#FDFBF7] min-h-screen py-14 sm:py-20 px-4 sm:px-6 lg:px-8 font-sans"
      id="artisan-security-code-container"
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
            <Award className="w-3.5 h-3.5 text-brand-gold" />
            {isHi ? "नैतिकता और कारीगर कल्याण चार्टर" : "Ethics & Artisan Welfare Charter"}
          </span>

          <h1 className="serif-heading text-4xl sm:text-5xl lg:text-6xl text-brand-maroon font-serif font-light leading-tight">
            {isHi ? (
              <>
                कारीगर <span className="italic text-brand-gold-dark">सुरक्षा कोड</span>
              </>
            ) : (
              <>
                Security Code of <span className="italic text-brand-gold-dark">Artisans</span>
              </>
            )}
          </h1>

          <p className="text-[11px] sm:text-xs text-brand-warm-gray font-mono tracking-wide">
            {isHi
              ? "प्रभावी तिथि: दिसंबर 2026  ·  बनारसी ज़री हाउस (वाराणसी)"
              : "Effective: December 2026  ·  Banarasi Zari House (Varanasi)"}
          </p>

          <div className="w-16 h-0.5 bg-brand-gold mx-auto my-4" />

          <p className="text-sm sm:text-base text-brand-warm-gray max-w-2xl mx-auto leading-relaxed font-light">
            {isHi
              ? "कारीगर सुरक्षा कोड हमारा नैतिक वचनपत्र है — जो यह सुनिश्चित करता है कि हर बनारसी साड़ी के पीछे के बुनकरों को उचित पारिश्रमिक, सुरक्षित कार्य वातावरण, पूर्ण सम्मान और उनकी पहचान की सुरक्षा मिले।"
              : "The Security Code of Artisans is our ethical charter — the commitments we uphold to protect the livelihoods, dignity, workshop safety, craft integrity, and privacy of every Varanasi weaver behind our sarees."}
          </p>
        </header>

        {/* Numbered Charter Sections */}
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

          {/* 07 Accountability & Grievance Contact */}
          <section className="bg-[#1C050E] text-[#F9F5F0] border border-brand-gold/30 p-6 sm:p-9 space-y-5">
            <div className="flex items-baseline gap-4 border-b border-brand-gold/20 pb-3">
              <span className="font-mono text-xs sm:text-sm font-bold text-brand-gold tracking-widest flex-shrink-0">
                07
              </span>
              <h2 className="serif-heading text-xl sm:text-2xl text-brand-ivory font-serif font-medium tracking-wide">
                {isHi ? "जवाबदेही और शिकायत निवारण" : "Accountability & Grievance Contact"}
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-[#D6C8C0] leading-relaxed font-light">
              {isHi
                ? "यदि किसी ग्राहक, बुनकर या सहयोगी को कारीगर कल्याण, उचित भुगतान या शिल्प प्रामाणिकता से जुड़ी कोई चिंता हो, तो कृपया सीधे हमसे संपर्क करें। हर शिकायत की गोपनीय रूप से समीक्षा की जाती है।"
                : "If any weaver, partner, or patron has a concern regarding artisan welfare, fair compensation, workplace dignity, or authenticity, please contact us directly. Every report is reviewed confidentially and with care."}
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
                onClick={() => setView("artisan-stories")}
                className="inline-flex items-center gap-2 border border-brand-gold/50 hover:bg-brand-gold hover:text-[#1C050E] text-brand-gold text-[10px] sm:text-[11px] uppercase tracking-[0.2em] font-bold px-6 py-3 transition cursor-pointer"
              >
                {isHi ? "हमारे बुनकरों से मिलें" : "Meet Our Artisans"}
              </button>
              <button
                type="button"
                onClick={() => setView("contact")}
                className="inline-flex items-center gap-2 border border-brand-ivory/20 hover:border-brand-gold/50 text-brand-ivory/80 hover:text-brand-gold text-[10px] sm:text-[11px] uppercase tracking-[0.2em] font-bold px-6 py-3 transition cursor-pointer"
              >
                {isHi ? "संपर्क पृष्ठ पर जाएँ" : "Go to Contact Page"}
              </button>
            </div>
          </section>
        </div>

        {/* Bottom Note */}
        <p className="text-center text-[11px] text-brand-warm-gray font-light leading-relaxed pt-2">
          {isHi
            ? "हर बनारसी ज़री हाउस साड़ी वाराणसी के बुनकर परिवारों के सम्मान और जीवित परंपरा का प्रमाण है।"
            : "Every Banarasi Zari House drape stands for dignity, transparency, and the enduring artistry of Varanasi's weaving families."}
        </p>
      </div>
    </div>
  );
}
