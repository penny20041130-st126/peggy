export type ProductId = 'cushion' | 'lip' | 'serum' | 'blush' | 'cream';
export type CategoryKey = 'all' | 'base' | 'skincare' | 'lip' | 'cheek';
export type RankTabKey = 'all' | 'skincare' | 'makeup';
export type StoreKey = 'zhongxiao' | 'xinyi' | 'zhongshan';

export interface Product {
  id: ProductId;
  brand: string;
  categoryLabel: string;
  cat: Exclude<CategoryKey, 'all'>;
  title: string;
  shortTitle: string;
  variant: string;
  shortDesc: string;
  fullDesc: string;
  price: number;
  img: string;
  stock: string;
}

export interface RankingEntry {
  productId: ProductId;
  rank: number;
  title: string;
  subtitle: string;
}

export interface StoreInfo {
  key: StoreKey;
  shortLabel: string;
  distanceLabel: string;
  meta: string;
  walkTime: string;
  name: string;
  address: string;
  route: string;
  pinPositionClass: string;
  stock: Record<ProductId, string>;
}

export const STORE_MAP_BG_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrDtcXPQpYUxIL37rMdCJ9rpRYPAGr91GlNkViqM5owfwEys1gwYkhpHyX2uRed23-zLwNeTsXsUBMA78qh87pWsiUXW_HoZg1i-nFu9jJxMQ7FRO7i_EoZkaQN922Z0EbtDo4qaUHaXNevu48m4IEz6t6ZBMbxvbb3BQpFuARQuvFyV17sjGzODmGmbhd2oSLoqXRhHLDTtctgEeGHoMLdOaC8fR1ZJCrUu3D_BAQ6UO1Dan1O7';

