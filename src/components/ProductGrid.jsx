import React from 'react';
import ProductCard from './ProductCard';

export default function ProductGrid({
  products,
  filterCategory,
  sortOption,
  searchQuery,
  formatPrice,
  onAddToCart
}) {
  // Filtrar
  let filtered = products.filter(p => filterCategory === "todo" || p.cat === filterCategory);

  if (searchQuery.trim() !== "") {
    const q = searchQuery.trim().toLowerCase();
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(q) || 
      p.cat.toLowerCase().includes(q)
    );
  }

  // Ordenar
  const sorted = [...filtered].sort((a, b) => {
    if (sortOption === "az") return a.name.localeCompare(b.name);
    if (sortOption === "za") return b.name.localeCompare(a.name);
    if (sortOption === "lowhigh") return a.price - b.price;
    if (sortOption === "highlow") return b.price - a.price;
    return 0;
  });

  if (sorted.length === 0) {
    return <div className="empty-msg">No encontramos cajitas que coincidan con tu búsqueda.</div>;
  }

  return (
    <div className="grid" id="grid">
      {sorted.map(product => (
        <ProductCard
          key={product.id}
          product={product}
          formatPrice={formatPrice}
          onAddToCart={onAddToCart}
        />
      ))}
    </div>
  );
}
