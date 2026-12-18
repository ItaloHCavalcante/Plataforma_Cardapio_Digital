import { createTheme } from '@mui/material/styles';
import { ptBR } from '@mui/material/locale';

export default createTheme({
  palette: {
    primary: { main: '#ff901e', dark: '#ed7d0a', contrastText: '#211407' },
    background: { default: '#fffbf6', paper: '#fff' },
    text: { primary: '#241b15', secondary: '#695d55' },
    divider: '#ede3da',
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: 'Roboto, Arial, sans-serif',
    button: { textTransform: 'none', fontWeight: 700, fontSize: '1rem' },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: {
      root: { padding: '11px 20px' }, outlined: { color: '#994400' },
    }},
    MuiOutlinedInput: { styleOverrides: { root: { background: 'white' } } },
    MuiInputLabel: { styleOverrides: { root: { '&.Mui-focused': { color: '#994400' } } } },
    MuiMenuItem: { styleOverrides: { root: { gap: 12, padding: '12px 20px' } } },
    MuiDialog: { styleOverrides: { paper: { margin: 16, borderRadius: 20 } } },
  },
}, ptBR);
