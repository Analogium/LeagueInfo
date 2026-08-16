import AuthForm from '../components/AuthForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function RegisterPage() {
  const { register } = useAuth();

  return (
    <AuthForm
      mode="register"
      title="Créer un compte"
      subtitle="8 caractères minimum pour le mot de passe."
      submitLabel="Créer mon compte"
      onSubmit={register}
      footer={{ text: 'Déjà inscrit ?', to: '/login', linkLabel: 'Se connecter' }}
    />
  );
}
