import { useEffect, useState } from 'react';
import type { ProcessedStore, Product, StoreAdminApiItem } from '../../types/home';
import { API_BASE_URL } from './api';

export function useCustomerCatalog(onHome: boolean) {
  const [requested, setRequested] = useState(false);
  const [stores, setStores] = useState<ProcessedStore[]>([]);
  const [activeAdminIds, setActiveAdminIds] = useState<Set<string> | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const enabled = onHome || requested;

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const { signal } = controller;
    async function load(path: string) {
      const response = await fetch(API_BASE_URL + path, { signal, cache: 'no-store' });
      if (!response.ok) throw new Error('Catalog request failed');
      return response.json();
    }

    setLoading(true);
    setFailed(false);
    const owners = load('/api/admin/store/all?activeOnly=true').then(data => {
      if (!data.success || !Array.isArray(data.storeAdmins)) throw new Error('Invalid stores');
      const active: StoreAdminApiItem[] = data.storeAdmins.filter(
        (admin: StoreAdminApiItem) => admin.status === 'ACTIVE'
      );
      const ids = new Set(active.map(admin => admin.id));
      if (!signal.aborted) {
        setActiveAdminIds(ids);
        setStores(active.flatMap(({ store }) => {
          if (!store) return [];
          const city = store.branches?.[0]?.city;
          return [{
            id: store.id, name: store.name, logo: store.logo, about: store.about,
            coverBanner: store.coverBanner, branches: store.branches || [],
            city: city ? city.charAt(0).toUpperCase() + city.slice(1) : 'Main Branch',
          }];
        }));
      }
      return ids;
    }).catch(error => {
      if (!signal.aborted) {
        setStores([]);
        setActiveAdminIds(new Set());
      }
      throw error;
    });

    Promise.all([owners, load('/api/customer/products/all')])
      .then(([ids, data]) => {
        const items = Array.isArray(data) ? data : data.products;
        if (!Array.isArray(items)) throw new Error('Invalid products');
        // Product.storeId is the store admin ID.
        if (!signal.aborted) setProducts(items.filter(
          (p: Product) => !p.storeId || ids.has(p.storeId.trim())
        ));
      })
      .catch(() => {
        if (!signal.aborted) {
          setProducts([]);
          setFailed(true);
        }
      })
      .finally(() => {
        if (!signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [enabled]);

  return {
    stores, activeAdminIds, products, isLoadingProducts, failed,
    isLoadingStores: activeAdminIds === null,
    requestCatalog: () => setRequested(true),
  };
}

export type CustomerCatalog = ReturnType<typeof useCustomerCatalog>;
