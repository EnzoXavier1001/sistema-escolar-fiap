import { z } from 'zod'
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

const loginSchema = z.object({
  email: z.email({ message: 'E-mail inválido' }),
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
    console.log(data)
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
          minHeight: '100vh',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#f9f9f9',
          px: 2,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            maxWidth: 900,
            width: '100%',
            bgcolor: '#fff',
            borderRadius: 3,
            boxShadow: 3,
            overflow: 'hidden',
          }}
        >
          {/* Coluna da imagem */}
          <Box
            sx={{
              flex: 1,
              display: { xs: 'none', md: 'flex' },
              alignItems: 'center',
              justifyContent: 'center',
              background: 'linear-gradient(180deg, #e8f5e9 0%, #ffffff 100%)',
              p: 3,
            }}
          >
            <img
              src="/login-illustration.png" // substitua pela sua imagem
              alt="Login Illustration"
              style={{ maxWidth: '100%', height: 'auto' }}
            />
          </Box>

          {/* Coluna do formulário */}
          <Box sx={{ flex: 1, p: 5, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <Typography variant="overline" sx={{ mb: 1 }}>
              LOGIN
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
              Gerenciador
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Realize seu login para acesso à ferramenta de gestão
            </Typography>
            <form onSubmit={handleSubmit(handleSignIn)}>
              <TextField
                fullWidth
                label="E-mail"
                {...register('email')}
              />
              {errors.email && <span style={{ color: 'red' }}>{errors.email.message}</span>}
              <TextField
                fullWidth
                label="Senha"
                {...register('password')}
                type={showPassword ? 'text' : 'password'}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                        <Iconify icon={showPassword ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              {errors.password && <span style={{ color: 'red' }}>{errors.password.message}</span>}
              <Button
                fullWidth
                size="large"
                type="submit"
                variant="contained"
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