export const PRODUCTS_CATALOG: Record<ProductId, Product> = {
  cushion: {
    id: 'cushion',
    brand: 'AMUSE',
    categoryLabel: '底妝氣墊',
    cat: 'base',
    title: '絲絨水光氣墊粉餅 SPF50+',
    shortTitle: '絲絨水光氣墊粉餅',
    variant: '01 純淨象牙白',
    shortDesc: '70% 白樺樹保濕精華，微霧水光肌持妝 12 小時',
    fullDesc:
      '添加 70% 白樺樹保濕精華，一拍呈現韓系清透微霧水光肌，持妝 12 小時不暗沉，適合乾肌與混合肌日常上妝。',
    price: 890,
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrBPyyd1QXBNXXwW39geo85YNnsntTP5EKc2rlsR1v18peZkJN3PheLUHeCW0NYeND0dCtYPz9nQGZprBD2PqDPHDhFr_aIqs_2sQqX6jVD6uk7kAMY3ba9_3Pyl-1Gh9uFEJL1-VUNirCBgOcrLU77padUcnS0vWB55Z3Jd-c2BBEw_lrXISC23kzdocmhv-Id0tnRgKQTx-ftVMRaOrtqIhBOnu-GsUaBT92mMDnOEQkws5t3aTg',
    stock: '忠孝旗艦店、信義 A11 現貨試色中',
  },
  lip: {
    id: 'lip',
    brand: 'ROM&ND',
    categoryLabel: '水光唇彩',
    cat: 'lip',
    title: '水光果汁唇釉 #25',
    shortTitle: '水光果汁唇釉 #25',
    variant: '25 醇厚無花果',
    shortDesc: '清透玻璃光澤不顯唇紋',
    fullDesc:
      '高保濕成膜配方，單擦呈現自然透亮玻璃唇感，疊擦更顯飽和顯白，不黏膩且長效潤澤。',
    price: 390,
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrCh15lgEjWGzyIhz7BcF8w9gRWV4HdDtjBlSzSBIX5awTkJBYeJi4dOolQIuHfA3eiD8OzXbSs4Q-Dv0EnR1TsE88YxVcq2F3x0w8tU_SQmzbQ16SYJYtRcjtijHR4SJYT9_KkRccA5YPv0yBQIcFMMhZJAvoH_DJJINOcgmrl7dni6hD1CvnKwPvudzkTTK92tpHvhOZG4HgS09bSVVKE71853D1xVfJ9-6eS_-QStJmlp0yi7csMw',
    stock: '全門市皆有現貨供應',
  },
  serum: {
    id: 'serum',
    brand: 'SKIN1004',
    categoryLabel: '保養修護',
    cat: 'skincare',
    title: '積雪草舒緩修護精華',
    shortTitle: '積雪草舒緩精華',
    variant: '100ml 修護安瓶',
    shortDesc: '純淨積雪草舒緩穩膚',
    fullDesc:
      '嚴選馬達加斯加高純度積雪草萃取，質地清爽好吸收，能快速舒緩泛紅不適並強化肌膚保水屏障。',
    price: 620,
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrDoJaXP0J0VFO-IQ5yofA_PUZjAh7WvrKt4VhoNZM5vcSkq-W2r3BIClaZjEVMfn08UnqLBdaaQ5AwOzuMAH7aFXyqN6AAhtaxgCvveoJkr5m7rChP_zGeib693dH6aDaWHq4uXlTa7POy7-atos9CWMEG4ovKy4L9cCu2n5t3qcU45uFYMkHqJmrBPGAVn3LNBhfdCZg9MC3zv2hLfS0agId5SQDBVZHKfdokmDlRANCDhQ7A',
    stock: '忠孝旗艦店、中山南西店熱銷補貨中',
  },
  blush: {
    id: 'blush',
    brand: 'fwee',
    categoryLabel: '眼妝頰彩',
    cat: 'cheek',
    title: '布丁膏唇頰兩用霜',
    shortTitle: '布丁膏唇頰兩用霜',
    variant: 'ND04 柔霧杏桃',
    shortDesc: '軟糯柔焦自然好氣色',
    fullDesc:
      '獨特布丁般彈潤慕斯質地，手指輕拍即可均勻暈染雙頰與唇部，打造柔霧零界線的韓系好氣色。',
    price: 480,
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrDddEQexT3mMeY_xAGe6YQjFIm4gzyDv-gZBMfJd_pExiHmhZmP0VipVgapnY_rZ_WhAmlHpNBn-vwD3kY0u5RQE6VibTFCi7xtcOuEOI5NMZJOaOMdl8XwHWlRXttyGkVay8VcnybCgc8nD1cA2AHhneLFiFlgMNjY9KYcUTl7j3adGDj1TC1huCH3EfnGEQY3go1hj6H6hLahJZjl5pCaNKJ7T__eYFGpDXHoyXNRVftcSv4',
    stock: '忠孝旗艦店、信義 A11 現貨供應',
  },
  cream: {
    id: 'cream',
    brand: 'AESTURA',
    categoryLabel: '保養修護',
    cat: 'skincare',
    title: 'B5 屏障修護霜',
    shortTitle: 'B5 屏障修護霜',
    variant: '80ml 保濕修護',
    shortDesc: '神經醯胺長效鎖水',
    fullDesc:
      '含高密度神經醯胺與維他命 B5 保濕膠囊，一抹融化於肌膚表層，修護乾燥脫皮並維持整日水潤。',
    price: 780,
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrAKV9S1VpiBuWt-o4vsWP7shSbbgIF3eUccIvEkmoD_oWiV_02gXhfM4JLbEV_1flUaX3I9bq0-AHEsATO7_w8zucaQReenR_E-NV2hqoc-AkZ1BrV0hWe5ypsmVysDYKsrGjjVF_nlCL-sZt2PlIqXP1GFZv4q9VoGmJP1IA1c4IhnEKh0TceuioFLbmSA7g4GGsxgOUgygbIWNHZYn93dh9SRGT66QVZHvP6Jt3wEqJMpkgI',
    stock: '全門市皆有現貨供應',
  },
};

export const RECOMMENDED_IDS: ProductId[] = ['lip', 'serum', 'blush', 'cream'];

export const CATEGORY_FILTERS: { key: CategoryKey; label: string }[] = [
  { key: 'all', label: '全部精選' },
  { key: 'base', label: '底妝氣墊' },
  { key: 'skincare', label: '保養修護' },
  { key: 'lip', label: '水光唇彩' },
  { key: 'cheek', label: '眼妝頰彩' },
];

