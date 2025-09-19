import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import api from '../../services/api';
import camera from '../../assets/camera.svg';
import './styles.css';

// 1. Schema de validação com Zod (Funciona perfeitamente em JS)
const newSpotSchema = z.object({
    company: z.string().min(1, 'O nome da empresa é obrigatório.'),
    techs: z.string().min(1, 'Informe ao menos uma tecnologia.'),
    price: z.string(), // Opcional, pois pode ser gratuito
    thumbnail: z.any().refine(files => files?.length >= 1, 'A imagem é obrigatória.'),
});

export function New() {
    // Mantemos o useState para o preview da imagem
    const [thumbnail, setThumbnail] = useState(null);
    const navigate = useNavigate();

    // 2. Configuração do React Hook Form (sem a tipagem)
    const { register, handleSubmit, formState: { errors } } = useForm({
        resolver: zodResolver(newSpotSchema),
    });

    const preview = useMemo(() => {
        return thumbnail ? URL.createObjectURL(thumbnail) : null;
    }, [thumbnail]);

    // 3. Função de submissão (sem a tipagem no parâmetro 'data')
    async function handleCreateSpot(data) {
        const formData = new FormData();
        const user_id = localStorage.getItem('user');

        formData.append('thumbnail', data.thumbnail[0]);
        formData.append('company', data.company);
        formData.append('techs', data.techs);
        formData.append('price', data.price);

        await api.post('/spots', formData, {
            headers: { user_id }
        });

        navigate('/dashboard');
    }

    // Função para lidar com a mudança do input de arquivo (sem a tipagem no 'event')
    const handleThumbnailChange = (event) => {
        if (event.target.files) {
            setThumbnail(event.target.files[0]);
        }
    };

    return (
        <form onSubmit={handleSubmit(handleCreateSpot)}>
            <label 
                id="thumbnail"
                style={{ backgroundImage: `url(${preview})` }}
                className={thumbnail ? 'has-thumbnail' : ''}
            >
                <input 
                    type="file"
                    {...register('thumbnail', {
                        onChange: handleThumbnailChange,
                    })}
                />
                <img src={camera} alt="Select img" />
            </label>
            {errors.thumbnail && <span className="error-message">{errors.thumbnail.message}</span>}
            
            <label htmlFor="company">*EMPRESA</label>
            <input 
                id='company'
                placeholder='Sua empresa incrível'
                {...register('company')}
            />
            {errors.company && <span className="error-message">{errors.company.message}</span>}

            <label htmlFor="techs">*TECNOLOGIAS <span>(separadas por vírgula)</span></label>
            <input 
                id='techs'
                placeholder='Quais tecnologias usam?'
                {...register('techs')}
            />
            {errors.techs && <span className="error-message">{errors.techs.message}</span>}

            <label htmlFor="price">*VALOR DA DIÁRIA <span>(em branco para GRATUITO)</span></label>
            <input 
                id='price'
                placeholder='Valor cobrado por dia'
                {...register('price')}
            />
            {errors.price && <span className="error-message">{errors.price.message}</span>}

            <button type='submit' className='btn'>Cadastrar</button>
        </form>
    );
}