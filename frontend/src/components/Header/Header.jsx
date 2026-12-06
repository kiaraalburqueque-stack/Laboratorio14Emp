import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export default function Header() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="header">
      <Link to="/"><strong>Tienda Lab14</strong></Link>
      <Link to="/">Catálogo</Link>
      {user && <Link to="/orders">Mis pedidos</Link>}
      <span className="spacer" />
      <Link to="/cart">Carrito <span className="badge">{count}</span></Link>
      {user ? (
        <>
          <span>Hola, {user.first_name || user.username}</span>
          <button onClick={handleLogout}>Salir</button>
        </>
      ) : (
        <Link to="/login">Ingresar</Link>
      )}
    </header>
  );
}
