import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const SesionVencida = () => {
	const { sesionVencida } = useAuth();
	const navigate = useNavigate();
	const location = useLocation();

	useEffect(() => {
		if (!sesionVencida || location.pathname === '/login') return;
		navigate('/login', { replace: true, state: { desde: location.pathname + location.search, motivo: 'sesion-vencida' } });
	}, [sesionVencida]);

	return null;
};