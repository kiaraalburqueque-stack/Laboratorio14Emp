import { useEffect, useState } from 'react';
import { getMyOrders } from '../../services/storeService';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    getMyOrders().then(setOrders).catch((e) => setError(e.message));
  }, []);

  return (
    <section>
      <h1>Mis pedidos</h1>
      {error && <p className="error">{error}</p>}
      {orders.length === 0 && !error && <p>Aún no tienes pedidos.</p>}
      {orders.map((order) => (
        <div className="card" key={order.id} style={{ marginBottom: '1rem' }}>
          <h3>Pedido #{order.id} — {order.status}</h3>
          <p className="note">{new Date(order.created_at).toLocaleString()}</p>
          <ul>
            {order.items.map((item) => (
              <li key={item.id}>{item.quantity} x {item.product_name} (S/ {item.unit_price})</li>
            ))}
          </ul>
          <strong>Total: S/ {order.total}</strong>
        </div>
      ))}
    </section>
  );
}
