import React, { useMemo, useState } from 'react';
import { ArrowRight, Eye, Heart, MessageCircle, Search, SlidersHorizontal, Store, X } from 'lucide-react';

// DEMO MODE: no imports of API_BASE_URL, no fetch/axios calls, no auth, no DB data.
// Edit the 40 image URLs in IMAGE_URLS whenever needed.

export interface Product {
  id: string | number;
  name: string;
  category: string;
  description?: string;
  metalType?: string;
  storeName?: string;
  images?: string[];
  featured?: boolean;
  rating?: number;
  reviewsCount?: number;
  price?: number;
  originalPrice?: number;
  discountPercentage?: number;
  enquriycount?: number;
  grams?: number;
  purity?: string;
}
interface ProductSectionProps {
  products?: Product[];
  isLoading?: boolean;
  selectedCategory?: string;
  selectedMetal?: string;
  onCategoryChange?: (category: string) => void;
  onMetalChange?: (metal: string) => void;
  onEnquire?: (product: Product) => void;
}

const stores = [
  'Suvarna Jewellers','Sri Lakshmi Jewellers','Royal Gold Palace',
  'Vasavi Jewellers','Sri Balaji Jewellers','Ananya Jewellers',
  'Mahalakshmi Jewellers','Golden Heritage',
];

// Each row: name, category, weight (dummy), purity, dummy enquiry count.
// The first 20 images show gold jewellery; the next 20 show silver jewellery.
const gold: [string,string,number,string,number][] = [
  ['Bridal Gold Necklace','Necklaces',45.80,'22K',18],
  ['Traditional Gold Bangles','Bangles',32.45,'22K',24],
  ['Designer Gold Ring','Rings',5.65,'22K',12],
  ['Traditional Gold Jhumkas','Earrings',14.25,'22K',27],
  ['Classic Gold Chain','Chains',22.40,'22K',16],
  ['Gold Floral Bracelet','Bracelets',16.45,'22K',17],
  ['Lakshmi Gold Pendant','Pendants',9.70,'22K',8],
  ['Royal Gold Bangles','Bangles',28.90,'22K',20],
  ['Gold Floral Earrings','Earrings',10.35,'22K',11],
  ['Wedding Gold Ring','Rings',7.35,'22K',10],
  ['Premium Gold Jewellery Set','Jewellery Sets',104.70,'22K',38],
  ['Antique Gold Bangles','Bangles',38.45,'22K',20],
  ['Gold Leaf Bracelet','Bracelets',18.75,'22K',9],
  ['Mangalsutra Gold Chain','Chains',12.60,'22K',6],
  ['Peacock Gold Earrings','Earrings',13.20,'22K',22],
  ['Temple Gold Necklace','Necklaces',62.80,'22K',31],
  ['Gold Bridal Haram','Necklaces',76.45,'22K',29],
  ['Diamond Style Gold Ring','Rings',6.20,'18K',14],
  ['Elegant Gold Bracelet','Bracelets',14.60,'22K',13],
  ['Emerald Gold Pendant','Pendants',8.25,'22K',5],
];
const silver: [string,string,number,string,number][] = [
  ['Silver Jhumka Earrings','Earrings',13.60,'925',18],
  ['Designer Silver Bangles','Bangles',38.20,'925',14],
  ['Sterling Silver Ring','Rings',7.45,'925',15],
  ['Classic Silver Chain','Chains',21.80,'925',12],
  ['Silver Floral Pendant','Pendants',8.35,'925',7],
  ['Traditional Silver Anklets','Anklets',48.65,'925',23],
  ['Silver Leaf Ring','Rings',6.85,'925',8],
  ['Oxidised Silver Jhumkas','Earrings',13.45,'925',12],
  ['Silver Floral Bracelet','Bracelets',19.60,'925',10],
  ['Antique Silver Band Ring','Rings',9.20,'925',11],
  ['Silver Butterfly Pendant','Pendants',8.90,'925',6],
  ['Silver Drop Earrings','Earrings',10.25,'925',13],
  ['Silver Ganesh Pendant','Pendants',15.45,'925',6],
  ['Silver Flower Stud Earrings','Earrings',9.10,'925',9],
  ['Premium Silver Chain Bracelet','Bracelets',23.75,'925',15],
  ['Blue Stone Silver Ring','Rings',12.35,'925',17],
  ['Luxury Silver Necklace','Necklaces',29.40,'925',11],
  ['Royal Silver Ring','Rings',11.30,'925',21],
  ['Silver Peacock Pendant','Pendants',14.25,'925',16],
  ['Silver Flower Bracelet','Bracelets',16.75,'925',9],
];

