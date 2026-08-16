import AuthForm from '../components/AuthForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { login } = useAuth();

  return (
    <AuthForm
      mode="login"
      title="Connexion"
      subtitle="Retrouvez votre collection de champions."
      submitLabel="Se connecter"
      onSubmit={login}
      footer={{ text: 'Pas encore de compte ?', to: '/register', linkLabel: 'Créer un compte' }}
    />
  );
}
