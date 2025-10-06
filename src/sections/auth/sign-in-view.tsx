import { z } from 'zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import InputAdornment from '@mui/material/InputAdornment';

import { useRouter } from 'src/routes/hooks';

import { useAuth } from 'src/hooks/useAuth';

import { Iconify } from 'src/components/iconify';

import ilustrationImg from '../../../public/assets/illustrations/illustration_login.png';

const loginSchema = z.object({
  email: z.string().email({ message: 'E-mail inválido' }),
  password: z.string().min(6, { message: 'A senha deve ter pelo menos 6 caracteres' }),
});

type LoginSchema = z.infer<typeof loginSchema>;

export function SignInView() {
  const { register, handleSubmit, formState: { errors } } = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
  });

  const router = useRouter();
  const { login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSignIn(data: LoginSchema) {
    try {
      setLoading(true);
      await login(data.email, data.password);
      router.push('/dashboard/app');
    } catch (error) {
      console.error('Login failed:', error);
      setLoading(false);
    }
  }

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        bgcolor: '#f4f6f8',
        px: 2,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          maxWidth: 1000,
          width: '100%',
          bgcolor: 'white',
          borderRadius: 2,
          boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
          overflow: 'hidden',
        }}
      >
        {/* Lado esquerdo (ilustração) */}
        <Box
          sx={{
            flex: 1,
            display: { xs: 'none', md: 'flex' },
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(180deg, #e6f4ea 0%, #ffffff 100%)',
            p: 5,
          }}
        >
          <Box
            component="img"
            src={ilustrationImg}
            alt="Login Illustration"
            sx={{
              width: '80%',
              maxWidth: 420,
              height: 'auto',
            }}
          />
        </Box>

        {/* Lado direito (formulário) */}
        <Box
          sx={{
            flex: 1,
            p: { xs: 4, md: 6 },
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <Typography variant="overline" sx={{ color: 'text.secondary', mb: 1 }}>
            LOGIN
          </Typography>

          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            Gerenciador
          </Typography>

          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4 }}>
            Realize seu login para acesso a ferramenta de gestão
          </Typography>

          <form onSubmit={handleSubmit(handleSignIn)}>
            <TextField
              fullWidth
              label="E-mail"
              {...register('email')}
              error={!!errors.email}
              helperText={errors.email?.message}
              sx={{ mb: 3 }}
            />

            <TextField
              fullWidth
              label="Senha"
              {...register('password')}
              type={showPassword ? 'text' : 'password'}
              error={!!errors.password}
              helperText={errors.password?.message}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                      <Iconify icon={showPassword ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{ mb: 3 }}
            />

            <Button
              fullWidth
              size="large"
              type="submit"
              variant="contained"
              sx={{
                bgcolor: '#1976d2',
                textTransform: 'none',
                fontWeight: 600,
                '&:hover': { bgcolor: '#1565c0' },
              }}
              disabled={loading}
            >
              {loading ? 'Entrando...' : 'Login'}
            </Button>
          </form>
        </Box>
      </Box>
    </Box>
  );
}
