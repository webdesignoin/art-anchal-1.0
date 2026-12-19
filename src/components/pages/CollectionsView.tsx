import { useEffect, useRef } from "react";
import { ViewState, Collection } from "../../types";
import { ArrowRight, Compass, Library, Sparkles } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

interface CollectionsViewProps {
  setView: (view: ViewState) => void;
  setSelectedCategory: (category: string | null) => void;
  collections: Collection[];
}

export default function CollectionsView({ setView, setSelectedCategory, collections }: CollectionsViewProps) {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const { language, t } = useLanguage();

  useEffect(() => {
    observerRef.current = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('opacity-0', 'translate-y-24');
          entry.target.classList.add('opacity-100', 'translate-y-0');
        }
      });
    }, { threshold: 0.1 });

    const elements = document.querySelectorAll('.animate-on-scroll');
    elements.forEach(el => observerRef.current?.observe(el));

    return () => observerRef.current?.disconnect();
  }, []);

  const handleCollectionSelect = (category: string) => {
    setSelectedCategory(category);
    setView("shop");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="bg-[#1C050E] min-h-screen pt-8 pb-16 sm:pt-12 sm:pb-20 px-3 sm:px-6 lg:px-8 font-sans overflow-hidden" id="collections-view-wrapper">
      <div className="max-w-6xl mx-auto space-y-10 sm:space-y-14 lg:space-y-16">
        
        {/* Editorial Header */}
        <div className="text-center space-y-3 sm:space-y-4 max-w-2xl mx-auto animate-on-scroll opacity-0 translate-y-24 transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]">
          <span className="inline-block py-1.5 px-4 border border-brand-gold/40 text-brand-gold text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.25em] rounded-full shadow-[0_0_15px_rgba(232,195,158,0.2)]">
            {t("collections_header_badge")}
          </span>
          <h1 className={`serif-heading ${language === 'hi' ? 'text-2xl sm:text-4xl lg:text-5xl' : 'text-3xl sm:text-5xl'} text-[#FDFBF7] font-serif font-light leading-tight`}>
            {t("collections_header_title")}
          </h1>
          <p className="text-xs sm:text-sm text-brand-gold/70 leading-relaxed font-light max-w-xl mx-auto">
            {t("collections_header_desc")}
          </p>
        </div>

        {/* Narrative Grid */}
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-1 lg:gap-0 lg:space-y-14">
          {collections.map((col, index) => {
            const isEven = index % 2 === 0;
            const slugKey = `${col.slug} ${col.name}`.toLowerCase();
            const mappedCategory = slugKey.includes("shikargah")
              ? "Shikargah"
              : slugKey.includes("tanchoi")
              ? "Tanchoi"
              : slugKey.includes("organza") || slugKey.includes("kora")
              ? "Organza / Kora"
              : slugKey.includes("tissue")
              ? "Tissue"
              : "Katan Silk";

            const collectionNameKeyMap: Record<string, string> = {
              "The Royal Katan Heritage": "collection_name_the_royal_katan_heritage",
              "Ethereal Organza": "collection_name_ethereal_organza",
              "Shikargah Chronicles": "collection_name_shikargah_chronicles",
              "Vintage Tissue Silk": "collection_name_vintage_tissue_silk",
              "The Kadwa Masterpieces": "collection_name_the_kadwa_masterpieces",
              "Tanchoi Illusions": "collection_name_tanchoi_illusions",
            };
            const collectionTaglineKeyMap: Record<string, string> = {
              "Purest silk, timeless grace": "collection_tagline_purest_silk",
              "Feather-light modern elegance": "collection_tagline_feather_light",
              "Tales of the royal hunt": "collection_tagline_tales_royal_hunt",
              "Woven with liquid gold": "collection_tagline_liquid_gold",
              "Embossed artistry": "collection_tagline_embossed_artistry",
              "Subtle shadows, infinite depth": "collection_tagline_subtle_shadows",
            };
            const translatedColName = t(collectionNameKeyMap[col.name] ?? col.name);
            const translatedTagline = t(collectionTaglineKeyMap[col.tagline] ?? col.tagline);

            return (
              <div
                key={col.id}
                className={`group relative flex flex-col lg:grid lg:grid-cols-12 gap-2.5 sm:gap-4 lg:gap-10 items-stretch lg:items-center animate-on-scroll opacity-0 translate-y-24 transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${index > 0 ? "heavy-section-deferred" : ""}`}
              >
                {/* Visual Image */}
                <div className={`w-full lg:col-span-4 relative z-10 ${isEven ? "" : "lg:order-last"}`}>
                  <div className="hidden lg:block absolute inset-0 bg-brand-gold/15 transform translate-x-3 translate-y-3 rounded-xl transition-transform duration-700 group-hover:translate-x-4 group-hover:translate-y-4 blur-md"></div>
                  <div className="relative aspect-[4/5] lg:max-h-[410px] mx-auto overflow-hidden rounded-lg lg:rounded-xl border border-brand-gold/25 shadow-lg lg:shadow-xl bg-[#2A0815]">
                    <img
                      src={col.coverImage}
                      alt={translatedColName}
                      className="w-full h-full object-cover lg:scale-103 transition-transform duration-1000 lg:group-hover:scale-100"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                        (e.target as HTMLImageElement).parentElement!.innerHTML += '<div class="absolute inset-0 flex flex-col items-center justify-center text-brand-gold/50 font-sans text-xs uppercase tracking-widest bg-[#2A0815]"><span>Image Placeholder</span><span class="mt-2 text-[10px]">' + col.coverImage.split('/').pop() + '</span></div>';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1C050E]/85 lg:from-[#1C050E]/70 via-transparent to-transparent opacity-80 lg:opacity-60 transition-opacity duration-700 lg:group-hover:opacity-40"></div>
                    <div className="absolute top-2 left-2 lg:top-3 lg:left-3 bg-[#1C050E]/90 border border-brand-gold/50 px-2 lg:px-3 py-0.5 lg:py-1 text-brand-gold text-[8px] lg:text-[9px] uppercase tracking-widest font-mono rounded-sm backdrop-blur-sm shadow-lg">
                      {language === "hi" ? "भाग" : "Vol"} {String(index + 1).padStart(2, '0')}
                    </div>
                  </div>
                </div>

                {/* Technical Prose */}
                <div className="w-full lg:col-span-8 relative z-20 flex-1 flex flex-col">
                  <div className="p-3 sm:p-5 lg:p-8 bg-[#FDFBF7]/5 lg:backdrop-blur-md border border-brand-gold/10 rounded-lg lg:rounded-2xl shadow-xl transition-all duration-700 lg:group-hover:bg-[#FDFBF7]/10 lg:group-hover:-translate-y-1 lg:group-hover:shadow-[0_16px_32px_rgba(232,195,158,0.08)] flex-1 flex flex-col justify-between">
                    
                    <div>
                      <div className="hidden lg:flex items-center space-x-2 text-[10px] text-brand-gold font-sans font-bold uppercase tracking-widest mb-3">
                        <Sparkles className="w-3.5 h-3.5 text-brand-gold animate-pulse" />
                        <span>{language === "hi" ? "वाराणसी ऐतिहासिक श्रृंखला" : "Varanasi Archive Series"}</span>
                      </div>

                      <h2 className="serif-heading text-sm sm:text-xl lg:text-3xl xl:text-4xl text-[#FDFBF7] font-serif leading-snug lg:leading-tight mb-1.5 lg:mb-2.5 lg:group-hover:text-brand-gold transition-colors duration-500 line-clamp-2 lg:line-clamp-none">
                        {translatedColName}
                      </h2>

                      <p className="hidden lg:block text-sm text-brand-gold italic font-serif leading-relaxed mb-4">
                        &ldquo;{translatedTagline}&rdquo;
                      </p>

                      <p className="hidden lg:block text-xs sm:text-sm text-brand-warm-gray/90 leading-relaxed font-light font-sans text-justify mb-5">
                        {col.description}
                      </p>

                      <div className="hidden lg:block bg-[#1C050E]/60 border border-brand-gold/20 p-4 rounded-lg space-y-2.5 font-sans mb-6 transition-colors duration-500 group-hover:border-brand-gold/40">
                        <h4 className="text-[10px] uppercase tracking-wider text-brand-gold font-bold flex items-center space-x-1.5">
                          <Library className="w-3.5 h-3.5" />
                          <span>{language === "hi" ? "ऐतिहासिक बुनाई विवरण" : "Archive Technical Sheet"}</span>
                        </h4>
                        <ul className="grid grid-cols-2 gap-y-2 gap-x-4 text-[11px] text-brand-warm-gray/80">
                          <li className="flex items-center space-x-2"><span className="w-1 h-1 rounded-full bg-brand-gold"></span><span>{language === "hi" ? "ताना: शुद्ध शहतूत" : "Warp: Pure Mulberry"}</span></li>
                          <li className="flex items-center space-x-2"><span className="w-1 h-1 rounded-full bg-brand-gold"></span><span>{language === "hi" ? "बाना: जरी / रेशम" : "Weft: Zari / Resham"}</span></li>
                          <li className="flex items-center space-x-2"><span className="w-1 h-1 rounded-full bg-brand-gold"></span><span>{language === "hi" ? "विरासत कलाकृतियाँ" : "Heritage Craft"}</span></li>
                          <li className="flex items-center space-x-2"><span className="w-1 h-1 rounded-full bg-brand-gold"></span><span>{language === "hi" ? "असली बनारसी शुद्धता" : "Authentic Banarasi"}</span></li>
                        </ul>
                      </div>
                    </div>

                    <div className="pt-1.5 lg:pt-1 mt-auto">
                      <button
                        onClick={() => handleCollectionSelect(mappedCategory)}
                        className="group/btn relative w-auto overflow-hidden bg-brand-gold/95 lg:bg-brand-gold text-[#1C050E] text-[9px] lg:text-[11px] tracking-wider lg:tracking-[0.2em] uppercase font-sans py-1.5 px-3 lg:py-3 lg:px-7 font-bold inline-flex items-center justify-center space-x-1.5 lg:space-x-2.5 rounded-sm transition-all duration-300 lg:hover:shadow-[0_0_20px_rgba(232,195,158,0.4)] cursor-pointer"
                        id={`lookbook-select-${col.id}`}
                      >
                        <span className="relative z-10">{t("collections_explore_btn")}</span>
                        <ArrowRight className="w-2.5 h-2.5 lg:w-3.5 lg:h-3.5 relative z-10 transform transition-transform lg:group-hover/btn:translate-x-1" />
                        <div className="hidden lg:block absolute inset-0 h-full w-full bg-white/20 transform -translate-x-full group-hover/btn:translate-x-0 transition-transform duration-500 ease-out"></div>
                      </button>
                    </div>

                  </div>
                </div>

              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