// 40 EDITABLE PRODUCT IMAGE LINKS (one URL per product)
// You can replace each URL with any direct image URL (.jpg/.png/.webp), including i.pinimg.com links.
const IMAGE_URLS: string[] = [
  'http://i.pinimg.com/1200x/88/67/fc/8867fc103325e26e621a8e7c0442e49e.jpg', // Product 03
  'https://i.pinimg.com/1200x/ca/47/3e/ca473e61dae410d87d10444a2fc1cfc9.jpg', // Product 02
  'https://i.pinimg.com/1200x/a0/4e/c3/a04ec3ca7d311a06c4ed03806adbf950.jpg', // Product 01
  'https://i.pinimg.com/1200x/92/93/d6/9293d6d9c3473ff65f2d4fd54c417181.jpg', // Product 04
  'https://i.pinimg.com/1200x/cb/f8/e4/cbf8e4f2d797435c088d666ab022ae99.jpg', // Product 05
  'https://i.pinimg.com/736x/91/04/a1/9104a15e160422e183cdfd6d9eee9079.jpg', // Product 06
  'https://i.pinimg.com/736x/6c/1a/74/6c1a7489e69522ac2debb6ef7a7a821b.jpg', // Product 07
  'https://i.pinimg.com/1200x/40/c0/81/40c081fc3e90a86615a69cd1bc55140c.jpg', // Product 08
  'https://i.pinimg.com/736x/f2/e2/8f/f2e28f3d64ddec7eea65c5a367d173b8.jpg', // Product 09
  'https://i.pinimg.com/736x/fc/fc/f6/fcfcf6a995175235e5faee6e552964a2.jpg', // Product 10
  'https://i.pinimg.com/1200x/19/8f/67/198f67e3ce22a7b664ba45c5b34c77ed.jpg', // Product 11
  'https://i.pinimg.com/736x/85/ee/29/85ee29dd061f202b886577cf1415b3e2.jpg', // Product 12
  'https://i.pinimg.com/736x/67/c6/d9/67c6d99eb28708e1ecf2d8f26bc89708.jpg', // Product 13
  'https://i.pinimg.com/736x/46/40/19/464019764982b3fc425d41af43af8c18.jpg', // Product 14
  'https://i.pinimg.com/1200x/39/51/68/395168aa2c78fdc0b2bfbf437bbb7d8e.jpg', // Product 15
  'https://i.pinimg.com/736x/f3/82/1b/f3821bccfa3e05f96bc81fd08bd69ad8.jpg', // Product 16
  'https://i.pinimg.com/736x/d4/41/ef/d441efc9b20a56f65871e897d78744b3.jpg',// Product 17
  'https://i.pinimg.com/1200x/67/e9/f7/67e9f7113c708eaaca685e25b4c6c0eb.jpg', // Product 18
  'https://i.pinimg.com/736x/e1/77/5b/e1775b3098eb6e0fc1ba7c08ecaaea4b.jpg', // Product 19
  'https://i.pinimg.com/1200x/67/37/99/673799e808f7cb16fabc815d78796586.jpg', // Product 20
  'https://i.pinimg.com/736x/4b/cc/12/4bcc12e2376b5ecbebf8a7184bd628af.jpg', // Product 21
  'https://i.pinimg.com/1200x/cc/9b/42/cc9b42d36725cff9e5ad841daa6a5dd1.jpg', // Product 22
  'https://i.pinimg.com/736x/7c/a0/10/7ca010c39da2bfed64fc03aab8ce91a6.jpg', // Product 23
  'https://i.pinimg.com/1200x/72/16/44/72164492e5f672d575dfdc77f03cce64.jpg', // Product 24
  'https://i.pinimg.com/736x/f2/5d/b5/f25db5edde56791bd9145a3ca72c05fa.jpg', // Product 25
  'https://i.pinimg.com/1200x/09/e0/52/09e052feaaefa6ac4be21cb451753255.jpg', // Product 26
  'https://i.pinimg.com/736x/52/96/1c/52961ce7cd75af72facfa724cfe18309.jpg', // Product 27
  'https://i.pinimg.com/736x/d9/a9/04/d9a904439a3f6b30c58f70ef483286af.jpg', // Product 28
  'https://i.pinimg.com/736x/c9/fb/8b/c9fb8bd402ff735b3ba0f15bcaa18f10.jpg', // Product 29
  'https://i.pinimg.com/1200x/b8/8c/a1/b88ca179b5b6ca04c2499aaf874a8230.jpg', // Product 30
  'https://i.pinimg.com/1200x/3c/27/d9/3c27d9a983387b02af286149238392da.jpg', // Product 31
  'https://i.pinimg.com/736x/07/06/21/070621abfafc0374d7492114796515b6.jpg', // Product 32
  'https://i.pinimg.com/1200x/8b/e5/50/8be5505442abce916086a0c0ac2efe3e.jpg', // Product 33
  'https://i.pinimg.com/1200x/73/6c/cc/736cccb48e50ee6ac9664b78886afd34.jpg', // Product 34
  'https://i.pinimg.com/736x/65/c5/bd/65c5bddf9271cec0f6ff3fc4bd870cbd.jpg', // Product 35
  'https://i.pinimg.com/1200x/2d/e1/6b/2de16b4444ca1787119efc1d60e0e4b8.jpg', // Product 36
  'https://i.pinimg.com/736x/69/62/40/6962402e3a238fef2b4448ef9da51a1b.jpg', // Product 37
  'https://i.pinimg.com/736x/1d/42/08/1d42087668e85e00709426fa24c84ec3.jpg', // Product 38
  'https://i.pinimg.com/736x/ce/d0/c8/ced0c819392ac52ee1d7cbc34a3ae0ea.jpg', // Product 39
  'https://i.pinimg.com/736x/7d/e7/58/7de758f00132c7cca914ac187cfa7399.jpg', // Product 40
];

