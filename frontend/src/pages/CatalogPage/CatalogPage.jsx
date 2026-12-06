import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../../services/storeService';
import { useCart } from '../../context/CartContext';

export default function CatalogPage() {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');
  const { addItem } = useCart();

  useEffect(() => {
    getProducts().then(setProducts).catch((e) => setError(e.message));
  }, []);

  return (
    <section>
      <h1>Catálogo</h1>
      {error && <p className="error">{error}</p>}
      <div className="grid">
        {products.map((product) => (
          <div className="card" key={product.id}>
            <h3><Link to={`/products/${product.id}`}>{product.name}</Link></h3>
            <p>S/ {Number(product.price).toFixed(2)}</p>
            <p className="note">Stock: {product.stock}</p>
            <button disabled={product.stock === 0} onClick={() => addItem(product)}>
              Agregar al carrito
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
