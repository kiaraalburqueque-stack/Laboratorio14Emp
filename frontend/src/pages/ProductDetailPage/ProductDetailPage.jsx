import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getProduct } from '../../services/storeService';
import { useCart } from '../../context/CartContext';

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const { addItem } = useCart();

  useEffect(() => {
    getProduct(id).then(setProduct).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p className="error">{error}</p>;
  if (!product) return <p>Cargando...</p>;

  return (
    <section className="card">
      <h1>{product.name}</h1>
      <p className="note">{product.category_name}</p>
      <p>{product.description}</p>
      <p><strong>S/ {Number(product.price).toFixed(2)}</strong> — Stock: {product.stock}</p>
      <button disabled={product.stock === 0} onClick={() => addItem(product)}>Agregar al carrito</button>
    </section>
  );
}
