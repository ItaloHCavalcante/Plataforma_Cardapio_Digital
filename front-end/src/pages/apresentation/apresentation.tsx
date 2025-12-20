import { useState } from 'react';
import { 
    Box, 
    Typography, 
    Link,
    Button,
} from '@mui/material';

import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import background from '../../assets/images/background.jpg';
import icon from '../../assets/images/orange-icon.png';
import thema from '../../assets/images/thema.png';
import Footer from '../../components/layout/footer/footer';

const Apresentation = () => {
    const { signIn, signed } = useAuth();
    const navigate = useNavigate();

    return (

        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            
            {/* HERO SECTION */}
            <Box
                sx={{
                    flexGrow: 1,
                    backgroundColor: '#1c1c1c70',
                    backgroundImage: `linear-gradient(to right, rgba(0, 0, 0, 0.42), rgba(0, 0, 0, 0.56), rgba(0, 0, 0, 0.99)), url(${background})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'right',
                    display: 'flex', 
                    flexDirection: 'column',
                    position: 'relative', 
                }}
            >
                {/* HEADER / NAV */}
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        p: '2vw', // Padding proporcional à largura da tela
                        width: '100%',
                    }}
                >
                    <Link 
                        component={RouterLink}
                        to="/" 
                        sx={{ zIndex: 100, ml: { xs: '1vw', md: '2vw' } }} 
                    >
                        <Box
                            component="img"
                            src={icon}
                            alt="Ícone do Site"
                            sx={{
                                width: '13vw', // Logo sempre proporcional
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                '&:hover': { transform: 'scale(1.02)', opacity: 0.9 }
                            }}
                        />
                    </Link>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '3vw', mr: '2vw' }}>
                        {['Cadastre seu Restaurante', 'Restaurantes'].map((text, index) => (
                            <Link 
                                key={index}
                                component={RouterLink}
                                to={index === 0 ? "/cadastro-restaurante" : "/dashboard"}
                                sx={{ 
                                    fontSize: '1.2vw', // Fonte escala com o monitor
                                    fontWeight: 'bold', 
                                    color: 'white', 
                                    textDecoration: 'none',
                                    '&:hover': { color: 'primary.main' }
                                }}
                            >
                                {text}
                            </Link>
                        ))}
                        {!signed && (
                            <Link 
                                component={RouterLink}
                                to="/login" 
                                sx={{ fontSize: '1.2vw', fontWeight: 'bold', color: 'white', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}
                            >
                                Login
                            </Link>
                        )}
                    </Box>
                </Box>

                {/* TEXTO PRINCIPAL */}
                <Box
                    sx={{
                        flexGrow: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        paddingLeft: '8vw', // Gap lateral proporcional
                        paddingBottom: '5vw',
                    }}
                >
                    <Typography
                        variant="h3"
                        sx={{
                            color: 'white',
                            fontSize: '4.3vw', // Tamanho ideal que você gostou
                            fontWeight: 'bold',
                            lineHeight: 1.1,
                            textShadow: '2px 2px 4px rgba(0, 0, 0, 0.7)',
                            maxWidth: '55vw' 
                        }}
                    >
                        TRANSFORME SEU NEGÓCIO COM<br/>
                        <Typography variant="h3" component="span" 
                            sx={{ 
                                color: 'primary.main', 
                                fontWeight:'bold',
                                fontSize: '4.4vw',
                                textShadow: '2px 2px 4px rgba(0, 0, 0, 0.7)',
                            }}
                        >CARDAPIU</Typography>
                    </Typography>

                    <Typography
                        variant="h6"
                        sx={{
                            marginTop: '1.5vw',
                            color: 'white',
                            fontSize: '1.8vw',
                            fontWeight: '600',
                            maxWidth: '40vw'
                        }}
                    >
                        Vem ser nosso parceiro também!
                    </Typography>

                    <Button
                        variant="contained"
                        component={RouterLink}
                        to="/cadastro-restaurante"
                        sx={{
                            marginTop: '2.5vw',
                            marginBottom: '4vw',
                            width: 'fit-content',
                            backgroundColor: 'primary.main',
                            color: 'black',
                            fontWeight: 'bold',
                            fontSize: '1.1vw', // Botão escala com a tela
                            padding: '0.8vw 2.5vw',
                            borderRadius: '0.5vw',
                            '&:hover': { backgroundColor: '#e67e22', transform: 'scale(1.05)' },
                            transition: 'all 0.2s'
                        }}
                    >
                        Começar agora
                    </Button>
                </Box>
            </Box>

            {/* SEÇÃO DE VANTAGENS (Proporcional) */}
            <Box sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                paddingY: '6vw',
                backgroundImage: 'linear-gradient(to right, #030202ff, #201408ff, #16100bff)',
            }}>
                <Typography sx={{
                    width: '80%',
                    textAlign: 'center',
                    marginBottom: '4vw',
                    color: 'primary.main',
                    fontSize: '2.5vw',
                    fontWeight: 'bold',
                    textTransform: 'uppercase'
                }}>
                    Qual a vantagem do nosso serviço para o seu restaurante?
                </Typography>

                <Box sx={{ 
                    display: 'grid', 
                    gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, 
                    gap: '4vw', // Gap entre colunas agora é proporcional
                    width: '85vw',
                    alignItems: 'start'
                }}>
                    {/* Lista de Vantagens */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '2.5vw' }}>
                        {[
                            { title: "Cardápio Digital", desc: "Seu cliente acessa via QR Code de forma rápida e intuitiva." },
                            { title: "Gestão em Tempo Real", desc: "Altere preços e pratos instantaneamente." },
                            { title: "Aumento nas Vendas", desc: "Fotos atraentes que incentivam o consumo." }
                        ].map((item, index) => (
                            <Box key={index} sx={{ borderLeft: '0.3vw solid', borderColor: 'primary.main', pl: '1.5vw' }}>
                                <Typography sx={{ color: 'white', fontWeight: 'bold', fontSize: '1.5vw' }}>
                                    {item.title}
                                </Typography>
                                <Typography sx={{ color: 'rgba(255,255,255,0.7)', fontSize: '1.1vw' }}>
                                    {item.desc}
                                </Typography>
                            </Box>
                        ))}
                    </Box>

                    {/* Imagens (Proporcionais) */}
                    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5vw' }}>
                        <Box component="img" src={thema} sx={{ width: '100%', borderRadius: '0.8vw', transform: 'rotate(-5deg)', transition: '0.3s', '&:hover': { transform: 'rotate(0deg) scale(1.05)', zIndex: 10 }}} />
                        <Box component="img" src={thema} sx={{ width: '100%', borderRadius: '0.8vw', transform: 'rotate(5deg) translateY(2vw)', transition: '0.3s', '&:hover': { transform: 'rotate(0deg) scale(1.05)', zIndex: 10 }}} />
                    </Box>
                </Box>

            </Box>

            <Footer/>
        </Box>
    );
};

export default Apresentation;