export const RANKING_LISTS: Record<RankTabKey, RankingEntry[]> = {
  all: [
    {
      productId: 'serum',
      rank: 1,
      title: '積雪草舒緩修護精華',
      subtitle: 'SKIN1004 · 4.9 ★ (1,240)',
    },
    {
      productId: 'lip',
      rank: 2,
      title: '水光果汁唇釉 #25',
      subtitle: 'ROM&ND · 4.8 ★ (980)',
    },
    {
      productId: 'cushion',
      rank: 3,
      title: '絲絨水光氣墊粉餅',
      subtitle: 'AMUSE · 4.8 ★ (765)',
    },
  ],
  skincare: [
    {
      productId: 'serum',
      rank: 1,
      title: '積雪草舒緩修護精華',
      subtitle: 'SKIN1004 · 敏感肌穩膚首選',
    },
    {
      productId: 'cream',
      rank: 2,
      title: 'B5 屏障修護霜',
      subtitle: 'AESTURA · 韓醫美院線熱銷',
    },
  ],
  makeup: [
    {
      productId: 'lip',
      rank: 1,
      title: '水光果汁唇釉 #25',
      subtitle: 'ROM&ND · 人氣色號無花果',
    },
    {
      productId: 'blush',
      rank: 2,
      title: '布丁膏唇頰兩用霜',
      subtitle: 'fwee · 聖水洞必買清單',
    },
  ],
};

export const STORES: Record<StoreKey, StoreInfo> = {
  zhongxiao: {
    key: 'zhongxiao',
    shortLabel: '忠孝旗艦店',
    distanceLabel: '350m',
    meta: '距離 350m · 營業至 22:00',
    walkTime: '距離 350m · 步行約 4 分鐘',
    name: 'GLOW HAUS 忠孝旗艦店',
    address: '台北市大安區忠孝東路四段 181 號 · 現場提供全系列試色與韓式膚質檢測。',
    route: '捷運忠孝敦化站 2 號出口直行約 250 公尺即達。',
    pinPositionClass: 'top-8 left-12',
    stock: {
      cushion: '現貨充足',
      lip: '現貨充足',
      serum: '僅剩 3 件',
      blush: '現貨充足',
      cream: '現貨充足',
    },
  },
  xinyi: {
    key: 'xinyi',
    shortLabel: '信義 A11',
    distanceLabel: '1.2km',
    meta: '距離 1.2km · 營業至 21:30',
    walkTime: '距離 1.2km · 捷運約 8 分鐘',
    name: 'GLOW HAUS 信義 A11 概念店',
    address: '台北市信義區松壽路 11 號 1F · 主打人氣彩妝試色吧與快速取貨櫃檯。',
    route: '捷運市政府站 3 號出口經微風松高步行約 4 分鐘。',
    pinPositionClass: 'bottom-8 right-10',
    stock: {
      cushion: '現貨充足',
      lip: '僅剩 2 件',
      serum: '補貨中',
      blush: '現貨充足',
      cream: '現貨充足',
    },
  },
  zhongshan: {
    key: 'zhongshan',
    shortLabel: '中山南西',
    distanceLabel: '2.4km',
    meta: '距離 2.4km · 營業至 22:00',
    walkTime: '距離 2.4km · 捷運約 12 分鐘',
    name: 'GLOW HAUS 中山南西選品店',
    address: '台北市中山區南京西路 14 號 · 獨家引進聖水洞小眾香氛與純素保養系列。',
    route: '捷運中山站 4 號出口右轉步行約 2 分鐘。',
    pinPositionClass: 'top-6 right-16',
    stock: {
      cushion: '僅剩 4 件',
      lip: '現貨充足',
      serum: '現貨充足',
      blush: '僅剩 2 件',
      cream: '現貨充足',
    },
  },
};

export const PROMO_CODES: Record<string, { discount: number; message: string }> = {
  SEOUL100: {
    discount: 100,
    message: '已套用優惠碼 SEOUL100，折抵 NT$100。',
  },
  GLOW50: {
    discount: 50,
    message: '已套用新客優惠碼 GLOW50，折抵 NT$50。',
  },
};
