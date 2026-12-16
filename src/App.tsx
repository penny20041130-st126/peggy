import { useEffect, useState } from 'react';
import { CheckoutView } from './components/CheckoutView';
import { HomeDiscovery } from './components/HomeDiscovery';
import { PRODUCTS_CATALOG, ProductId } from './data/catalog';

const BAG_STORAGE_KEY = 'glowhaus_bag';
const FAV_STORAGE_KEY = 'glowhaus_favs';

function loadInitialBag(): Partial<Record<ProductId, number>> {
  const fallback: Partial<Record<ProductId, number>> = { cushion: 1, lip: 1 };
  try {
    const raw = localStorage.getItem(BAG_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return fallback;
    const valid: Partial<Record<ProductId, number>> = {};
    Object.entries(parsed).forEach(([k, v]) => {
      if (k in PRODUCTS_CATALOG && typeof v === 'number' && v > 0) {
        valid[k as ProductId] = v;
      }
    });
    return valid;
  } catch {
    return fallback;
  }
}

function loadInitialFavorites(): Set<ProductId> {
  const fallback = new Set<ProductId>(['lip']);
  try {
    const raw = localStorage.getItem(FAV_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return fallback;
    const valid = parsed.filter(
      (id): id is ProductId => typeof id === 'string' && id in PRODUCTS_CATALOG
    );
    return new Set(valid);
  } catch {
    return fallback;
  }
}

export default function App() {
  const [screen, setScreen] = useState<'home' | 'checkout'>('home');
  const [bag, setBag] = useState<Partial<Record<ProductId, number>>>(loadInitialBag);
  const [favorites, setFavorites] = useState<Set<ProductId>>(loadInitialFavorites);

  useEffect(() => {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bag));
    } catch {
      // Ignore storage quota errors
    }
  }, [bag]);

  useEffect(() => {
    try {
      localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(Array.from(favorites)));
    } catch {
      // Ignore storage quota errors
    }
  }, [favorites]);

  useEffect(() => {
    document.title =
      screen === 'checkout'
        ? 'GLOW HAUS — 結帳確認'
        : 'GLOW HAUS — 首頁推薦與探索';
  }, [screen]);

  const handleAddToBag = (id: ProductId) => {
    setBag((prev) => ({
      ...prev,
      [id]: (prev[id] ?? 0) + 1,
    }));
  };

  const handleUpdateBagQty = (id: ProductId, delta: number) => {
    setBag((prev) => {
      const nextQty = (prev[id] ?? 0) + delta;
      const next = { ...prev };
      if (nextQty <= 0) {
        delete next[id];
      } else {
        next[id] = nextQty;
      }
      return next;
    });
  };

  const handleClearBag = () => {
    setBag({});
  };

  const handleToggleFav = (id: ProductId) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleOpenCheckout = () => {
    setScreen('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackHome = () => {
    setScreen('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface">
      {screen === 'home' ? (
        <HomeDiscovery
          bag={bag}
          favorites={favorites}
          onAddToBag={handleAddToBag}
          onUpdateBagQty={handleUpdateBagQty}
          onToggleFav={handleToggleFav}
          onOpenCheckout={handleOpenCheckout}
        />
      ) : (
        <CheckoutView
          bag={bag}
          onAddToBag={handleAddToBag}
          onUpdateBagQty={handleUpdateBagQty}
          onClearBag={handleClearBag}
          onBackHome={handleBackHome}
        />
      )}
    </div>
  );
}
