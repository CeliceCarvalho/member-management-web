import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: {
      main: '#00789b',
      dark: '#00566f',
    },
    secondary: {
      main: '#ffc400',
    },
    background: {
      default: '#f5f7fc',
      paper: '#ffffff',
    },
    text: {
      primary: '#071a30',
      secondary: '#3f464d',
    },
  },
  shape: {
    borderRadius: 8,
  },
  typography: {
    fontFamily: 'StackSansHeadline, Arial, sans-serif',
    h3: { '@media (max-width:599.95px)': { fontSize: '2rem' } },
    h4: { '@media (max-width:599.95px)': { fontSize: '1.5rem' } },
    h5: { '@media (max-width:599.95px)': { fontSize: '1.2rem' } },
    button: {
      textTransform: 'none',
      fontWeight: 700,
    },
  },
  components: {
    MuiTable: {
      styleOverrides: {
        root: {
          '@media (max-width:599.95px)': {
            '&.mobile-member-table': {
              display: 'block',
              '& thead': { display: 'none' },
              '& tbody': { display: 'block' },
              '& tbody tr': { display: 'grid', gridTemplateColumns: '56px minmax(0, 1fr)', position: 'relative', padding: 12, borderBottom: '1px solid #d7dee8' },
              '& tbody td': { display: 'block', border: 0, minWidth: 0, padding: '6px 4px', overflowWrap: 'anywhere' },
              '& tbody td:nth-of-type(n+3)': { gridColumn: '1 / -1' },
              '& tbody td[data-label]::before': { content: 'attr(data-label)', display: 'block', fontSize: 12, color: '#3f464d', marginBottom: 4 },
              '& tbody td.member-actions': { position: 'absolute', top: 8, right: 8, padding: 0 },
              '& tbody td.member-name': { paddingRight: 44 },
            },
          },
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          minHeight: 44,
          borderRadius: 8,
          paddingInline: 18,
          fontSize: 15,
        },
        sizeLarge: {
          minHeight: 52,
          paddingInline: 24,
          fontSize: 16,
        },
        containedPrimary: {
          color: '#ffffff',
        },
        outlined: {
          borderWidth: 1.5,
          '&:hover': {
            borderWidth: 1.5,
          },
        },
      },
    },
    MuiButtonGroup: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 8,
        },
        grouped: {
          minHeight: 44,
          borderRadius: 8,
          paddingInline: 18,
          fontWeight: 700,
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          width: 40,
          height: 40,
          flexShrink: 0,
          '@media (max-width:599.95px)': { width: 44, height: 44 },
          borderRadius: 8,
          color: '#3f464d',
        },
      },
    },
  },
});
