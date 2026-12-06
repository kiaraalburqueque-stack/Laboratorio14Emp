import { createContext, useContext, useEffect, useReducer } from 'react';

const CartContext = createContext(null);
const CART_KEY = 'cart';

function cartReducer(state, action) {
  switch (action.type) {
    case 'add': {
      const existing = state.find((line) => line.id === action.product.id);
      if (existing) {
        return state.map((line) =>
          line.id === action.product.id ? { ...line, quantity: line.quantity + 1 } : line
        );
      }
      const { id, name, price } = action.product;
      return [...state, { id, name, price: Number(price), quantity: 1 }];
    }
    case 'setQuantity':
      return state
        .map((line) => (line.id === action.id ? { ...line, quantity: action.quantity } : line))
        .filter((line) => line.quantity > 0);
    case 'remove':
      return state.filter((line) => line.id !== action.id);
    case 'clear':
      return [];
    default:
      return state;
  }
}

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, [], loadCart);

  // Persist the cart in the browser so it survives page reloads
  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  const count = items.reduce((sum, line) => sum + line.quantity, 0);
  const total = items.reduce((sum, line) => sum + line.price * line.quantity, 0);

  const value = {
    items,
    count,
    total,
    addItem: (product) => dispatch({ type: 'add', product }),
    setQuantity: (id, quantity) => dispatch({ type: 'setQuantity', id, quantity }),
    removeItem: (id) => dispatch({ type: 'remove', id }),
    clearCart: () => dispatch({ type: 'clear' }),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
