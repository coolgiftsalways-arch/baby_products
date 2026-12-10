// Shared cart helpers for the Home, Shop and Product pages and the Navbar.
// They use the same cart as the Cart and Checkout pages (src/shopApi.js), so a
// product added anywhere shows up in the cart and goes to the backend by slug.
// Every change fires CART_EVENT so the Navbar can update its count and play
// the add-to-cart animation.
import { CART_EVENT, addToCart as addItem, cartCount, getCart } from "../shopApi";

export { CART_EVENT, getCart };

export const getCartCount = () => cartCount();

/*
  Add a product to the cart.
  - quantity: how many to add (default 1)
  - sourceElement: the button that was clicked; the product icon flies
    from here to the navbar cart
*/
export const addToCart = (product, quantity = 1, sourceElement = null) =>
  addItem(product, quantity, sourceElement);
