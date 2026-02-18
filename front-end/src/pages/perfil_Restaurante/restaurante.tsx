import React, { useState, useEffect } from 'react';
import { Box, Typography, CircularProgress, Alert, Avatar, ButtonBase } from '@mui/material';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { Link as MuiRouterLink, useParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Navbar from '../../components/layout/navbar/navbar';
import { QRCodeSVG } from 'qrcode.react';
import { Button } from '@mui/material';
import QrCode2Icon from '@mui/icons-material/QrCode2';
import EditIcon from '@mui/icons-material/Edit';
import DownloadIcon from '@mui/icons-material/Download';
import Paper from '@mui/material/Paper';
import AddBoxIcon from '@mui/icons-material/AddBox';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import Footer from '../../components/layout/footer/footer';
import { estabelecimentoService, type Estabelecimento } from '../../services/estabelecimentoService';
import { produtoService, type Produto } from '../../services/produtoService';
import ModalFazerPedido from '../../components/ModalPedido/ModalFazerPedido'; 

const API_BASE_URL = 'http://localhost:3000';



const Restaurante = () => {
    const { id } = useParams<{ id: string }>();
    const { user } = useAuth();
    const [restaurante, setRestaurante] = useState<Estabelecimento | null>(null);
    const [produtos, setProdutos] = useState<Produto[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // --- ESTADOS PARA O MODAL DE PEDIDO ---
    const [modalOpen, setModalOpen] = useState(false);
    const [produtoSelecionado, setProdutoSelecionado] = useState<Produto | null>(null);

    const getImageUrl = (url: string | null | undefined) => {
        if (!url) return undefined;
        if (url.startsWith('http')) return url;
        return `${API_BASE_URL}${url}`;
    };

    const downloadQRCode = (nome: string) => {
        const svg = document.getElementById("qr-code-svg");
        if (svg) {
            const svgData = new XMLSerializer().serializeToString(svg);
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            const img = new Image();
            img.onload = () => {
                canvas.width = img.width;
                canvas.height = img.height;
                ctx?.drawImage(img, 0, 0);
                const pngFile = canvas.toDataURL("image/png");
                const downloadLink = document.createElement("a");
                downloadLink.download = `${nome}-qrcode.png`;
                downloadLink.href = pngFile;
                downloadLink.click();
            };
            img.src = "data:image/svg+xml;base64," + btoa(svgData);
        }
    };

    useEffect(() => {
        const fetchData = async () => {
            if (!id) return;
            try {
                setLoading(true);
                const restauranteData = await estabelecimentoService.buscarPorId(Number(id));
                setRestaurante(restauranteData);
                const produtosData = await produtoService.listarPorEstabelecimento(restauranteData.id);
                setProdutos(produtosData || []);
            } catch (err: any) {
                console.error(err);
                setError("Erro ao carregar dados.");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    const userId = user?.usuarioId ? Number(user.usuarioId) : null;
    const donoId = restaurante?.usuarioId ? Number(restaurante.usuarioId) : null;
    const isDono = userId !== null && donoId !== null && userId === donoId;
    
    // Função para abrir o modal de pedido
    const handleAbrirPedido = (produto: Produto) => {
        if (isDono) {
            alert("O dono do estabelecimento não pode fazer pedidos no próprio restaurante.");
            return;
        }
        setProdutoSelecionado(produto);
        setModalOpen(true);
    };

    return(
        <Box sx={{ backgroundColor:'#ffffff', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Navbar/>

            {loading && <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}><CircularProgress /></Box>}
            {error && <Alert severity="error" sx={{ mx: 4 }}>{error}</Alert>}

            {restaurante && !loading && (
                <>
                <Box sx={{ maxWidth: 1050, margin: '0 auto', display: 'flex', alignItems: 'center', my: 4 }}>
                    <Box sx={{ position: 'relative', left: '15%', transform: 'translateX(-50%)' }}>
                        <Avatar
                            src={getImageUrl(restaurante.capaUrl) || undefined}
                            sx={{
                                width: { xs: 120, sm: 150, md: 200 }, 
                                height: { xs: 120, sm: 150, md: 200 },
                                border: '4px solid', borderColor: 'primary.main',
                                boxShadow: 3, bgcolor: '#ccc'
                            }}
                        >
                            <AccountCircleIcon sx={{ fontSize: 80, color: '#fff' }} />
                        </Avatar>
                    </Box>
                    
                    <Box sx={{ ml: -4, position:'relative', left: '10%' }}>
                        <Typography variant="h4" fontWeight="bold">{restaurante.nome}</Typography>
                        <Typography color="text.secondary">{restaurante.endereco}</Typography>
                        <Typography variant="body1" sx={{ mt: 1 }}>{restaurante.descricao}</Typography>

                        {/* Ações do dono do restaurante */}
                        <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 10 }}>
                        

                        {isDono && (
                            <MuiRouterLink 
                                to={`/restaurante/${restaurante.id}/adicionar-item`} 
                                style={{ textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', alignItems:'center' }}
                                
                            >
                                <AddBoxIcon color="primary" sx={{ fontSize: 50 }}/>
                                <Typography variant='subtitle2' color="primary" fontWeight="bold">Adicionar Prato</Typography>
                            </MuiRouterLink>
                        )}

                        
                        {isDono && (
                            <MuiRouterLink 
                                to={`/restaurante/${restaurante.id}/adicionar-item`} 
                                style={{ textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', alignItems:'center' }}
                                
                            >
                                <EditIcon color="primary" sx={{ fontSize: 35, mb: '1.3vh', mt: '1.2vh'}}/>
                                <Typography variant='subtitle2' color="primary" fontWeight="bold">Editar Restaurante</Typography>
                            </MuiRouterLink>
                        )}

                        {/* Gera QR Code para o dono do restaurante */}
                        {isDono && (
                            <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>

                                <Box sx={{ p: 1, bgcolor: '#ffffffff', borderRadius:2, boxShadow: 2, height: '100%' }}>
                                    <QRCodeSVG 
                                        id="qr-code-svg"
                                        value={window.location.href} 
                                        size={30}
                                        level={"H"}
                                    />
                                </Box>
                                <Button
                                    startIcon={<DownloadIcon sx={{ mt: -0.5 }}/>}
                                    size="small"
                                    onClick={() => restaurante && downloadQRCode(restaurante.nome)}
                                    sx={{ fontSize: '0.8rem', mt: -1.6, color: "primary", fontWeight: "bold" }}
                                >
                                        Baixar QR Code
                                </Button>
                            </Box>
                        )}

                        </Box>
                    </Box>

                    <Box sx={{ ml: '10vw', mr: 8, display: 'flex', flexDirection: 'column', alignItems:'center'}}>

                        
                    </Box>
                </Box>

                <Box sx={{ my: 6, borderBottom: '1px solid #ddd', maxWidth: 1050, margin: '0 auto'}} />
                
                <Paper elevation={0} sx={{ display:'flex', flexDirection: 'column', alignItems: 'center', maxWidth: 900, margin: '0 auto', mt: 4, mb: 4, backgroundColor: 'transparent' }}>
                    <Typography variant="h5" component="h2" fontWeight="bold" sx={{ mb: 4 }}>
                        Menu
                    </Typography>

                    {produtos.length === 0 && (
                        <Alert severity="info" sx={{ width: '100%', maxWidth: 600 }}>
                            Este restaurante ainda não cadastrou nenhum prato.
                        </Alert>
                    )}

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, width: '120%', maxWidth: 850 }}>
                        {produtos.map((item) => (
                            <Box 
                                key={item.id} 
                                sx={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    p: 2, 
                                    boxShadow: 1, 
                                    borderRadius: 2,
                                    // Adicionar efeito de hover para indicar interatividade
                                    transition: '0.2s',
                                    '&:hover': { boxShadow: 3, cursor: !isDono ? 'pointer' : 'default' }
                                }}
                                onClick={() => !isDono && handleAbrirPedido(item)} // Clique no card abre o pedido
                            >
                                <Avatar variant="rounded" src={getImageUrl(item.imagemUrl) || undefined} sx={{ width: 80, height: 80, mr: 2 }} />
                                <Box sx={{ flex: 1}}>
                                    <Typography fontWeight="bold">{item.nome}</Typography>
                                    <Typography variant="body2">{item.descricao}</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1, ml: 2 }}>
                                    <Typography fontWeight="bold" color="primary">R$ {Number(item.preco).toFixed(2).replace('.', ',')}</Typography>
                                    
                                    {!isDono && (
                                        <Box sx={{ display: 'flex', alignItems: 'center', color: 'primary.main', fontSize: '0.8rem' }}>
                                            <ShoppingCartIcon fontSize="small" sx={{ mr: 0.5 }} />
                                            Pedir
                                        </Box>
                                    )}
                                </Box>
                            </Box>
                        ))}
                    </Box>
                </Paper>

                {/* --- COMPONENTE DO MODAL --- */}
                {restaurante && (
                    <ModalFazerPedido 
                        open={modalOpen} 
                        onClose={() => setModalOpen(false)} 
                        produto={produtoSelecionado}
                        estabelecimentoId={restaurante.id}
                    />
                )}
                </>
            )}
            <Footer/>
        </Box>
    );
};

export default Restaurante;