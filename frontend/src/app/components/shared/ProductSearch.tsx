import { useId, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { Search } from 'lucide-react';
import type { CustomerCatalog } from '../../lib/useCustomerCatalog';

interface Props {
  catalog: CustomerCatalog;
  autoFocus?: boolean;
  onDismiss?: () => void;
}

export function ProductSearch({ catalog, autoFocus, onDismiss }: Props) {
  const { products, isLoadingProducts, failed, requestCatalog } = catalog;
  const navigate = useNavigate();
  const listId = useId();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(0);
  const term = query.trim().toLowerCase();
  const visible = open && term.length > 0;

  const index = useMemo(() => products.map(product => ({
    product,
    name: product.name.toLowerCase(),
    category: (product.category || '').toLowerCase(),
  })), [products]);

  const matches = useMemo(() => {
    if (!term) return [];
    const results = [];
    for (const item of index) {
      if (item.name.includes(term) || item.category.includes(term)) {
        results.push(item.product);
        if (results.length === 10) break;
      }
    }
    return results;
  }, [index, term]);

  function choose(id: string) {
    setOpen(false);
    setQuery('');
    setSelected(0);
    onDismiss?.();
    navigate('/products/' + encodeURIComponent(id));
  }

  return (
    <div className="relative group">
      <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50" />
      <input
        type="search"
        autoFocus={autoFocus}
        role="combobox"
        aria-label="Search products by name or category"
        aria-expanded={visible}
        aria-autocomplete="list"
        aria-controls={visible ? listId : undefined}
        aria-activedescendant={visible && matches[selected] ? listId + selected : undefined}
        autoComplete="off"
        placeholder="Search by name or category"
        value={query}
        onFocus={() => { requestCatalog(); setOpen(true); }}
        onBlur={() => setOpen(false)}
        onChange={event => {
          setQuery(event.target.value);
          setSelected(0);
          setOpen(true);
        }}
        onKeyDown={event => {
          if (event.key === 'Escape') {
            event.preventDefault();
            setOpen(false);
            onDismiss?.();
            return;
          }
          if (!matches.length) return;
          if (event.key === 'Enter' && visible && matches[selected]) choose(matches[selected].id);
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            const step = event.key === 'ArrowDown' ? 1 : -1;
            const next = open ? (selected + step + matches.length) % matches.length : 0;
            setOpen(true);
            setSelected(next);
            document.getElementById(listId + next)?.scrollIntoView({ block: 'nearest' });
          }
        }}
        className="block w-full h-11 pl-10 md:pl-12 pr-3 bg-white/5 border border-white/10 rounded-full text-base md:text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-white/30 focus:bg-white/10"
      />
      {visible && (
        <div id={listId} role="listbox" aria-label="Matching products"
          className="absolute top-full mt-2 left-0 -right-12 md:right-0 max-h-[min(45dvh,24rem)] overflow-y-auto overscroll-contain bg-[#0c122b] rounded-2xl shadow-2xl border border-white/10 z-50">
          {!matches.length && (
            <p role="status" className="px-5 py-4 text-sm text-white/70">
              {isLoadingProducts ? 'Loading products...' : failed ? 'Could not load products.' : 'No matching products.'}
            </p>
          )}
          {matches.map((product, i) => (
            <button
              type="button"
              role="option"
              id={listId + i}
              key={product.id}
              tabIndex={-1}
              aria-selected={selected === i}
              onMouseDown={event => event.preventDefault()}
              onClick={() => choose(product.id)}
              className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-white/10 aria-selected:bg-white/10 border-b border-white/5 last:border-0"
            >
              {product.images?.[0] && (
                <img src={product.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover shrink-0" />
              )}
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-white">{product.name}</span>
                <span className="block truncate text-xs text-white/60">
                  {[product.category, product.storeName].filter(Boolean).join(' · ')}
                </span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