function makeProducts(): Product[] {
  return [...gold.map(x => ({ x, metal: 'Gold' })), ...silver.map(x => ({ x, metal: 'Silver' }))]
    .map(({ x, metal }, index) => {
      const [name, category, grams, purity, enquiries] = x;
      return {
        id: `dummy-${index + 1}`,
        name, category, grams, purity,
        metalType: metal,
        storeName: stores[index % stores.length],
        images: [IMAGE_URLS[index]],
        enquriycount: enquiries,
        featured: index % 7 === 0,
        description: `Demo ${metal.toLowerCase()} ${category.toLowerCase()} design. Weight and enquiry count are illustrative only.`,
      };
    });
}
const DUMMY_PRODUCTS = makeProducts();
const categories = ['All', ...Array.from(new Set(DUMMY_PRODUCTS.map(p => p.category)))];

type ModalType = 'enquiry' | 'quick';
export function ProductSection(_props: ProductSectionProps) {
  // Do not use any props from the API-backed parent in this temporary demo.
  const [metal, setMetal] = useState('All Metals');
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [count, setCount] = useState(12);
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [modal, setModal] = useState<{ kind: ModalType; product: Product } | null>(null);
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', message: '' });
  const filtered = useMemo(() => DUMMY_PRODUCTS.filter(p =>
    (metal === 'All Metals' || p.metalType === metal) &&
    (category === 'All' || p.category === category) &&
    `${p.name} ${p.category} ${p.storeName} ${p.metalType}`.toLowerCase().includes(search.toLowerCase().trim())
  ), [metal, category, search]);
  const visible = filtered.slice(0, count);
  const resetCount = () => setCount(12);
  const resetFilters = () => { setMetal('All Metals'); setCategory('All'); setSearch(''); resetCount(); };
  const toggleLiked = (id: string) => setLiked(prev => { const next = new Set(prev); next.has(id) ? next.delete(id) : next.add(id); return next; });
  const openModal = (kind: ModalType, product: Product) => { setSent(false); setForm({ name: '', phone: '', message: '' }); setModal({ kind, product }); };

  return (
    <section className="w-full bg-[#f9f7ee] py-14 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 border-b border-amber-900/10 pb-7">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-800">Gold & Silver • 40 Image Demo</span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#04091e] sm:text-4xl">Explore Crafted Jewels</h2>
          <p className="mt-3 text-sm text-gray-600">20 gold and 20 silver pieces. Image URLs are editable directly in this file.</p>
        </div>
        <div className="mb-5 flex flex-wrap gap-2">
          {['All Metals','Gold','Silver'].map(x => <button key={x} type="button" aria-pressed={metal === x} onClick={() => { setMetal(x); resetCount(); }} className={`rounded-full px-5 py-2.5 text-sm font-semibold ${metal === x ? 'bg-[#04091e] text-white' : 'border border-gray-200 bg-white text-gray-700'}`}>{x}</button>)}
        </div>
        <div className="mb-7 rounded-2xl border border-amber-100 bg-white p-4 shadow-sm sm:p-6">
          <label className="relative block">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => { setSearch(e.target.value); resetCount(); }} placeholder="Search jewellery, shop, or category" className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm outline-none focus:border-amber-500" />
          </label>
          <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-gray-700"><SlidersHorizontal size={15} /> Category</div>
          <div className="mt-3 flex flex-wrap gap-2">{categories.map(c => <button key={c} type="button" aria-pressed={category === c} onClick={() => { setCategory(c); resetCount(); }} className={`rounded-full border px-3 py-2 text-xs font-semibold ${category === c ? 'border-amber-500 bg-amber-500 text-white' : 'border-gray-200 bg-white text-gray-600'}`}>{c}</button>)}</div>
        </div>
        <div className="mb-6 flex items-center justify-between gap-3 text-sm text-gray-600"><span>Showing <strong>{visible.length}</strong> of <strong>{filtered.length}</strong> jewellery products</span><button onClick={resetFilters} className="font-semibold text-amber-800">Reset filters</button></div>
        {visible.length ? <>
          <div className="grid w-full grid-cols-1 gap-x-5 gap-y-10 min-[480px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {visible.map(p => <article key={p.id} className="group flex min-w-0 flex-col">
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-amber-100 shadow-sm">
                <img loading="lazy" src={p.images![0]} alt={p.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                {p.featured && <span className="absolute left-3 top-3 rounded-full bg-amber-400 px-3 py-1 text-[10px] font-bold text-gray-950">FEATURED</span>}
                <button type="button" aria-label="Toggle favourite" onClick={() => toggleLiked(String(p.id))} className="absolute right-3 top-3 rounded-full bg-white/95 p-2.5 shadow"><Heart size={18} className={liked.has(String(p.id)) ? 'fill-rose-500 text-rose-500' : 'text-gray-600'} /></button>
                <button type="button" onClick={() => openModal('quick',p)} className="absolute bottom-3 left-3 right-3 flex items-center justify-center gap-2 rounded-xl bg-[#04091e]/90 px-3 py-2.5 text-xs font-bold text-white opacity-100 sm:opacity-0 sm:group-hover:opacity-100"><Eye size={14}/> Quick View</button>
              </div>
              <div className="flex flex-1 flex-col gap-2 px-1 pt-4">
                <p className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-amber-800"><Store size={13}/>{p.storeName}</p>
                <h3 className="line-clamp-2 min-h-[40px] text-base font-bold text-[#04091e]">{p.name}</h3>
                <div className="flex flex-wrap gap-2"><span className="rounded-full bg-white px-2.5 py-1 text-xs text-gray-700">{p.category}</span><span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900">{p.metalType} • {p.purity}</span></div>
                <div className="text-sm font-semibold text-gray-800">{p.grams!.toFixed(3)} grams</div>
                <div className="flex items-center gap-1 text-xs text-gray-500"><MessageCircle size={13}/>{p.enquriycount} demo enquiries</div>
                <button type="button" onClick={() => openModal('enquiry',p)} className="mt-auto flex w-full items-center justify-center gap-2 rounded-xl bg-[#04091e] px-4 py-3 text-xs font-bold text-white hover:bg-amber-800"><MessageCircle size={15}/> Enquire Now <ArrowRight size={15}/></button>
              </div>
            </article>)}
          </div>
          {count < filtered.length && <div className="mt-12 text-center"><button type="button" onClick={() => setCount(c => c+12)} className="rounded-full bg-[#04091e] px-9 py-3 font-bold text-white">Load More Jewellery</button></div>}
        </> : <div className="rounded-2xl bg-white px-6 py-20 text-center text-gray-700">No jewellery matched the filters. <button className="font-semibold text-amber-800" onClick={resetFilters}>Clear filters</button></div>}
      </div>
      {modal && <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/60 p-4" onClick={() => setModal(null)}>
        <div role="dialog" aria-modal="true" aria-label="Jewellery details" onClick={e => e.stopPropagation()} className="relative my-auto w-full max-w-lg rounded-2xl bg-white p-6 text-[#04091e] shadow-2xl">
          <button type="button" aria-label="Close" className="absolute right-4 top-4 rounded-full bg-gray-100 p-2 text-gray-700 hover:bg-gray-200" onClick={() => setModal(null)}><X size={18}/></button>
          <h3 className="mb-2 pr-8 text-xl font-bold text-[#04091e]">{modal.product.name}</h3>
          <p className="mb-4 text-sm text-amber-800">{modal.product.storeName} • {modal.product.category} • {modal.product.grams!.toFixed(3)} g</p>
          {modal.kind === 'quick' ? <>
            <img src={modal.product.images![0]} alt={modal.product.name} className="mx-auto mb-4 max-h-64 rounded-xl object-contain" />
            <p className="mb-4 text-sm text-gray-600">{modal.product.description}</p>
            <button type="button" className="w-full rounded-xl bg-[#04091e] py-3 font-semibold text-white" onClick={() => openModal('enquiry', modal.product)}>Enquire Now</button>
          </> : sent ? <div className="py-8 text-center"><p className="text-lg font-bold text-[#04091e]">Demo enquiry captured</p><p className="mt-2 text-sm text-gray-600">This is a local demo. Nothing was sent or saved on a server.</p><button className="mt-5 rounded-xl bg-[#04091e] px-8 py-3 text-white" onClick={() => setModal(null)}>Close</button></div> : <form onSubmit={e => { e.preventDefault(); if (form.name.trim() && /^[6-9]\d{9}$/.test(form.phone)) { console.log('Demo enquiry', { product: modal.product.name, ...form }); setSent(true); }}} className="space-y-4">
            <label className="block text-sm font-semibold text-[#04091e]">Full Name<input required value={form.name} onChange={e => setForm(f=>({...f,name:e.target.value}))} className="mt-1 w-full rounded-xl border border-gray-300 bg-white p-3 font-normal text-[#04091e] placeholder:text-gray-400 outline-none focus:border-amber-600" /></label>
            <label className="block text-sm font-semibold text-[#04091e]">Phone<input required pattern="[6-9][0-9]{9}" maxLength={10} inputMode="numeric" value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value.replace(/\D/g,'')}))} className="mt-1 w-full rounded-xl border border-gray-300 bg-white p-3 font-normal text-[#04091e] placeholder:text-gray-400 outline-none focus:border-amber-600" /></label>
            <label className="block text-sm font-semibold text-[#04091e]">Message<textarea rows={3} value={form.message} onChange={e=>setForm(f=>({...f,message:e.target.value}))} className="mt-1 w-full rounded-xl border border-gray-300 bg-white p-3 font-normal text-[#04091e] placeholder:text-gray-400 outline-none focus:border-amber-600" /></label>
            <button type="submit" className="w-full rounded-xl bg-[#04091e] py-3 font-semibold text-white">Submit Demo Enquiry</button>
          </form>}
        </div>
      </div>}
    </section>
  );
}
export default ProductSection;
