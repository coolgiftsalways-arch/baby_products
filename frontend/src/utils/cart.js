// Shared cart helpers. The cart is saved in localStorage, and every change
// fires a "cart:updated" event so the Navbar can update its count and play
// the add-to-cart animation.

const CART_KEY = "babyGadgeteCart";

export const CART_EVENT = "cart:updated";

export const getCart = () => {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  } catch {
    return [];
  }
};

export const getCartCount = () =>
  getCart().reduce((total, item) => total + (item.quantity || 1), 0);

/*
  Add a product to the cart.
  - quantity: how many to add (default 1)
  - sourceElement: the button that was clicked; the product icon flies
    from here to the navbar cart
*/
export const addToCart = (product, quantity = 1, sourceElement = null) => {
  const cart = getCart();
  const existing = cart.find((item) => item.id === product.id);

  const updatedCart = existing
    ? cart.map((item) =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + quantity }
          : item,
      )
    : [...cart, { ...product, quantity }];

  localStorage.setItem(CART_KEY, JSON.stringify(updatedCart));

  window.dispatchEvent(
    new CustomEvent(CART_EVENT, {
      detail: { product, quantity, sourceElement },
    }),
  );

  return updatedCart;
};
