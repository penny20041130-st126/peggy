import { useEffect, useMemo, useState } from 'react';
import {
  CATEGORY_FILTERS,
  CategoryKey,
  PRODUCTS_CATALOG,
  ProductId,
  RANKING_LISTS,
  RankTabKey,
  RECOMMENDED_IDS,
  STORE_MAP_BG_URL,
  STORES,
  StoreKey,
} from '../data/catalog';
import { SafeImage } from './SafeImage';

type BottomNavView = 'home' | 'ranking' | 'map' | 'categories';

interface HomeDiscoveryProps {
  bag: Partial<Record<ProductId, number>>;
  favorites: Set<ProductId>;
  onAddToBag: (id: ProductId) => void;
  onUpdateBagQty: (id: ProductId, delta: number) => void;
  onToggleFav: (id: ProductId) => void;
  onOpenCheckout: () => void;
}

export function HomeDiscovery({
  bag,
  favorites,
  onAddToBag,
  onUpdateBagQty,
  onToggleFav,
  onOpenCheckout,
}: HomeDiscoveryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>('all');
  const [activeRankTab, setActiveRankTab] = useState<RankTabKey>('all');
  const [activeStoreKey, setActiveStoreKey] = useState<StoreKey>('zhongxiao');
  const [bottomNav, setBottomNav] = useState<BottomNavView>('home');

  // Modals / Drawers state
  const [modalProductId, setModalProductId] = useState<ProductId | null>(null);
  const [isFavOpen, setIsFavOpen] = useState(false);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isStoreNavOpen, setIsStoreNavOpen] = useState(false);
  const [navStarted, setNavStarted] = useState(false);
  const [isStoreStockOpen, setIsStoreStockOpen] = useState(false);
  const [addedToast, setAddedToast] = useState<string | null>(null);

  const totalBagCount = useMemo(
    () => Object.values(bag).reduce((sum, qty) => sum + (qty ?? 0), 0),
    [bag]
  );

  const bagSubtotal = useMemo(
    () =>
      (Object.entries(bag) as [ProductId, number][]).reduce((sum, [id, qty]) => {
        const p = PRODUCTS_CATALOG[id];
        return p ? sum + p.price * qty : sum;
      }, 0),
    [bag]
  );

  // Close overlays on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalProductId(null);
        setIsFavOpen(false);
        setIsBagOpen(false);
        setIsStoreNavOpen(false);
        setIsStoreStockOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (!addedToast) return;
    const timer = window.setTimeout(() => setAddedToast(null), 1800);
    return () => window.clearTimeout(timer);
  }, [addedToast]);

  const handleQuickAdd = (id: ProductId) => {
    onAddToBag(id);
    const p = PRODUCTS_CATALOG[id];
    if (p) {
      setAddedToast(`已將「${p.shortTitle}」加入購物袋`);
    }
  };

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const searchProductMatches = useMemo(() => {
    if (!trimmedQuery) return [];
    return Object.values(PRODUCTS_CATALOG).filter((p) => {
      const haystack = `${p.brand} ${p.title} ${p.categoryLabel} ${p.shortDesc} ${p.fullDesc}`.toLowerCase();
      return haystack.includes(trimmedQuery);
    });
  }, [trimmedQuery]);

  const searchStoreMatches = useMemo(() => {
    if (!trimmedQuery) return [];
    return Object.values(STORES).filter((s) => {
      const haystack = `${s.name} ${s.shortLabel} ${s.address}`.toLowerCase();
      return haystack.includes(trimmedQuery);
    });
  }, [trimmedQuery]);

  const visibleRecommendedProducts = useMemo(() => {
    if (selectedCategory === 'all') {
      return RECOMMENDED_IDS.map((id) => PRODUCTS_CATALOG[id]);
    }
    if (selectedCategory === 'base') {
      return [PRODUCTS_CATALOG.cushion];
    }
    return RECOMMENDED_IDS.map((id) => PRODUCTS_CATALOG[id]).filter(
      (p) => p.cat === selectedCategory
    );
  }, [selectedCategory]);

  const switchBottomNav = (view: BottomNavView) => {
    setBottomNav(view);
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToMap = () => {
    setSearchQuery('');
    if (bottomNav !== 'home' && bottomNav !== 'map') {
      setBottomNav('map');
    }
    window.setTimeout(() => {
      const el = document.getElementById('store-map-section');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const showCatStrip = bottomNav === 'home' || bottomNav === 'categories';
  const showSpotlight = bottomNav === 'home';
  const showRecommended = bottomNav === 'home' || bottomNav === 'categories';
  const showRanking = bottomNav === 'home' || bottomNav === 'ranking';
  const showMap = bottomNav === 'home' || bottomNav === 'map';

  const activeStore = STORES[activeStoreKey];
  const spotlightProduct = PRODUCTS_CATALOG.cushion;
  const modalProduct = modalProductId ? PRODUCTS_CATALOG[modalProductId] : null;

  return (
    <div className="min-h-screen w-full max-w-md mx-auto bg-light-surface sm:border-x sm:border-light-outline-variant flex flex-col safe-page-bottom">
      {/* Sticky Top App Bar */}
      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-page-margin safe-top pb-3 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => switchBottomNav('home')}
            className="flex items-baseline shrink-0 text-left focus-visible:outline-2 focus-visible:outline-light-primary rounded-sm"
          >
            <span className="font-headline text-headline-lg-mobile text-light-on-surface tracking-tight whitespace-nowrap">
              GLOW HAUS
            </span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Nearest Store Chip */}
            <button
              type="button"
              onClick={scrollToMap}
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-full bg-light-surface-container-low text-light-tertiary border border-light-outline-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-md shrink-0" aria-hidden="true">
                location_on
              </span>
              <span className="font-label text-label-md tabular-nums whitespace-nowrap">
                忠孝店<span className="hidden min-[390px]:inline"> 350m</span>
              </span>
            </button>

            {/* Favorites Drawer Button */}
            <button
              type="button"
              onClick={() => setIsFavOpen(true)}
              aria-label="我的收藏"
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                favorite
              </span>
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-light-tertiary text-light-on-tertiary font-label text-label-sm flex items-center justify-center tabular-nums">
                {favorites.size}
              </span>
            </button>

            {/* Shopping Bag Button */}
            <button
              type="button"
              onClick={() => setIsBagOpen(true)}
              aria-label="購物袋"
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                shopping_bag
              </span>
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm flex items-center justify-center tabular-nums">
                {totalBagCount}
              </span>
            </button>
          </div>
        </div>

        {/* Searchbar */}
        <form
          role="search"
          onSubmit={(e) => e.preventDefault()}
          className="flex items-center gap-2 px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant focus-within:border-light-primary"
        >
          <span className="material-symbols-outlined text-light-outline text-title-md" aria-hidden="true">
            search
          </span>
          <input
            id="search-input-01"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="搜尋韓國美妝或門市"
            placeholder="搜尋氣墊、積雪草精華、或附近門市..."
            className="flex-1 bg-transparent border-0 p-0 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:ring-0"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="清除搜尋"
              className="text-light-outline hover:text-light-on-surface cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                close
              </span>
            </button>
          )}
        </form>
      </header>

      <main className="flex-1 px-page-margin pt-4 flex flex-col gap-section">
        {/* Live Search Results */}
        {trimmedQuery && (
          <section aria-label="搜尋結果" className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <h2 className="font-title text-headline-md text-light-on-surface">
                搜尋「{searchQuery.trim()}」({searchProductMatches.length + searchStoreMatches.length})
              </h2>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="font-label text-label-md text-light-primary hover:underline cursor-pointer"
              >
                返回首頁
              </button>
            </div>

            {searchProductMatches.length === 0 && searchStoreMatches.length === 0 ? (
              <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-4 text-center flex flex-col gap-1">
                <p className="font-title text-title-md text-light-on-surface">找不到相符的商品或門市</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  試試搜尋「氣墊」、「積雪草」、「唇釉」、「修護霜」或「忠孝」
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {searchProductMatches.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-3 flex items-center gap-3"
                  >
                    <SafeImage
                      src={p.img}
                      alt={p.title}
                      fallbackLabel={p.brand}
                      onClick={() => setModalProductId(p.id)}
                      className="w-14 h-14 rounded object-cover shrink-0 bg-light-surface-container-low cursor-pointer"
                    />
                    <div
                      onClick={() => setModalProductId(p.id)}
                      className="flex-1 min-w-0 cursor-pointer"
                    >
                      <span className="font-label text-label-sm text-light-primary">
                        {p.brand} · {p.categoryLabel}
                      </span>
                      <h3 className="font-title text-title-md text-light-on-surface truncate">
                        {p.title}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                        {p.shortDesc}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <span className="font-label text-label-md text-light-on-surface tabular-nums">
                        NT${p.price}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleQuickAdd(p.id)}
                        className="px-2.5 py-1 rounded bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors cursor-pointer"
                      >
                        加入
                      </button>
                    </div>
                  </div>
                ))}

                {searchStoreMatches.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => {
                      setActiveStoreKey(s.key);
                      scrollToMap();
                    }}
                    className="w-full text-left rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-3 flex items-center gap-3 hover:bg-light-surface-container-low transition-colors cursor-pointer"
                  >
                    <div className="w-11 h-11 rounded bg-light-surface-container-low flex items-center justify-center text-light-tertiary shrink-0">
                      <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                        storefront
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="font-label text-label-sm text-light-tertiary tabular-nums">
                        {s.meta}
                      </span>
                      <h3 className="font-title text-title-md text-light-on-surface truncate">
                        {s.name}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                        {s.address}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Category Filter Strip */}
        {showCatStrip && (
          <section id="category-strip-section" aria-label="美妝分類篩選" className="flex flex-col gap-2">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {CATEGORY_FILTERS.map((cat) => {
                const isSelected = selectedCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedCategory(cat.key)}
                    className={`shrink-0 inline-flex items-center px-3.5 py-1.5 rounded-full transition-colors duration-state-change ease-state-change cursor-pointer ${
                      isSelected
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container-low'
                    }`}
                  >
                    <span className="font-label text-label-md whitespace-nowrap">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Curated Spotlight */}
        {showSpotlight && (
          <section id="spotlight-section" aria-labelledby="spotlight-heading" className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <h1 id="spotlight-heading" className="font-title text-headline-md text-light-on-surface">
                本週編輯推薦
              </h1>
              <span className="font-label text-label-md text-light-primary">SEOUL PICK</span>
            </div>

            <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden flex flex-col">
              <div
                onClick={() => setModalProductId(spotlightProduct.id)}
                className="relative aspect-[4/3] w-full bg-light-surface-container-low overflow-hidden cursor-pointer"
              >
                <SafeImage
                  src={spotlightProduct.img}
                  alt={spotlightProduct.title}
                  fallbackLabel={spotlightProduct.brand}
                  loading="eager"
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-sm bg-light-surface-container-lowest text-light-tertiary border border-light-outline-variant font-label text-label-md">
                  忠孝店現貨試色
                </span>
              </div>
              <div className="p-4 flex flex-col gap-3">
                <header
                  onClick={() => setModalProductId(spotlightProduct.id)}
                  className="flex items-start justify-between gap-2 cursor-pointer"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-md text-light-primary">
                      {spotlightProduct.brand} · {spotlightProduct.categoryLabel}
                    </span>
                    <h2 className="font-title text-title-lg text-light-on-surface">
                      {spotlightProduct.title}
                    </h2>
                  </div>
                  <span className="font-title text-title-lg text-light-on-surface tabular-nums shrink-0">
                    NT${spotlightProduct.price}
                  </span>
                </header>

                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  添加 70% 白樺樹保濕精華，一拍呈現韓系清透微霧水光肌，持妝 12 小時不暗沉。
                </p>

                <footer className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleQuickAdd(spotlightProduct.id)}
                    className="flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label hover:bg-light-primary-container transition-colors duration-state-change ease-state-change cursor-pointer"
                  >
                    <span className="font-label text-label-lg">加入購物袋</span>
                  </button>
                  <button
                    type="button"
                    aria-label="收藏絲絨水光氣墊粉餅"
                    onClick={() => onToggleFav(spotlightProduct.id)}
                    className={`inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer ${
                      favorites.has(spotlightProduct.id)
                        ? 'text-light-primary'
                        : 'text-light-on-surface'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-title-lg ${
                        favorites.has(spotlightProduct.id) ? 'material-symbols-filled' : ''
                      }`}
                      aria-hidden="true"
                    >
                      favorite
                    </span>
                  </button>
                </footer>
              </div>
            </article>
          </section>
        )}

        {/* Recommended Products Grid */}
        {showRecommended && (
          <section id="recommended-section" aria-labelledby="recommended-heading" className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <h2 id="recommended-heading" className="font-title text-headline-md text-light-on-surface">
                為妳推薦
              </h2>
              <button
                type="button"
                onClick={() => switchBottomNav('ranking')}
                className="font-label text-label-md text-light-on-surface-variant hover:text-light-primary cursor-pointer"
              >
                查看全部
              </button>
            </div>

            <div id="recommended-grid" className="grid grid-cols-2 gap-3 items-stretch">
              {visibleRecommendedProducts.map((p) => {
                const isFav = favorites.has(p.id);
                return (
                  <article
                    key={p.id}
                    className="h-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden flex flex-col"
                  >
                    <div className="relative aspect-square bg-light-surface-container-low w-full overflow-hidden">
                      <SafeImage
                        src={p.img}
                        alt={p.title}
                        fallbackLabel={p.brand}
                        onClick={() => setModalProductId(p.id)}
                        className="w-full h-full object-cover cursor-pointer"
                      />
                      <button
                        type="button"
                        aria-label={`收藏${p.shortTitle}`}
                        onClick={() => onToggleFav(p.id)}
                        className={`absolute top-2 right-2 w-7 h-7 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center cursor-pointer ${
                          isFav ? 'text-light-primary' : 'text-light-on-surface-variant'
                        }`}
                      >
                        <span
                          className={`material-symbols-outlined text-body-md ${
                            isFav ? 'material-symbols-filled' : ''
                          }`}
                          aria-hidden="true"
                        >
                          favorite
                        </span>
                      </button>
                    </div>
                    <div
                      onClick={() => setModalProductId(p.id)}
                      className="p-3 flex-1 flex flex-col justify-between gap-2 cursor-pointer"
                    >
                      <div className="flex flex-col gap-1">
                        <span className="font-label text-label-sm text-light-primary">
                          {p.brand}
                        </span>
                        <h3 className="font-title text-title-md text-light-on-surface">
                          {p.shortTitle}
                        </h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {p.shortDesc}
                        </p>
                      </div>
                      <div className="pt-1 flex items-center justify-between">
                        <span className="font-label text-label-lg text-light-on-surface tabular-nums">
                          NT${p.price}
                        </span>
                        <span className="font-label text-label-sm text-light-tertiary">
                          門市有貨
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Popular Rankings */}
        {showRanking && (
          <section id="ranking-section" aria-labelledby="ranking-heading" className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <h2 id="ranking-heading" className="font-title text-headline-md text-light-on-surface">
                熱門排行榜
              </h2>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                每小時更新
              </span>
            </div>

            <div className="flex flex-col gap-3">
              <div
                role="tablist"
                aria-label="排行榜分類"
                className="grid grid-cols-3 gap-1 p-1 rounded bg-light-surface-container-low border border-light-outline-variant"
              >
                {(
                  [
                    { key: 'all', label: '綜合熱銷' },
                    { key: 'skincare', label: '保養修護' },
                    { key: 'makeup', label: '人氣彩妝' },
                  ] as { key: RankTabKey; label: string }[]
                ).map((tab) => {
                  const active = activeRankTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => setActiveRankTab(tab.key)}
                      className={`py-2 px-2 rounded-sm transition-colors duration-state-change ease-state-change cursor-pointer ${
                        active
                          ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      <span className="font-label text-label-md whitespace-nowrap">
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div role="tabpanel" className="flex flex-col gap-2.5">
                {RANKING_LISTS[activeRankTab].map((entry) => {
                  const p = PRODUCTS_CATALOG[entry.productId];
                  const isFirst = entry.rank === 1;
                  return (
                    <button
                      key={`${activeRankTab}-${entry.productId}`}
                      type="button"
                      onClick={() => setModalProductId(entry.productId)}
                      className="w-full text-left rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-3 flex items-center gap-3 hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer"
                    >
                      <span
                        className={`w-7 h-7 rounded-sm flex items-center justify-center font-label text-label-lg tabular-nums shrink-0 ${
                          isFirst
                            ? 'bg-light-primary text-light-on-primary'
                            : 'bg-light-surface-container text-light-on-surface'
                        }`}
                      >
                        {entry.rank}
                      </span>
                      <SafeImage
                        src={p.img}
                        alt={p.title}
                        fallbackLabel={p.brand}
                        className="w-12 h-12 rounded object-cover shrink-0 bg-light-surface-container-low"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-title text-title-md text-light-on-surface truncate">
                          {entry.title}
                        </h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                          {entry.subtitle}
                        </p>
                      </div>
                      <span className="font-label text-label-lg text-light-on-surface tabular-nums shrink-0">
                        NT${p.price}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Store Location & Map Markers */}
        {showMap && (
          <section id="store-map-section" aria-labelledby="map-heading" className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <h2 id="map-heading" className="font-title text-headline-md text-light-on-surface">
                附近門市地圖
              </h2>
              <span className="font-label text-label-md text-light-tertiary">
                3 間門市營業中
              </span>
            </div>

            <article className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden flex flex-col">
              {/* Interactive Map Canvas with Markers */}
              <div className="relative aspect-[16/9] w-full bg-light-surface-container-low overflow-hidden">
                <SafeImage
                  src={STORE_MAP_BG_URL}
                  alt="台北東區與信義區門市地圖"
                  fallbackLabel="台北門市分佈圖"
                  className="w-full h-full object-cover"
                />

                {(Object.values(STORES) as typeof STORES[StoreKey][]).map((store) => {
                  const isActive = activeStoreKey === store.key;
                  return (
                    <button
                      key={store.key}
                      type="button"
                      onClick={() => setActiveStoreKey(store.key)}
                      className={`absolute ${store.pinPositionClass} inline-flex items-center gap-1 px-2.5 py-1 rounded-full border transition-transform duration-state-change ease-state-change cursor-pointer ${
                        isActive
                          ? 'bg-light-primary text-light-on-primary border-light-surface-container-lowest scale-105'
                          : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-body-md material-symbols-filled ${
                          isActive ? '' : 'text-light-tertiary'
                        }`}
                        aria-hidden="true"
                      >
                        location_on
                      </span>
                      <span className="font-label text-label-md whitespace-nowrap">
                        {store.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Selected Store Details */}
              <div className="p-4 flex flex-col gap-3">
                <header className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-label text-label-md text-light-tertiary tabular-nums">
                      {activeStore.meta}
                    </span>
                    <h3 className="font-title text-title-lg text-light-on-surface">
                      {activeStore.name}
                    </h3>
                  </div>
                  <span
                    className="material-symbols-outlined text-light-primary text-headline-md"
                    aria-hidden="true"
                  >
                    storefront
                  </span>
                </header>

                <p className="font-body text-body-md text-light-on-surface-variant">
                  {activeStore.address}
                </p>

                <footer className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setNavStarted(false);
                      setIsStoreNavOpen(true);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded bg-light-tertiary text-light-on-tertiary font-label hover:bg-light-tertiary-container transition-colors duration-state-change ease-state-change cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      directions
                    </span>
                    <span className="font-label text-label-lg">導航至門市</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsStoreStockOpen(true)}
                    className="inline-flex items-center justify-center px-4 py-2.5 rounded bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer"
                  >
                    <span className="font-label text-label-lg">門市庫存</span>
                  </button>
                </footer>
              </div>
            </article>
          </section>
        )}
      </main>

      {/* Added to Bag Feedback Toast */}
      {addedToast && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-full bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-md whitespace-nowrap shadow-md"
        >
          {addedToast}
        </div>
      )}

      {/* Bottom Navigation Bar (4-Tab App Shell) */}
      <nav
        aria-label="主要導覽"
        className="fixed bottom-0 left-0 right-0 z-30 max-w-md mx-auto bg-light-surface-container-lowest border-t border-light-outline-variant px-2 pt-2 safe-bottom"
      >
        <div className="grid grid-cols-4 gap-1">
          {(
            [
              { key: 'home', icon: 'home', label: '首頁推薦' },
              { key: 'ranking', icon: 'leaderboard', label: '熱門排行' },
              { key: 'map', icon: 'map', label: '門市地圖' },
              { key: 'categories', icon: 'grid_view', label: '分類總覽' },
            ] as { key: BottomNavView; icon: string; label: string }[]
          ).map((item) => {
            const isActive = bottomNav === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => switchBottomNav(item.key)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 py-1 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-light-primary'
                    : 'text-light-on-surface-variant hover:text-light-primary'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-title-lg ${
                    isActive ? 'material-symbols-filled' : ''
                  }`}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span className="font-label text-label-md whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Product Detail Modal */}
      {modalProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalProductId(null);
          }}
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full max-w-md bg-light-surface-container-lowest border-t sm:border border-light-outline-variant rounded-t-lg sm:rounded-lg overflow-hidden flex flex-col">
            <div className="relative aspect-[16/10] w-full bg-light-surface-container-low overflow-hidden">
              <SafeImage
                src={modalProduct.img}
                alt={modalProduct.title}
                fallbackLabel={modalProduct.brand}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setModalProductId(null)}
                aria-label="關閉商品介紹"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <div className="p-4 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-label text-label-md text-light-primary">
                    {modalProduct.brand} · {modalProduct.categoryLabel}
                  </span>
                  <h2 id="modal-title" className="font-title text-title-lg text-light-on-surface">
                    {modalProduct.title}
                  </h2>
                </div>
                <span className="font-title text-title-lg text-light-on-surface tabular-nums shrink-0">
                  NT${modalProduct.price}
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {modalProduct.fullDesc}
              </p>
              <div className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center gap-2">
                <span className="material-symbols-outlined text-light-tertiary text-title-md" aria-hidden="true">
                  storefront
                </span>
                <span className="font-label text-label-md text-light-tertiary">
                  {modalProduct.stock}
                </span>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onAddToBag(modalProduct.id);
                    setModalProductId(null);
                    setIsBagOpen(true);
                  }}
                  className="flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label hover:bg-light-primary-container transition-colors duration-state-change ease-state-change cursor-pointer"
                >
                  <span className="font-label text-label-lg">加入購物袋</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleFav(modalProduct.id)}
                  aria-label="收藏商品"
                  className={`inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant hover:bg-light-surface-container-low cursor-pointer ${
                    favorites.has(modalProduct.id)
                      ? 'text-light-primary'
                      : 'text-light-on-surface'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-title-lg ${
                      favorites.has(modalProduct.id) ? 'material-symbols-filled' : ''
                    }`}
                    aria-hidden="true"
                  >
                    favorite
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Favorites Drawer */}
      {isFavOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="fav-drawer-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsFavOpen(false);
          }}
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full max-w-md bg-light-surface-container-lowest border-t sm:border border-light-outline-variant rounded-t-lg sm:rounded-lg p-4 flex flex-col gap-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <div className="flex items-center gap-2">
                <span
                  className="material-symbols-outlined text-light-primary text-title-lg material-symbols-filled"
                  aria-hidden="true"
                >
                  favorite
                </span>
                <h2 id="fav-drawer-title" className="font-title text-title-lg text-light-on-surface">
                  我的收藏清單
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsFavOpen(false)}
                aria-label="關閉收藏清單"
                className="w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              {favorites.size === 0 ? (
                <p className="font-body text-body-md text-light-on-surface-variant py-6 text-center">
                  目前尚未收藏任何商品，點擊愛心即可加入收藏。
                </p>
              ) : (
                Array.from(favorites).map((id) => {
                  const p = PRODUCTS_CATALOG[id];
                  if (!p) return null;
                  return (
                    <div
                      key={id}
                      className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-2.5 flex items-center gap-3"
                    >
                      <SafeImage
                        src={p.img}
                        alt={p.title}
                        fallbackLabel={p.brand}
                        onClick={() => {
                          setIsFavOpen(false);
                          setModalProductId(p.id);
                        }}
                        className="w-12 h-12 rounded object-cover shrink-0 cursor-pointer"
                      />
                      <div
                        onClick={() => {
                          setIsFavOpen(false);
                          setModalProductId(p.id);
                        }}
                        className="flex-1 min-w-0 cursor-pointer"
                      >
                        <span className="font-label text-label-sm text-light-primary">
                          {p.brand}
                        </span>
                        <h3 className="font-title text-title-md text-light-on-surface truncate">
                          {p.title}
                        </h3>
                        <span className="font-label text-label-md text-light-on-surface tabular-nums">
                          NT${p.price}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onAddToBag(p.id);
                            setAddedToast(`已將「${p.shortTitle}」加入購物袋`);
                          }}
                          className="px-2.5 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors cursor-pointer"
                        >
                          加入購物袋
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleFav(p.id)}
                          aria-label="移除收藏"
                          className="w-8 h-8 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant flex items-center justify-center hover:text-light-error cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Shopping Bag Drawer */}
      {isBagOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="bag-drawer-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsBagOpen(false);
          }}
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full max-w-md bg-light-surface-container-lowest border-t sm:border border-light-outline-variant rounded-t-lg sm:rounded-lg p-4 flex flex-col gap-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-light-primary text-title-lg" aria-hidden="true">
                  shopping_bag
                </span>
                <h2 id="bag-drawer-title" className="font-title text-title-lg text-light-on-surface">
                  我的購物袋
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsBagOpen(false)}
                aria-label="關閉購物袋"
                className="w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              {totalBagCount === 0 ? (
                <p className="font-body text-body-md text-light-on-surface-variant py-6 text-center">
                  購物袋目前是空的，去逛逛推薦商品吧。
                </p>
              ) : (
                (Object.entries(bag) as [ProductId, number][]).map(([id, qty]) => {
                  const p = PRODUCTS_CATALOG[id];
                  if (!p || qty <= 0) return null;
                  return (
                    <div
                      key={id}
                      className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-2.5 flex items-center gap-3"
                    >
                      <SafeImage
                        src={p.img}
                        alt={p.title}
                        fallbackLabel={p.brand}
                        className="w-12 h-12 rounded object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-title text-title-md text-light-on-surface truncate">
                          {p.title}
                        </h3>
                        <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
                          NT${p.price}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onUpdateBagQty(id, -1)}
                          aria-label="減少數量"
                          className="w-7 h-7 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-5 text-center font-label text-label-md tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateBagQty(id, 1)}
                          aria-label="增加數量"
                          className="w-7 h-7 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="border-t border-light-outline-variant pt-3 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-body text-body-md text-light-on-surface-variant">
                  小計金額
                </span>
                <span className="font-title text-title-lg text-light-on-surface tabular-nums">
                  NT${bagSubtotal.toLocaleString()}
                </span>
              </div>
              <button
                type="button"
                disabled={totalBagCount === 0}
                onClick={() => {
                  setIsBagOpen(false);
                  onOpenCheckout();
                }}
                className={`w-full inline-flex items-center justify-center px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label hover:bg-light-primary-container transition-colors duration-state-change ease-state-change ${
                  totalBagCount === 0 ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                }`}
              >
                <span className="font-label text-label-lg">前往結帳</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Store Navigation Modal */}
      {isStoreNavOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="nav-store-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsStoreNavOpen(false);
          }}
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full max-w-md bg-light-surface-container-lowest border-t sm:border border-light-outline-variant rounded-t-lg sm:rounded-lg p-4 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-light-tertiary text-title-lg" aria-hidden="true">
                  directions
                </span>
                <h2 id="nav-store-title" className="font-title text-title-lg text-light-on-surface">
                  前往門市路線
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsStoreNavOpen(false)}
                aria-label="關閉導航視窗"
                className="w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-3 flex flex-col gap-2">
              <span className="font-label text-label-md text-light-tertiary tabular-nums">
                {activeStore.walkTime}
              </span>
              <h3 className="font-title text-title-md text-light-on-surface">
                {activeStore.name}
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {activeStore.address}
              </p>
              <div className="pt-1 border-t border-light-outline-variant flex items-start gap-2">
                <span
                  className="material-symbols-outlined text-light-primary text-title-md shrink-0"
                  aria-hidden="true"
                >
                  directions_subway
                </span>
                <p className="font-body text-body-sm text-light-on-surface">
                  {activeStore.route}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setNavStarted(true)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded bg-light-tertiary text-light-on-tertiary font-label hover:bg-light-tertiary-container transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                near_me
              </span>
              <span className="font-label text-label-lg">開始步行動線導航</span>
            </button>

            {navStarted && (
              <p className="font-body text-body-sm text-light-tertiary text-center">
                已啟動導航模式，預計依路線指引前往 {activeStore.name}。
              </p>
            )}
          </div>
        </div>
      )}

      {/* Store Stock Drawer */}
      {isStoreStockOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="stock-drawer-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsStoreStockOpen(false);
          }}
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full max-w-md bg-light-surface-container-lowest border-t sm:border border-light-outline-variant rounded-t-lg sm:rounded-lg p-4 flex flex-col gap-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-light-primary text-title-lg" aria-hidden="true">
                  inventory_2
                </span>
                <h2 id="stock-drawer-title" className="font-title text-title-lg text-light-on-surface">
                  {activeStore.name} · 門市庫存
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsStoreStockOpen(false)}
                aria-label="關閉門市庫存"
                className="w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              {Object.values(PRODUCTS_CATALOG).map((p) => {
                const status = activeStore.stock[p.id] || '現貨充足';
                const isOut = status === '補貨中';
                return (
                  <div
                    key={p.id}
                    className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-2.5 flex items-center gap-3"
                  >
                    <SafeImage
                      src={p.img}
                      alt={p.title}
                      fallbackLabel={p.brand}
                      className="w-11 h-11 rounded object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-title text-title-md text-light-on-surface truncate">
                        {p.title}
                      </h3>
                      <span
                        className={`font-label text-label-sm ${
                          isOut ? 'text-light-error' : 'text-light-tertiary'
                        }`}
                      >
                        {status}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={isOut}
                      onClick={() => handleQuickAdd(p.id)}
                      className={`px-2.5 py-1.5 rounded font-label text-label-sm shrink-0 ${
                        isOut
                          ? 'bg-light-surface-container-highest text-light-outline cursor-not-allowed'
                          : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors cursor-pointer'
                      }`}
                    >
                      {isOut ? '補貨中' : '保留自取'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
