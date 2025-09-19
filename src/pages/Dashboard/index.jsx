import { Link } from 'react-router-dom';
import { useEffect, useState, useMemo } from 'react';
import api from '../../services/api';
import socketio from 'socket.io-client';

import './styles.css';

export function Dashboard() {
    const [spots, setSpots] = useState([]);
    const [requests, setRequests] = useState([]);
    
    const user_id = localStorage.getItem('user');
    // --- LOG 1: VERIFICAR QUAL USUÁRIO ESTÁ CONECTANDO ---
    console.log('DASHBOARD: Tentando conectar com o user_id:', user_id);

    const socket = useMemo(() => socketio('http://localhost:3335', {
        query: { user_id }
    }), [user_id]);
    
    useEffect(() => {
        // --- LOG 2: CONFIRMAR CONEXÃO ---
        socket.on('connect', () => {
            console.log('DASHBOARD: Socket CONECTADO com ID:', socket.id);
        });

        const handleBookingRequest = (data) => {
            // --- LOG 3: CONFIRMAR RECEBIMENTO DO EVENTO ---
            console.log('DASHBOARD: Evento "booking_request" RECEBIDO!', data);
            setRequests(prevRequests => {
                const alreadyExists = prevRequests.some(req => req._id === data._id);
                return alreadyExists ? prevRequests : [data, ...prevRequests];
            });
        };

        socket.on('booking_request', handleBookingRequest);

        return () => {
            socket.off('booking_request', handleBookingRequest);
        };
    }, [socket]);


    useEffect(() => {
        async function loadSpots() {
            const response = await api.get('/dashboard', {
                headers: { user_id }
            });
            setSpots(response.data);
        }
        loadSpots();
    }, [user_id]);

    async function handleAccept(id) {
        await api.post(`/bookings/${id}/approvals`);
        setRequests(requests.filter(request => request._id !== id));
    }
    
    async function handleReject(id) {
        await api.post(`/bookings/${id}/rejections`);
        setRequests(requests.filter(request => request._id !== id));
    }

    return (
        // ... O resto do seu código JSX continua igual ...
        <>
            <ul className='notifications'>
                {requests.map(request => (
                    <li key={request._id}>
                        <p>
                            <strong>{request.user.email}</strong> está solicitando uma reserva em: &nbsp;
                            <strong>{request.spot.company}</strong> para a data: &nbsp;
                            <strong>{new Date(request.date).toLocaleDateString('pt-BR')}</strong>
                        </p>
                        <button className='accept' onClick={() => handleAccept(request._id)}>ACEITAR</button>
                        <button className='reject' onClick={() => handleReject(request._id)}>REJEITAR</button>
                    </li>
                ))}
            </ul>
            
            <ul className='spot-list'>
                {spots.map(spot => (
                    <li key={spot._id}>
                        <header style={{ backgroundImage: `url(${spot.thumbnail_url})` }} />
                        <strong>{spot.company}</strong>
                        <span>{spot.price ? `R$${spot.price}/dia` : 'GRATUITO'}</span>
                    </li>
                ))}
            </ul>
            
            <Link to='/new'>
                <button className='btn'>Cadastrar novo Spot</button>
            </Link>
        </>
    );
}