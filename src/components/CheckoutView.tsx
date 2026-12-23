import { useMemo, useState } from 'react';
import { PRODUCTS_CATALOG, ProductId, PROMO_CODES } from '../data/catalog';
import { SafeImage } from './SafeImage';

type DeliveryMode = 'pickup' | 'shipping';
type PickupStoreId = 'zhongxiao' | 'xinyi';
type PaymentMethod = 'card' | 'linepay' | 'applepay';

interface CheckoutViewProps {
  bag: Partial<Record<ProductId, number>>;
  onAddToBag: (id: ProductId) => void;
  onUpdateBagQty: (id: ProductId, delta: number) => void;
  onClearBag: () => void;
  onBackHome: () => void;
}

interface CompletedOrder {
  orderNumber: string;
  paidTotal: number;
  destinationLabel: string;
  description: string;
}

export function CheckoutView({
  bag,
  onAddToBag,
  onUpdateBagQty,
  onClearBag,
  onBackHome,
}: CheckoutViewProps) {
  const [ordererName, setOrdererName] = useState('陳語晴');
  const [ordererPhone, setOrdererPhone] = useState('0912-345-678');
  const [ordererEmail, setOrdererEmail] = useState('yuching@glowhaus.tw');

  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('pickup');
  const [pickupStore, setPickupStore] = useState<PickupStoreId>('zhongxiao');

  const [sameAsOrderer, setSameAsOrderer] = useState(true);
  const [shipName, setShipName] = useState('陳語晴');
  const [shipPhone, setShipPhone] = useState('0912-345-678');
  const [shipAddress, setShipAddress] = useState('台北市信義區松仁路 88 號 7 樓');
  const [shipTime, setShipTime] = useState('不指定時段');

  const [promoInput, setPromoInput] = useState('');
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [promoFeedback, setPromoFeedback] = useState<{
    text: string;
    isError: boolean;
  } | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8841');
  const [cardExp, setCardExp] = useState('09 / 28');
  const [cardCvc, setCardCvc] = useState('•••');

  const [invoiceType, setInvoiceType] = useState('會員載具');
  const [orderNote, setOrderNote] = useState('');

  const [completedOrder, setCompletedOrder] = useState<CompletedOrder | null>(null);

  const orderItems = useMemo(() => {
    return (Object.entries(bag) as [ProductId, number][])
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => ({
        ...PRODUCTS_CATALOG[id],
        qty,
      }))
      .filter((item) => Boolean(item.id));
  }, [bag]);

  const totalCount = useMemo(
    () => orderItems.reduce((sum, item) => sum + item.qty, 0),
    [orderItems]
  );

  const subtotal = useMemo(
    () => orderItems.reduce((sum, item) => sum + item.price * item.qty, 0),
    [orderItems]
  );

  const shippingFee = orderItems.length > 0 && deliveryMode === 'shipping' ? 60 : 0;
  const activeDiscount = orderItems.length > 0 ? promoDiscount : 0;
  const grandTotal = Math.max(0, subtotal + shippingFee - activeDiscount);

  const handleOrdererNameChange = (value: string) => {
    setOrdererName(value);
    if (sameAsOrderer) setShipName(value);
  };

  const handleOrdererPhoneChange = (value: string) => {
    setOrdererPhone(value);
    if (sameAsOrderer) setShipPhone(value);
  };

  const handleSameAsOrdererToggle = (checked: boolean) => {
    setSameAsOrderer(checked);
    if (checked) {
      setShipName(ordererName);
      setShipPhone(ordererPhone);
    }
  };

  const applyPromoCode = (rawCode?: string) => {
    const code = (rawCode ?? promoInput).trim().toUpperCase();
    if (rawCode) {
      setPromoInput(code);
    }
    const promo = PROMO_CODES[code];
    if (promo) {
      setPromoDiscount(promo.discount);
      setPromoFeedback({ text: promo.message, isError: false });
    } else {
      setPromoDiscount(0);
      setPromoFeedback({
        text: '無效的折扣碼，請輸入 SEOUL100 或 GLOW50 試試。',
        isError: true,
      });
    }
  };

  const handleSubmitCheckout = () => {
    if (orderItems.length === 0) return;
    const finalName = ordererName.trim() || '陳語晴';
    const finalPhone = ordererPhone.trim() || '0912-345-678';

    let destinationLabel = 'GLOW HAUS 忠孝旗艦店';
    let description = `訂購人 ${finalName}（${finalPhone}）您好，約 2 小時後即可前往門市出示訂單編號取貨。`;

    if (deliveryMode === 'shipping') {
      const recvName = shipName.trim() || finalName;
      const recvAddr = shipAddress.trim() || '台北市信義區松仁路 88 號 7 樓';
      destinationLabel = `宅配給 ${recvName} · ${recvAddr}`;
      description = `訂購人 ${finalName}（${finalPhone}）您好，商品將於 24 小時內從台北倉出貨。`;
    } else if (pickupStore === 'xinyi') {
      destinationLabel = 'GLOW HAUS 信義 A11 概念店';
    }

    setCompletedOrder({
      orderNumber: '#GH-20261216',
      paidTotal: grandTotal,
      destinationLabel,
      description,
    });
    onClearBag();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetCheckout = () => {
    setCompletedOrder(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen w-full max-w-md mx-auto bg-light-surface sm:border-x sm:border-light-outline-variant flex flex-col safe-page-bottom">
      {/* Contextual Header */}
      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-page-margin safe-top pb-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          aria-label="返回首頁"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change shrink-0 cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            arrow_back
          </span>
        </button>

        <h1 className="font-title text-title-lg text-light-on-surface">結帳確認</h1>

        <div
          className="w-10 h-10 flex items-center justify-center text-light-tertiary shrink-0"
          aria-label="安全加密結帳"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            lock
          </span>
        </div>
      </header>

      {completedOrder ? (
        /* Order Confirmation State */
        <main className="flex-1 px-page-margin pt-8 flex flex-col items-center text-center gap-4">
          <div className="w-16 h-16 rounded-full bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-light-tertiary">
            <span
              className="material-symbols-outlined text-display-lg-mobile material-symbols-filled"
              aria-hidden="true"
            >
              check_circle
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-primary tabular-nums">
              訂單編號 {completedOrder.orderNumber}
            </span>
            <h2 className="font-title text-headline-md text-light-on-surface">
              感謝訂購，訂單已成立
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              {completedOrder.description}
            </p>
          </div>
          <div className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-2 text-left">
            <div className="flex items-center justify-between gap-2">
              <span className="font-body text-body-sm text-light-on-surface-variant shrink-0">
                實付金額
              </span>
              <span className="font-title text-title-md text-light-on-surface tabular-nums">
                NT${completedOrder.paidTotal.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-body text-body-sm text-light-on-surface-variant shrink-0">
                {deliveryMode === 'shipping' ? '配送方式' : '取貨門市'}
              </span>
              <span className="font-label text-label-md text-light-tertiary text-right">
                {completedOrder.destinationLabel}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onBackHome}
            className="w-full inline-flex items-center justify-center px-4 py-3 rounded bg-light-primary text-light-on-primary font-label hover:bg-light-primary-container transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <span className="font-label text-label-lg">返回首頁繼續逛逛</span>
          </button>
          <button
            type="button"
            onClick={handleResetCheckout}
            className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <span className="font-label text-label-md">再訂購一筆</span>
          </button>
        </main>
      ) : (
        /* Main Checkout Form */
        <main className="flex-1 px-page-margin pt-4 flex flex-col gap-section">
          {/* 1. Orderer Info */}
          <section aria-labelledby="orderer-heading" className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <h2 id="orderer-heading" className="font-title text-headline-md text-light-on-surface">
                訂購人資訊
              </h2>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                用於取貨通知與發票寄送
              </span>
            </div>
            <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="orderer-name" className="font-label text-label-md text-light-on-surface">
                  訂購人姓名
                </label>
                <input
                  id="orderer-name"
                  type="text"
                  value={ordererName}
                  onChange={(e) => handleOrdererNameChange(e.target.value)}
                  className="rounded bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1">
                  <label htmlFor="orderer-phone" className="font-label text-label-md text-light-on-surface">
                    聯絡手機
                  </label>
                  <input
                    id="orderer-phone"
                    type="tel"
                    value={ordererPhone}
                    onChange={(e) => handleOrdererPhoneChange(e.target.value)}
                    className="rounded bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="orderer-email" className="font-label text-label-md text-light-on-surface">
                    電子信箱
                  </label>
                  <input
                    id="orderer-email"
                    type="email"
                    value={ordererEmail}
                    onChange={(e) => setOrdererEmail(e.target.value)}
                    className="rounded bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 2. Delivery / Store Pickup Method */}
          <section aria-labelledby="delivery-heading" className="flex flex-col gap-3">
            <h2 id="delivery-heading" className="font-title text-headline-md text-light-on-surface">
              取貨與配送方式
            </h2>

            <div className="flex flex-col gap-3">
              <div
                role="tablist"
                aria-label="配送方式"
                className="grid grid-cols-2 gap-1 p-1 rounded bg-light-surface-container-low border border-light-outline-variant"
              >
                <button
                  role="tab"
                  type="button"
                  aria-selected={deliveryMode === 'pickup'}
                  onClick={() => setDeliveryMode('pickup')}
                  className={`py-2 px-3 rounded-sm transition-colors duration-state-change ease-state-change cursor-pointer ${
                    deliveryMode === 'pickup'
                      ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  <span className="font-label text-label-md whitespace-nowrap">
                    門市快速取貨 (免運)
                  </span>
                </button>
                <button
                  role="tab"
                  type="button"
                  aria-selected={deliveryMode === 'shipping'}
                  onClick={() => setDeliveryMode('shipping')}
                  className={`py-2 px-3 rounded-sm transition-colors duration-state-change ease-state-change cursor-pointer ${
                    deliveryMode === 'shipping'
                      ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  <span className="font-label text-label-md whitespace-nowrap">
                    宅配到府 (NT$60)
                  </span>
                </button>
              </div>

              {deliveryMode === 'pickup' ? (
                <div role="tabpanel" className="flex flex-col gap-2.5">
                  <label
                    className={`rounded-md bg-light-surface-container-lowest border p-3 flex items-start gap-3 cursor-pointer ${
                      pickupStore === 'zhongxiao'
                        ? 'border-light-primary'
                        : 'border-light-outline-variant'
                    }`}
                  >
                    <input
                      type="radio"
                      name="pickup-store"
                      value="zhongxiao"
                      checked={pickupStore === 'zhongxiao'}
                      onChange={() => setPickupStore('zhongxiao')}
                      className="mt-1 accent-light-primary"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-title text-title-md text-light-on-surface">
                          GLOW HAUS 忠孝旗艦店
                        </span>
                        <span className="font-label text-label-sm text-light-tertiary tabular-nums shrink-0">
                          350m
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        台北市大安區忠孝東路四段 181 號 · 約 2 小時後可取貨
                      </p>
                    </div>
                  </label>

                  <label
                    className={`rounded-md bg-light-surface-container-lowest border p-3 flex items-start gap-3 cursor-pointer ${
                      pickupStore === 'xinyi'
                        ? 'border-light-primary'
                        : 'border-light-outline-variant'
                    }`}
                  >
                    <input
                      type="radio"
                      name="pickup-store"
                      value="xinyi"
                      checked={pickupStore === 'xinyi'}
                      onChange={() => setPickupStore('xinyi')}
                      className="mt-1 accent-light-primary"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-title text-title-md text-light-on-surface">
                          GLOW HAUS 信義 A11 概念店
                        </span>
                        <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums shrink-0">
                          1.2km
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        台北市信義區松壽路 11 號 1F · 今日 18:00 後可取貨
                      </p>
                    </div>
                  </label>
                </div>
              ) : (
                <div
                  role="tabpanel"
                  className="flex flex-col gap-3 rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-4"
                >
                  <div className="flex items-center justify-between border-b border-light-outline-variant pb-2">
                    <span className="font-title text-title-md text-light-on-surface">
                      收貨人資訊
                    </span>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sameAsOrderer}
                        onChange={(e) => handleSameAsOrdererToggle(e.target.checked)}
                        className="rounded accent-light-primary"
                      />
                      <span className="font-label text-label-sm text-light-primary">
                        同訂購人資訊
                      </span>
                    </label>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="ship-name" className="font-label text-label-md text-light-on-surface">
                      收貨人姓名
                    </label>
                    <input
                      id="ship-name"
                      type="text"
                      value={shipName}
                      onChange={(e) => {
                        setSameAsOrderer(false);
                        setShipName(e.target.value);
                      }}
                      className="rounded bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="ship-phone" className="font-label text-label-md text-light-on-surface">
                      收貨人手機
                    </label>
                    <input
                      id="ship-phone"
                      type="tel"
                      value={shipPhone}
                      onChange={(e) => {
                        setSameAsOrderer(false);
                        setShipPhone(e.target.value);
                      }}
                      className="rounded bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="ship-address" className="font-label text-label-md text-light-on-surface">
                      收貨地址
                    </label>
                    <input
                      id="ship-address"
                      type="text"
                      value={shipAddress}
                      onChange={(e) => setShipAddress(e.target.value)}
                      className="rounded bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="ship-time" className="font-label text-label-md text-light-on-surface">
                      希望送達時段
                    </label>
                    <select
                      id="ship-time"
                      value={shipTime}
                      onChange={(e) => setShipTime(e.target.value)}
                      className="rounded bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                    >
                      <option value="不指定時段">不指定時段（最快 24 小時內送達）</option>
                      <option value="13:00 前">13:00 前</option>
                      <option value="14:00 - 18:00">14:00 - 18:00</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* 3. Order Summary Items */}
          <section aria-labelledby="items-heading" className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <h2 id="items-heading" className="font-title text-headline-md text-light-on-surface">
                訂單商品明細
              </h2>
              <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
                共 {totalCount} 件
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              {orderItems.length === 0 ? (
                <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-4 text-center font-body text-body-md text-light-on-surface-variant">
                  購物袋目前沒有商品，請返回首頁選購或從下方加購。
                </div>
              ) : (
                orderItems.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-3 flex items-center gap-3"
                  >
                    <SafeImage
                      src={item.img}
                      alt={item.title}
                      fallbackLabel={item.brand}
                      className="w-14 h-14 rounded object-cover shrink-0 bg-light-surface-container-low"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="font-label text-label-sm text-light-primary">
                        {item.brand}
                      </span>
                      <h3 className="font-title text-title-md text-light-on-surface truncate">
                        {item.title}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {item.variant} · 單價 NT${item.price}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <span className="font-label text-label-md text-light-on-surface tabular-nums">
                        NT${(item.price * item.qty).toLocaleString()}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onUpdateBagQty(item.id, -1)}
                          aria-label="減少數量"
                          className="w-6 h-6 rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-sm cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-5 text-center font-label text-label-sm tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateBagQty(item.id, 1)}
                          aria-label="增加數量"
                          className="w-6 h-6 rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-sm cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>

            {/* Quick Add Store Items */}
            <div className="flex flex-col gap-1.5 pt-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                加購熱銷商品
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onAddToBag('serum')}
                  className="px-2.5 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:border-light-primary cursor-pointer"
                >
                  + 積雪草精華 NT$620
                </button>
                <button
                  type="button"
                  onClick={() => onAddToBag('blush')}
                  className="px-2.5 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:border-light-primary cursor-pointer"
                >
                  + 布丁膏腮紅 NT$480
                </button>
                <button
                  type="button"
                  onClick={() => onAddToBag('cream')}
                  className="px-2.5 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:border-light-primary cursor-pointer"
                >
                  + B5 修護霜 NT$780
                </button>
              </div>
            </div>
          </section>

          {/* 4. Promo Code & Coupons */}
          <section aria-labelledby="promo-heading" className="flex flex-col gap-2.5">
            <h2 id="promo-heading" className="font-title text-title-md text-light-on-surface">
              優惠折扣
            </h2>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="輸入 SEOUL100 折抵 NT$100"
                className="flex-1 rounded bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => applyPromoCode()}
                className="px-4 py-2 rounded bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change shrink-0 cursor-pointer"
              >
                <span className="font-label text-label-lg">套用</span>
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => applyPromoCode('SEOUL100')}
                className="px-2.5 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-primary hover:border-light-primary cursor-pointer"
              >
                SEOUL100 · 現折 NT$100
              </button>
              <button
                type="button"
                onClick={() => applyPromoCode('GLOW50')}
                className="px-2.5 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-tertiary hover:border-light-primary cursor-pointer"
              >
                GLOW50 · 新客折 NT$50
              </button>
            </div>
            {promoFeedback && (
              <p
                className={`font-body text-body-sm ${
                  promoFeedback.isError ? 'text-light-error' : 'text-light-tertiary'
                }`}
              >
                {promoFeedback.text}
              </p>
            )}
          </section>

          {/* 5. Payment Method */}
          <section aria-labelledby="payment-heading" className="flex flex-col gap-3">
            <h2 id="payment-heading" className="font-title text-headline-md text-light-on-surface">
              付款方式
            </h2>

            <div className="flex flex-col gap-2.5">
              <label
                className={`rounded-md bg-light-surface-container-lowest border p-3 flex flex-col gap-3 cursor-pointer ${
                  paymentMethod === 'card'
                    ? 'border-light-primary'
                    : 'border-light-outline-variant'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="payment-method"
                      checked={paymentMethod === 'card'}
                      onChange={() => setPaymentMethod('card')}
                      className="accent-light-primary"
                    />
                    <span className="font-title text-title-md text-light-on-surface">
                      信用卡 / 金融卡
                    </span>
                  </div>
                  <span
                    className="material-symbols-outlined text-light-primary text-title-lg"
                    aria-hidden="true"
                  >
                    credit_card
                  </span>
                </div>

                {paymentMethod === 'card' && (
                  <div className="grid grid-cols-2 gap-2.5 pt-1 border-t border-light-outline-variant">
                    <div className="col-span-2 flex flex-col gap-1">
                      <label
                        htmlFor="card-num"
                        className="font-label text-label-sm text-light-on-surface-variant"
                      >
                        卡號
                      </label>
                      <input
                        id="card-num"
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="rounded bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="card-exp"
                        className="font-label text-label-sm text-light-on-surface-variant"
                      >
                        有效期限
                      </label>
                      <input
                        id="card-exp"
                        type="text"
                        value={cardExp}
                        onChange={(e) => setCardExp(e.target.value)}
                        className="rounded bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="card-cvc"
                        className="font-label text-label-sm text-light-on-surface-variant"
                      >
                        安全碼
                      </label>
                      <input
                        id="card-cvc"
                        type="text"
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value)}
                        className="rounded bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </label>

              <label
                className={`rounded-md bg-light-surface-container-lowest border p-3 flex items-center justify-between cursor-pointer ${
                  paymentMethod === 'linepay'
                    ? 'border-light-primary'
                    : 'border-light-outline-variant'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="payment-method"
                    checked={paymentMethod === 'linepay'}
                    onChange={() => setPaymentMethod('linepay')}
                    className="accent-light-primary"
                  />
                  <span className="font-title text-title-md text-light-on-surface">LINE Pay</span>
                </div>
                <span className="font-label text-label-sm text-light-tertiary">
                  點數回饋 3%
                </span>
              </label>

              <label
                className={`rounded-md bg-light-surface-container-lowest border p-3 flex items-center justify-between cursor-pointer ${
                  paymentMethod === 'applepay'
                    ? 'border-light-primary'
                    : 'border-light-outline-variant'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="payment-method"
                    checked={paymentMethod === 'applepay'}
                    onChange={() => setPaymentMethod('applepay')}
                    className="accent-light-primary"
                  />
                  <span className="font-title text-title-md text-light-on-surface">
                    Apple Pay
                  </span>
                </div>
                <span
                  className="material-symbols-outlined text-light-on-surface-variant text-title-lg"
                  aria-hidden="true"
                >
                  contactless
                </span>
              </label>
            </div>
          </section>

          {/* 6. Invoice & Order Note */}
          <section
            aria-labelledby="invoice-heading"
            className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-3"
          >
            <h2 id="invoice-heading" className="font-title text-title-md text-light-on-surface">
              電子發票與訂單備註
            </h2>
            <div className="flex flex-col gap-1">
              <label
                htmlFor="invoice-type"
                className="font-label text-label-sm text-light-on-surface-variant"
              >
                發票開立方式
              </label>
              <select
                id="invoice-type"
                value={invoiceType}
                onChange={(e) => setInvoiceType(e.target.value)}
                className="rounded bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
              >
                <option value="會員載具">電子發票（GLOW HAUS 會員載具）</option>
                <option value="手機條碼">手機條碼載具</option>
                <option value="公司統編">三聯式發票（公司統編）</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label
                htmlFor="order-note"
                className="font-label text-label-sm text-light-on-surface-variant"
              >
                訂單備註（選填）
              </label>
              <input
                id="order-note"
                type="text"
                value={orderNote}
                onChange={(e) => setOrderNote(e.target.value)}
                placeholder="例如：需要試用包或禮物包裝"
                className="rounded bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none"
              />
            </div>
          </section>

          {/* 7. Price Breakdown */}
          <section
            aria-labelledby="summary-heading"
            className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-2.5"
          >
            <h2 id="summary-heading" className="font-title text-title-md text-light-on-surface">
              金額明細
            </h2>
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface-variant">
                商品小計
              </span>
              <span className="font-body text-body-md text-light-on-surface tabular-nums">
                NT${subtotal.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface-variant">運費</span>
              <span
                className={`font-body text-body-md tabular-nums ${
                  shippingFee === 0 ? 'text-light-tertiary' : 'text-light-on-surface'
                }`}
              >
                {shippingFee === 0 ? '免運費' : `NT$${shippingFee}`}
              </span>
            </div>
            {activeDiscount > 0 && (
              <div className="flex items-center justify-between">
                <span className="font-body text-body-md text-light-primary">優惠折抵</span>
                <span className="font-body text-body-md text-light-primary tabular-nums">
                  -NT${activeDiscount}
                </span>
              </div>
            )}
            <div className="border-t border-light-outline-variant pt-2.5 flex items-center justify-between">
              <span className="font-title text-title-md text-light-on-surface">應付總額</span>
              <span className="font-title text-title-lg text-light-primary tabular-nums">
                NT${grandTotal.toLocaleString()}
              </span>
            </div>
          </section>
        </main>
      )}

      {/* Sticky Bottom Pay Bar */}
      {!completedOrder && (
        <footer className="fixed bottom-0 left-0 right-0 z-30 max-w-md mx-auto bg-light-surface-container-lowest border-t border-light-outline-variant px-page-margin pt-3 safe-bottom flex flex-col gap-2">
          <div className="flex items-center justify-center gap-1.5 text-light-on-surface-variant">
            <span
              className="material-symbols-outlined text-body-md text-light-tertiary"
              aria-hidden="true"
            >
              verified_user
            </span>
            <span className="font-label text-label-sm">SSL 256-bit 加密安全交易</span>
          </div>
          <button
            type="button"
            disabled={orderItems.length === 0}
            onClick={handleSubmitCheckout}
            className={`w-full inline-flex items-center justify-center px-4 py-3 rounded bg-light-primary text-light-on-primary font-label hover:bg-light-primary-container transition-colors duration-state-change ease-state-change ${
              orderItems.length === 0 ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
            }`}
          >
            <span className="font-label text-label-lg tabular-nums">
              {orderItems.length === 0
                ? '請先選擇商品'
                : `確認付款 NT$${grandTotal.toLocaleString()}`}
            </span>
          </button>
        </footer>
      )}
    </div>
  );
}
