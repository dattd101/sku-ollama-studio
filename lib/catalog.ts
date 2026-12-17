import rawProducts from '../path-db/products.json';
export const catalog = rawProducts.filter(p => p.active).sort((a,b)=>a.sort-b.sort);
export const bundleIds = ['subtitle', 'voice', 'ffmpeg'] as const;
export const bundleItems = bundleIds.flatMap(id => catalog.filter(p => p.id === id));
export const bundleAvailable = bundleItems.length === bundleIds.length;
export const totalPrice = bundleItems.reduce((sum,p)=>sum+p.price,0);
export const bundlePrice = Math.round(totalPrice * 0.75);
export function quote(ids: string[]) {
  const items = catalog.filter(p=>ids.includes(p.id));
  const subtotal = items.reduce((sum,p)=>sum+p.price,0);
  const discount = bundleAvailable && bundleIds.every(id=>ids.includes(id)) ? totalPrice-bundlePrice : 0;
  return {items,subtotal,total:subtotal-discount,discount};
}
export const money=(n:number)=>new Intl.NumberFormat('vi-VN',{style:'currency',currency:'VND'}).format(n);
