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
    button: {
      textTransform: 'none',
      fontWeight: 700,
    },
  },
  components: {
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
          borderRadius: 8,
          color: '#3f464d',
        },
      },
    },
  },
});
