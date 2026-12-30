import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { IMAGES } from '../data/seedData';
import { useJournal } from '../store/JournalContext';
import type { EntryCategory, OrderAgainVerdict } from '../types';

interface EditableLineItem {
  id: string;
  name: string;
  qty: number;
  price: number;
  rating: number;
  orderAgain: OrderAgainVerdict;
  notes: string;
}

const DEFAULT_DINING_ITEMS: EditableLineItem[] = [
  {
    id: 'li-1',
    name: 'Chicken Dum Biryani',
    qty: 1,
    price: 280,
    rating: 5,
    orderAgain: 'Definitely',
    notes: '',
  },
  {
    id: 'li-2',
    name: 'Alfredo Pasta',
    qty: 1,
    price: 350,
    rating: 4.5,
    orderAgain: 'Definitely',
    notes: '',
  },
  {
    id: 'li-3',
    name: 'Chocolate Brownie',
    qty: 1,
    price: 180,
    rating: 4.5,
    orderAgain: 'Definitely',
    notes: '',
  },
];

export function AddExperienceView() {
  const { addPrefill, clearAddPrefill, addExperience, navigate, showToast } = useJournal();

  const [mode, setMode] = useState<'dining' | 'stay'>(addPrefill?.mode ?? 'dining');
  const [step, setStep] = useState<1 | 2 | 3>(2);
  const [category, setCategory] = useState<EntryCategory>('restaurant');

  // Place & Bill metadata
  const [restaurantName, setRestaurantName] = useState(
    addPrefill?.placeName ?? "Nawab's Courtyard"
  );
  const [billDate, setBillDate] = useState('14 Dec 2026');
  const [address, setAddress] = useState(
    addPrefill?.address ?? 'MG Road, Labbipet, Vijayawada'
  );
  const [city, setCity] = useState(addPrefill?.city ?? 'Vijayawada');
  const [experienceNotes, setExperienceNotes] = useState('');

  // Bill image & AI scan state
  const [billPreviewUrl, setBillPreviewUrl] = useState<string>(IMAGES.billSample);
  const [isScanning, setIsScanning] = useState(false);
  const [scanStatus, setScanStatus] = useState<'ready' | 'scanning' | 'done' | 'error'>('ready');
  const [scanError, setScanError] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // Dining items
  const [items, setItems] = useState<EditableLineItem[]>(() =>
    addPrefill?.dishName
      ? [
          {
            id: `li-${Date.now()}`,
            name: addPrefill.dishName,
            qty: 1,
            price: 0,
            rating: 4.5,
            orderAgain: 'Definitely',
            notes: '',
          },
        ]
      : DEFAULT_DINING_ITEMS
  );
  const [taxes, setTaxes] = useState<number>(130);

  // Stay-specific fields
  const [roomType, setRoomType] = useState('Sea-view Teak Cottage');
  const [nights, setNights] = useState(2);
  const [totalStayCost, setTotalStayCost] = useState(14800);
  const [wouldStayAgain, setWouldStayAgain] = useState<OrderAgainVerdict>('Definitely');
  const [stayRatings, setStayRatings] = useState({
    room: 5.0,
    cleanliness: 5.0,
    staff: 4.8,
    food: 4.9,
    amenities: 4.5,
    location: 5.0,
  });

  useEffect(() => {
    if (!addPrefill) return;
    setMode(addPrefill.mode);
    if (addPrefill.placeName) setRestaurantName(addPrefill.placeName);
    if (addPrefill.city) setCity(addPrefill.city);
    if (addPrefill.address) setAddress(addPrefill.address);
    if (addPrefill.dishName) {
      setItems([
        {
          id: `li-${Date.now()}`,
          name: addPrefill.dishName,
          qty: 1,
          price: 200,
          rating: 4.5,
          orderAgain: 'Definitely',
          notes: '',
        },
      ]);
      setTaxes(0);
    }
    if (addPrefill.mode === 'stay') {
      setStep(1);
    }
  }, [addPrefill]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + Math.max(1, item.qty) * Math.max(0, item.price), 0),
    [items]
  );

  const finalTotal = subtotal + Math.max(0, taxes);

  const handleFileSelected = async (file: File | null | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select an image file of your bill.', 'berry');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      setBillPreviewUrl(dataUrl);
      setIsScanning(true);
      setScanStatus('scanning');
      setScanError('');

      try {
        const res = await fetch('/api/scan-bill', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: dataUrl,
            mimeType: file.type || 'image/jpeg',
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Could not scan bill.');
        }

        if (data.restaurantName) setRestaurantName(data.restaurantName);
        if (data.billDate) setBillDate(data.billDate);
        if (data.address) setAddress(data.address);
        if (data.city) setCity(data.city);
        if (typeof data.taxes === 'number') setTaxes(data.taxes);
        if (Array.isArray(data.items) && data.items.length > 0) {
          setItems(
            data.items.map((item: { name: string; qty: number; price: number }, idx: number) => ({
              id: `scanned-${Date.now()}-${idx}`,
              name: item.name,
              qty: item.qty || 1,
              price: item.price || 0,
              rating: 4.5,
              orderAgain: 'Definitely' as OrderAgainVerdict,
              notes: '',
            }))
          );
        }
        setScanStatus('done');
        showToast('Bill scanned and items extracted. Please review.', 'teal');
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Unable to scan bill right now.';
        setScanError(msg);
        setScanStatus('error');
        showToast(msg, 'berry');
      } finally {
        setIsScanning(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    void handleFileSelected(file);
  };

  const updateItem = (id: string, patch: Partial<EditableLineItem>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const addEmptyItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `li-${Date.now()}`,
        name: '',
        qty: 1,
        price: 0,
        rating: 4.0,
        orderAgain: 'Definitely',
        notes: '',
      },
    ]);
  };

  const handleSaveExperience = (isDraft: boolean) => {
    if (!restaurantName.trim()) {
      showToast('Please enter a place or restaurant name.', 'berry');
      setStep(1);
      return;
    }

    const saved = addExperience({
      mode,
      placeName: restaurantName.trim(),
      city: city.trim() || 'Bengaluru',
      address: address.trim() || city.trim() || 'Bengaluru',
      dateLabel: billDate.trim() || '14 Dec 2026',
      taxes,
      category: mode === 'stay' ? 'stay' : category,
      notes: experienceNotes,
      items: items.filter((i) => i.name.trim().length > 0),
      roomType,
      nights,
      totalStayCost,
      stayRatings,
      wouldStayAgain,
      wishlistIdToRemove: addPrefill?.wishlistId,
    });

    clearAddPrefill();

    if (isDraft) {
      navigate('journal');
    } else if (mode === 'stay') {
      navigate('hotels', { placeId: saved.placeId });
    } else if (saved.firstDishId) {
      navigate('dish-review', { dishId: saved.firstDishId, placeId: saved.placeId });
    } else {
      navigate('place-detail', { placeId: saved.placeId });
    }
  };

  return (
    <div className="flex flex-col gap-gutter-lg lg:gap-gutter-xl">
      {/* Hidden file & camera inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          void handleFileSelected(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          void handleFileSelected(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {/* Progress & Type Selector */}
      <section className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-md lg:text-headline-lg text-deep-ink">
            Log a New Memory
          </h1>
          <p className="font-body text-body-sm lg:text-body-md text-ink-muted mt-0.5">
            Step {step} of 3 ·{' '}
            {step === 1
              ? 'Choose the place, city, and date.'
              : mode === 'stay'
                ? 'Capture stay details and category ratings.'
                : step === 2
                  ? 'Extract dishes from your bill or add them manually.'
                  : 'Add quick ratings and save to your journal.'}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-gutter-xs sm:gap-gutter-sm bg-surface p-1.5 rounded-full border border-surface-border w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setMode('dining')}
            className={`inline-flex items-center justify-center gap-1.5 px-gutter-md py-2 rounded-full font-label text-label-md transition-colors cursor-pointer whitespace-nowrap ${
              mode === 'dining'
                ? 'bg-coral-tint text-coral-deep'
                : 'text-ink-muted hover:text-deep-ink'
            }`}
          >
            <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
              restaurant
            </span>
            Food &amp; Dining
          </button>
          <button
            type="button"
            onClick={() => setMode('stay')}
            className={`inline-flex items-center justify-center gap-1.5 px-gutter-md py-2 rounded-full font-label text-label-md transition-colors cursor-pointer whitespace-nowrap ${
              mode === 'stay'
                ? 'bg-teal-tint text-teal-deep'
                : 'text-ink-muted hover:text-deep-ink'
            }`}
          >
            <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
              hotel
            </span>
            Hotel &amp; Stay
          </button>
        </div>
      </section>

      {/* Progress Stepper */}
      <div className="grid grid-cols-3 gap-gutter-xs sm:gap-gutter-md">
        {(
          [
            {
              num: 1 as const,
              short: '1. Place',
              full: '1. Place & Date',
              icon: step > 1 ? 'check_circle' : 'location_on',
            },
            {
              num: 2 as const,
              short: mode === 'stay' ? '2. Stay' : '2. Scan Bill',
              full: mode === 'stay' ? '2. Stay Details' : '2. Scan Bill & Dishes',
              icon: mode === 'stay' ? 'hotel' : 'receipt_long',
            },
            {
              num: 3 as const,
              short: '3. Rate',
              full: '3. Rate & Save',
              icon: 'star',
            },
          ] as const
        ).map((s) => {
          const isCurrent = step === s.num;
          const isCompleted = step > s.num;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => setStep(s.num)}
              className={`flex items-center justify-center sm:justify-start gap-1 sm:gap-gutter-sm py-2.5 px-2 sm:p-gutter-md rounded-md border transition-colors cursor-pointer ${
                isCurrent
                  ? 'bg-coral-tint border-juicy-coral text-coral-deep'
                  : 'bg-surface border-surface-border text-deep-ink hover:bg-surface-warm'
              }`}
            >
              <span
                className={`material-symbols-outlined text-body-md sm:text-title-md ${
                  isCompleted
                    ? 'material-fill text-fresh-teal'
                    : isCurrent
                      ? 'text-coral-deep'
                      : 'text-ink-muted'
                }`}
                aria-hidden="true"
              >
                {s.icon}
              </span>
              <span className="font-label text-label-sm sm:text-label-md sm:hidden">
                {s.short}
              </span>
              <span className="hidden sm:inline font-label text-label-md">{s.full}</span>
            </button>
          );
        })}
      </div>

      {/* Step 1: Place & Date */}
      {step === 1 && (
        <section className="bg-surface rounded-md border border-surface-border p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-3xl">
          <div>
            <h2 className="font-headline text-headline-sm text-deep-ink">
              Where did you {mode === 'stay' ? 'stay' : 'eat'}?
            </h2>
            <p className="font-body text-body-sm text-ink-muted">
              Add basic details first, then scan your bill or enter items.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="font-label text-label-sm text-ink-muted">
                {mode === 'stay' ? 'Hotel or Resort Name' : 'Restaurant or Café Name'}
              </span>
              <input
                type="text"
                value={restaurantName}
                onChange={(e) => setRestaurantName(e.target.value)}
                placeholder={mode === 'stay' ? 'e.g. Malabar Coastal Villa' : "e.g. Nawab's Courtyard"}
                className="rounded-stitch bg-vanilla-cream border border-surface-border px-3 py-2.5 font-body text-body-md text-deep-ink"
              />
            </label>

            {mode === 'dining' && (
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-ink-muted">Place Type</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as EntryCategory)}
                  className="rounded-stitch bg-vanilla-cream border border-surface-border px-3 py-2.5 font-body text-body-md text-deep-ink"
                >
                  <option value="restaurant">Restaurant</option>
                  <option value="cafe">Café / Bakery</option>
                </select>
              </label>
            )}

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-ink-muted">City</span>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Bengaluru"
                className="rounded-stitch bg-vanilla-cream border border-surface-border px-3 py-2.5 font-body text-body-md text-deep-ink"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-ink-muted">Date</span>
              <input
                type="text"
                value={billDate}
                onChange={(e) => setBillDate(e.target.value)}
                placeholder="14 Dec 2026"
                className="rounded-stitch bg-vanilla-cream border border-surface-border px-3 py-2.5 font-mono text-body-md text-deep-ink"
              />
            </label>

            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="font-label text-label-sm text-ink-muted">Address / Neighbourhood</span>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, area, city"
                className="rounded-stitch bg-vanilla-cream border border-surface-border px-3 py-2.5 font-body text-body-md text-deep-ink"
              />
            </label>
          </div>

          <div className="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-surface-border">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-gutter-xs px-gutter-lg py-3 rounded-full bg-coral-deep text-on-coral-deep font-label text-label-lg hover:bg-juicy-coral hover:text-on-juicy-coral transition-colors cursor-pointer"
            >
              Continue to {mode === 'stay' ? 'Stay Details' : 'Bill Scan'}
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>
        </section>
      )}

      {/* Step 2: Dining Bill Scan & Extraction */}
      {step === 2 && mode === 'dining' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-start">
          {/* Left: Uploaded Bill */}
          <section className="lg:col-span-5 bg-surface rounded-md border border-surface-border p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-sm text-deep-ink">Uploaded Bill</h2>
              <span
                className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                  scanStatus === 'scanning'
                    ? 'bg-mango-tint text-on-mango-yellow'
                    : scanStatus === 'error'
                      ? 'bg-berry-tint text-berry-deep'
                      : 'bg-teal-tint text-teal-deep'
                }`}
              >
                {scanStatus === 'scanning'
                  ? 'Scanning...'
                  : scanStatus === 'done'
                    ? 'Extracted'
                    : scanStatus === 'error'
                      ? 'Check Image'
                      : 'AI Vision Ready'}
              </span>
            </div>

            <div className="rounded-stitch border border-surface-border overflow-hidden bg-surface-warm relative">
              <SafeImage
                src={billPreviewUrl}
                alt="Uploaded restaurant bill preview"
                fallbackIcon="receipt_long"
                className="w-full h-52 lg:h-72 object-cover"
              />
              {isScanning && (
                <div className="absolute inset-0 bg-deep-ink/50 flex flex-col items-center justify-center gap-2 text-surface">
                  <span className="material-symbols-outlined text-4xl animate-spin" aria-hidden="true">
                    progress_activity
                  </span>
                  <span className="font-label text-label-md">Reading receipt items...</span>
                </div>
              )}
            </div>

            {scanError && (
              <div className="rounded-stitch bg-berry-tint border border-berry-pink p-gutter-sm text-berry-deep font-body text-body-sm">
                {scanError}
              </div>
            )}

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-md p-gutter-md flex flex-col items-center text-center gap-gutter-sm transition-colors ${
                isDragging ? 'border-juicy-coral bg-coral-tint' : 'border-surface-border bg-vanilla-cream'
              }`}
            >
              <span
                className="material-symbols-outlined text-headline-md text-coral-deep hidden sm:inline-block"
                aria-hidden="true"
              >
                upload_file
              </span>
              <p className="font-body text-body-sm text-ink-muted hidden sm:block">
                Drag &amp; drop another receipt, or scan directly
              </p>
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-gutter-sm w-full">
                <button
                  type="button"
                  disabled={isScanning}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-gutter-md py-2.5 sm:py-2 rounded-full bg-surface border border-surface-border font-label text-label-md text-deep-ink hover:bg-surface-warm cursor-pointer disabled:opacity-60"
                >
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                    upload_file
                  </span>
                  Upload File
                </button>
                <button
                  type="button"
                  disabled={isScanning}
                  onClick={() => cameraInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-gutter-md py-2.5 sm:py-2 rounded-full bg-teal-deep text-on-teal-deep font-label text-label-md hover:opacity-90 cursor-pointer disabled:opacity-60"
                >
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                    photo_camera
                  </span>
                  Take Photo
                </button>
              </div>
            </div>
          </section>

          {/* Right: Editable Extracted Bill Details */}
          <section className="lg:col-span-7 bg-surface rounded-md border border-surface-border p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md lg:gap-gutter-lg">
            <div className="flex items-center justify-between gap-2 border-b border-surface-border pb-gutter-sm lg:pb-gutter-md">
              <div>
                <h2 className="font-headline text-headline-sm text-deep-ink">
                  Review Extracted Items
                </h2>
                <p className="font-body text-body-sm text-ink-muted">
                  Edit any field, add missing dishes, or remove items before saving.
                </p>
              </div>
              <button
                type="button"
                onClick={addEmptyItem}
                className="inline-flex items-center gap-1 px-3 lg:px-gutter-md py-1.5 rounded-full bg-coral-tint text-coral-deep font-label text-label-sm lg:text-label-md shrink-0 cursor-pointer hover:opacity-90"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  add_circle
                </span>
                Add Dish
              </button>
            </div>

            {/* Place & Bill Metadata */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm lg:gap-gutter-md">
              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="font-label text-label-sm text-ink-muted">Restaurant Name</span>
                <input
                  type="text"
                  value={restaurantName}
                  onChange={(e) => setRestaurantName(e.target.value)}
                  className="rounded-stitch bg-vanilla-cream border border-surface-border px-3 py-2 font-body text-body-md text-deep-ink"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-ink-muted">Bill Date</span>
                <input
                  type="text"
                  value={billDate}
                  onChange={(e) => setBillDate(e.target.value)}
                  className="rounded-stitch bg-vanilla-cream border border-surface-border px-3 py-2 font-mono text-body-md text-deep-ink"
                />
              </label>
              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="font-label text-label-sm text-ink-muted">Address (Extracted)</span>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="rounded-stitch bg-vanilla-cream border border-surface-border px-3 py-2 font-body text-body-md text-deep-ink"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-ink-muted">City</span>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="rounded-stitch bg-vanilla-cream border border-surface-border px-3 py-2 font-body text-body-md text-deep-ink"
                />
              </label>
            </div>

            {/* Line Items */}
            <div className="flex flex-col gap-gutter-sm">
              <div className="hidden sm:grid grid-cols-12 gap-gutter-sm px-2 font-label text-label-sm text-ink-muted">
                <span className="col-span-6">Dish / Item</span>
                <span className="col-span-2 text-center">Qty</span>
                <span className="col-span-3 text-right">Price (₹)</span>
                <span className="col-span-1"></span>
              </div>

              {items.map((item) => (
                <div
                  key={item.id}
                  className="bg-surface-warm p-gutter-sm sm:p-2 rounded-stitch flex flex-col sm:grid sm:grid-cols-12 gap-gutter-xs sm:gap-gutter-sm sm:items-center"
                >
                  <input
                    type="text"
                    value={item.name}
                    aria-label="Dish name"
                    placeholder="Dish name"
                    onChange={(e) => updateItem(item.id, { name: e.target.value })}
                    className="sm:col-span-6 w-full rounded-stitch bg-surface border border-surface-border px-2.5 py-1.5 font-body text-body-md text-deep-ink"
                  />
                  <div className="flex items-center gap-gutter-sm sm:contents">
                    <label className="flex items-center gap-1.5 flex-1 sm:col-span-2 sm:block">
                      <span className="font-label text-label-sm text-ink-muted sm:hidden">Qty</span>
                      <input
                        type="number"
                        min={1}
                        value={item.qty}
                        onChange={(e) =>
                          updateItem(item.id, { qty: Math.max(1, Number(e.target.value) || 1) })
                        }
                        className="w-16 sm:w-full rounded-stitch bg-surface border border-surface-border px-2 py-1.5 text-center font-mono text-body-md text-deep-ink tabular-nums"
                      />
                    </label>
                    <label className="flex items-center gap-1.5 flex-1 sm:col-span-3 sm:block">
                      <span className="font-label text-label-sm text-ink-muted sm:hidden">₹</span>
                      <input
                        type="number"
                        min={0}
                        value={item.price}
                        onChange={(e) =>
                          updateItem(item.id, { price: Math.max(0, Number(e.target.value) || 0) })
                        }
                        className="w-full rounded-stitch bg-surface border border-surface-border px-2.5 py-1.5 text-right font-mono text-body-md text-deep-ink tabular-nums"
                      />
                    </label>
                    <button
                      type="button"
                      aria-label={`Remove ${item.name || 'item'}`}
                      onClick={() => removeItem(item.id)}
                      className="sm:col-span-1 w-8 h-8 rounded-stitch text-ink-muted hover:text-error flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        delete
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Totals Breakdown */}
            <div className="border-t border-surface-border pt-gutter-md flex flex-col gap-gutter-xs">
              <div className="flex justify-between font-body text-body-md text-ink-muted">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center font-body text-body-md text-ink-muted">
                <span>Taxes &amp; Service Charge</span>
                <label className="inline-flex items-center gap-1">
                  <span>₹</span>
                  <input
                    type="number"
                    min={0}
                    value={taxes}
                    onChange={(e) => setTaxes(Math.max(0, Number(e.target.value) || 0))}
                    className="w-20 rounded-stitch bg-vanilla-cream border border-surface-border px-2 py-0.5 text-right font-mono text-body-md text-deep-ink tabular-nums"
                  />
                </label>
              </div>
              <div className="flex justify-between font-title text-title-lg text-deep-ink pt-1">
                <span>Final Bill Total</span>
                <span className="font-mono tabular-nums">
                  ₹{finalTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-gutter-sm lg:gap-gutter-md pt-gutter-xs">
              <button
                type="button"
                onClick={() => handleSaveExperience(true)}
                className="w-full sm:w-auto px-gutter-lg py-2.5 rounded-full bg-surface border border-surface-border font-label text-label-lg text-deep-ink hover:bg-surface-warm cursor-pointer"
              >
                Save Draft
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-coral-deep text-on-coral-deep font-label text-label-lg hover:bg-juicy-coral hover:text-on-juicy-coral transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  check_circle
                </span>
                Confirm &amp; Review {items.filter((i) => i.name.trim()).length}{' '}
                {items.filter((i) => i.name.trim()).length === 1 ? 'Dish' : 'Dishes'}
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Step 2: Hotel & Stay Details */}
      {step === 2 && mode === 'stay' && (
        <section className="bg-surface rounded-md border border-surface-border p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-4xl">
          <div className="flex items-center justify-between border-b border-surface-border pb-gutter-md">
            <div>
              <h2 className="font-headline text-headline-sm text-deep-ink">Stay Details &amp; Spend</h2>
              <p className="font-body text-body-sm text-ink-muted">
                Capture your room, nights, and total stay spend.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="font-label text-label-sm text-ink-muted">Hotel / Resort Name</span>
              <input
                type="text"
                value={restaurantName}
                onChange={(e) => setRestaurantName(e.target.value)}
                className="rounded-stitch bg-vanilla-cream border border-surface-border px-3 py-2 font-body text-body-md text-deep-ink"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-ink-muted">City</span>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="rounded-stitch bg-vanilla-cream border border-surface-border px-3 py-2 font-body text-body-md text-deep-ink"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-ink-muted">Check-in Date</span>
              <input
                type="text"
                value={billDate}
                onChange={(e) => setBillDate(e.target.value)}
                className="rounded-stitch bg-vanilla-cream border border-surface-border px-3 py-2 font-mono text-body-md text-deep-ink"
              />
            </label>
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="font-label text-label-sm text-ink-muted">Room Type</span>
              <input
                type="text"
                value={roomType}
                onChange={(e) => setRoomType(e.target.value)}
                className="rounded-stitch bg-vanilla-cream border border-surface-border px-3 py-2 font-body text-body-md text-deep-ink"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-ink-muted">Nights</span>
              <input
                type="number"
                min={1}
                value={nights}
                onChange={(e) => setNights(Math.max(1, Number(e.target.value) || 1))}
                className="rounded-stitch bg-vanilla-cream border border-surface-border px-3 py-2 font-mono text-body-md text-deep-ink tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-ink-muted">Total Spend (₹)</span>
              <input
                type="number"
                min={0}
                value={totalStayCost}
                onChange={(e) => setTotalStayCost(Math.max(0, Number(e.target.value) || 0))}
                className="rounded-stitch bg-vanilla-cream border border-surface-border px-3 py-2 font-mono text-body-md text-deep-ink tabular-nums"
              />
            </label>
          </div>

          <div className="flex justify-end gap-gutter-sm">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="inline-flex items-center gap-gutter-xs px-gutter-lg py-3 rounded-full bg-teal-deep text-on-teal-deep font-label text-label-lg cursor-pointer"
            >
              Rate This Stay
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>
        </section>
      )}

      {/* Step 3: Rate & Save */}
      {step === 3 && (
        <section className="bg-surface rounded-md border border-surface-border p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-4xl">
          <div>
            <h2 className="font-headline text-headline-sm text-deep-ink">
              {mode === 'stay' ? 'Rate Your Stay' : 'Quick Rating & Personal Notes'}
            </h2>
            <p className="font-body text-body-sm text-ink-muted">
              {restaurantName} · {city} · {billDate}
            </p>
          </div>

          {mode === 'stay' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md bg-surface-warm p-gutter-md lg:p-gutter-lg rounded-md">
              {(
                [
                  { key: 'room', label: 'Room experience' },
                  { key: 'cleanliness', label: 'Cleanliness' },
                  { key: 'staff', label: 'Staff & service' },
                  { key: 'food', label: 'Food & breakfast' },
                  { key: 'amenities', label: 'Amenities' },
                  { key: 'location', label: 'Location' },
                ] as const
              ).map((field) => (
                <label key={field.key} className="flex flex-col gap-1">
                  <div className="flex justify-between">
                    <span className="font-label text-label-md text-deep-ink">{field.label}</span>
                    <span className="font-mono text-mono-md text-coral-deep tabular-nums">
                      {stayRatings[field.key].toFixed(1)} ★
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    step={0.1}
                    value={stayRatings[field.key]}
                    onChange={(e) =>
                      setStayRatings((prev) => ({
                        ...prev,
                        [field.key]: Number(e.target.value),
                      }))
                    }
                    className="accent-coral-deep"
                  />
                </label>
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-sm">
              {items
                .filter((i) => i.name.trim())
                .map((item) => (
                  <div
                    key={item.id}
                    className="bg-surface-warm rounded-stitch p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm"
                  >
                    <div>
                      <p className="font-title text-title-md text-deep-ink">{item.name}</p>
                      <p className="font-mono text-body-sm text-ink-muted tabular-nums">
                        Qty {item.qty} · ₹{item.price}
                      </p>
                    </div>
                    <div className="flex items-center gap-gutter-md flex-wrap">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((starVal) => (
                          <button
                            key={starVal}
                            type="button"
                            aria-label={`Rate ${item.name} ${starVal} stars`}
                            onClick={() => updateItem(item.id, { rating: starVal })}
                            className="cursor-pointer"
                          >
                            <span
                              className={`material-symbols-outlined text-title-lg ${
                                starVal <= item.rating
                                  ? 'material-fill text-mango-yellow'
                                  : 'text-surface-border'
                              }`}
                              aria-hidden="true"
                            >
                              star
                            </span>
                          </button>
                        ))}
                      </div>
                      <select
                        value={item.orderAgain}
                        aria-label={`Order ${item.name} again`}
                        onChange={(e) =>
                          updateItem(item.id, {
                            orderAgain: e.target.value as OrderAgainVerdict,
                          })
                        }
                        className="rounded-full bg-surface border border-surface-border px-3 py-1 font-label text-label-sm text-deep-ink"
                      >
                        <option value="Definitely">Definitely again</option>
                        <option value="Maybe">Maybe</option>
                        <option value="Never again">Never again</option>
                      </select>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {mode === 'stay' && (
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-deep-ink">Would stay again?</span>
              <div className="grid grid-cols-3 gap-gutter-sm max-w-md">
                {(['Definitely', 'Maybe', 'Never again'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={wouldStayAgain === opt}
                    onClick={() => setWouldStayAgain(opt)}
                    className={`py-2 rounded-full font-label text-label-md border cursor-pointer ${
                      wouldStayAgain === opt
                        ? 'bg-teal-deep text-on-teal-deep border-teal-deep'
                        : 'bg-surface border-surface-border text-deep-ink'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-deep-ink">Overall Memory Note</span>
            <textarea
              rows={3}
              value={experienceNotes}
              onChange={(e) => setExperienceNotes(e.target.value)}
              placeholder="Write a quiet note you'll enjoy reading back a year from now..."
              className="w-full rounded-stitch bg-vanilla-cream border border-surface-border p-gutter-md font-body text-body-md text-deep-ink"
            />
          </label>

          <div className="flex flex-col-reverse sm:flex-row justify-between gap-gutter-sm pt-gutter-sm border-t border-surface-border">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="px-gutter-lg py-2.5 rounded-full bg-surface border border-surface-border font-label text-label-lg text-deep-ink hover:bg-surface-warm cursor-pointer"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => handleSaveExperience(false)}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-coral-deep text-on-coral-deep font-label text-label-lg hover:bg-juicy-coral hover:text-on-juicy-coral transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                check_circle
              </span>
              Save to My Journal
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
