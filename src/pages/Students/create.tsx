import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';
import { z } from 'zod';

import { endpoint } from 'src/api/api';
import { DashboardContent } from 'src/layouts/dashboard';

const StudentSchema = z.object({
  nomeAluno: z.string().min(1, 'Nome é obrigatório'),
  emailAluno: z.string().email('E-mail inválido'),
  password: z.string().min(8, 'Senha deve ter no mínimo 8 caracteres'),
  cpf: z.string().min(11, 'CPF inválido'),
  cep: z.string().min(8, 'CEP inválido'),
  sexo: z.enum(['M', 'F'], 'Gênero inválido'),
  telefone: z.string().min(10, 'Telefone inválido'),
  endereco: z.string().min(1, 'Endereço é obrigatório'),
  estado: z.string().min(2, 'Estado é obrigatório'),
  cidade: z.string().min(2, 'Cidade é obrigatório'),
});

type StudentSchema = z.infer<typeof StudentSchema>;

export function StudentCreate() {
  const { register, handleSubmit, formState: { errors } } = useForm<StudentSchema>({
    resolver: zodResolver(StudentSchema),
  });

  async function sendForm(data: StudentSchema) {
    try {
      const response = await endpoint.post('/alunos', data, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer <SEU_TOKEN_AQUI>`,
        },
      });

      console.log(response);
      alert('Estudante cadastrado com sucesso!');
    } catch (error) {
      console.error(error);
      alert('Erro ao cadastrar estudante. Verifique os dados e tente novamente.');
    }
  }

  return (
    <DashboardContent>
      <Box sx={{ mb: 5, display: 'flex', alignItems: 'center' }}>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>
          Cadastrar Estudante
        </Typography>
      </Box>

      <Card sx={{ p: 3 }}>
        <form onSubmit={handleSubmit(sendForm)}>
          <Grid container spacing={2}>
            <Grid size={12}>
              <TextField fullWidth label="Nome Completo" {...register('nomeAluno')} />
              {errors.nomeAluno && <span style={{ color: 'red' }}>{errors.nomeAluno.message}</span>}
            </Grid>

            <Grid size={3}>
              <TextField fullWidth label="CPF" {...register('cpf')} />
              {errors.cpf && <span style={{ color: 'red' }}>{errors.cpf.message}</span>}
            </Grid>
            <Grid size={3}>
              <FormControl fullWidth>
                <InputLabel id="sexo-label">Sexo</InputLabel>
                <Select labelId="sexo-label" label="Sexo" {...register('sexo')}>
                  <MenuItem value="M">Masculino</MenuItem>
                  <MenuItem value="F">Feminino</MenuItem>
                </Select>
                {errors.sexo && <span style={{ color: 'red' }}>{errors.sexo.message}</span>}
              </FormControl>
            </Grid>
            <Grid size={3}>
              <TextField fullWidth label="Telefone" {...register('telefone')} />
              {errors.telefone && <span style={{ color: 'red' }}>{errors.telefone.message}</span>}
            </Grid>

            <Grid size={6}>
              <TextField fullWidth type="email" label="E-mail" {...register('emailAluno')} />
              {errors.emailAluno && <span style={{ color: 'red' }}>{errors.emailAluno.message}</span>}
            </Grid>
            <Grid size={6}>
              <TextField fullWidth type="password" label="Senha" {...register('password')} />
              {errors.password && <span style={{ color: 'red' }}>{errors.password.message}</span>}
            </Grid>

            <Grid size={8}>
              <TextField fullWidth label="Endereço" {...register('endereco')} />
              {errors.endereco && <span style={{ color: 'red' }}>{errors.endereco.message}</span>}
            </Grid>
            <Grid size={4}>
              <TextField fullWidth label="Estado" {...register('estado')} />
              {errors.estado && <span style={{ color: 'red' }}>{errors.estado.message}</span>}
            </Grid>

            <Grid size={8}>
              <TextField fullWidth label="Cidade" {...register('cidade')} />
              {errors.cidade && <span style={{ color: 'red' }}>{errors.cidade.message}</span>}
            </Grid>
            <Grid size={4}>
              <TextField fullWidth label="CEP" {...register('cep')} />
              {errors.cep && <span style={{ color: 'red' }}>{errors.cep.message}</span>}
            </Grid>

            {/* Botão Salvar */}
            <Grid size={12} textAlign="right">
              <Button type="submit" variant="contained" color="success">
                Salvar
              </Button>
            </Grid>
          </Grid>
        </form>
      </Card>
    </DashboardContent>
  );
}
