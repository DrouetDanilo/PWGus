import React from 'react';

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  products,
  formatPrice,
  onQtyChange,
  onRemove,
  onCheckout
}) {
  const cartIds = Object.keys(cart);
  const isCartEmpty = cartIds.length === 0;

  let subtotal = 0;
  const cartItems = cartIds.map(idStr => {
    const id = idStr; // IDs son strings (vienen de Firebase como keys de objeto)
    const product = products.find(p => String(p.id) === id);
    if (!product) return null;
    const qty = cart[idStr];
    subtotal += product.price * qty;

    return {
      product,
      qty,
      subtotalItem: product.price * qty
    };
  }).filter(Boolean);

  return (
    <>
      <div 
        className={`overlay ${isOpen ? 'visible' : ''}`} 
        onClick={onClose}
      />
      <div className={`drawer ${isOpen ? 'visible' : ''}`} id="drawer">
        <div className="drawer-head">
          <h2>Tu carrito</h2>
          <button className="drawer-close" onClick={onClose}>&times;</button>
        </div>
        
        <div className="drawer-body" id="drawerBody">
          {isCartEmpty ? (
            <div className="empty-cart">
              Tu carrito está vacío.<br />Explora nuestras cajitas musicales.
            </div>
          ) : (
            cartItems.map(({ product, qty }) => (
              <div className="cart-item" key={product.id}>
                <div className="cart-thumb" style={{ backgroundColor: product.mediaUrl ? '#f0ede6' : product.bg, overflow: 'hidden', padding: product.mediaUrl ? 0 : undefined }}>
                  {product.mediaUrl ? (
                    product.mediaType === 'video'
                      ? <video src={product.mediaUrl} muted style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                      : <img src={product.mediaUrl} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  ) : (
                    product.emoji
                  )}
                </div>
                <div className="cart-item-info">
                  <div className="cart-item-title">{product.name}</div>
                  <div className="cart-item-price">{formatPrice(product.price)}</div>
                  <div className="qty-row">
                    <button 
                      className="qty-btn" 
                      onClick={() => onQtyChange(product.id, -1)}
                    >
                      −
                    </button>
                    <span className="qty-val">{qty}</span>
                    <button 
                      className="qty-btn" 
                      onClick={() => onQtyChange(product.id, 1)}
                    >
                      +
                    </button>
                    <button 
                      className="remove-link" 
                      onClick={() => onRemove(product.id)}
                    >
                      Quitar
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="drawer-footer">
          <div className="subtotal-row">
            <span>Subtotal</span>
            <span id="subtotalVal">{formatPrice(subtotal)}</span>
          </div>
          <button 
            className="checkout-btn" 
            id="checkoutBtn"
            onClick={onCheckout}
          >
            Finalizar compra
          </button>
        </div>
      </div>
    </>
  );
}
