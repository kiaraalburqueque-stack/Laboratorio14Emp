import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { createOrder } from '../../services/storeService';

export default function CartPage() {
  const { items, total, setQuantity, removeItem, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const handleCheckout = async () => {
    if (!user) {
      navigate('/login', { state: { from: { pathname: '/cart' } } });
      return;
    }
    setError('');
    setSending(true);
    try {
      // Only product ids and quantities are sent; the server computes the real total
      await createOrder(items.map((line) => ({ product: line.id, quantity: line.quantity })));
      clearCart();
      navigate('/orders');
    } catch (e) {
      setError(e.message);
    } finally {
      setSending(false);
    }
  };

  if (items.length === 0) return <p>Tu carrito está vacío.</p>;

  return (
    <section>
      <h1>Carrito</h1>
      <table>
        <thead>
          <tr><th>Producto</th><th>Precio</th><th>Cantidad</th><th>Subtotal</th><th></th></tr>
        </thead>
        <tbody>
          {items.map((line) => (
            <tr key={line.id}>
              <td>{line.name}</td>
              <td>S/ {line.price.toFixed(2)}</td>
              <td>
                <input
                  type="number"
                  min="1"
                  value={line.quantity}
                  onChange={(e) => setQuantity(line.id, Number(e.target.value))}
                  style={{ width: 60 }}
                />
              </td>
              <td>S/ {(line.price * line.quantity).toFixed(2)}</td>
              <td><button onClick={() => removeItem(line.id)}>Quitar</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>Total provisional: S/ {total.toFixed(2)}</h3>
      <p className="note">
        Este total es provisional: el servidor recalcula precios y existencias al confirmar el pedido.
      </p>
      {error && <p className="error">{error}</p>}
      <button onClick={handleCheckout} disabled={sending}>
        {sending ? 'Enviando...' : 'Confirmar pedido'}
      </button>
    </section>
  );
}
