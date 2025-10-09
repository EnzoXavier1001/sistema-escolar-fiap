import { z } from 'zod';
import Swal from 'sweetalert2';
import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Select, MenuItem, InputLabel, FormControl } from '@mui/material';

import { useAuth } from 'src/hooks/useAuth';

import { StudentService } from 'src/services/student';
import { AddressService } from 'src/services/address';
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
  const { token } = useAuth();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const { register, handleSubmit, setValue, reset, formState: { errors }, control } = useForm<StudentSchema>({
    resolver: zodResolver(StudentSchema),
  });

  useEffect(() => {
    async function getStudentData() {
    if (isEditing) {
      const response = await StudentService.getById(id!);
      reset(response.data);
    }
  }

  getStudentData();
  }, [id, isEditing, reset]);

  async function sendForm(data: StudentSchema) {
    try {
      let response;
      if (isEditing) {
        response = await StudentService.update(id!, data, token!);
      } else {
        response = await StudentService.create(data, token!);
        Swal.fire({ icon: 'success', title: 'Sucesso!', text: 'Estudante cadastrado com sucesso!' });
      }
      console.log(response);
    } catch (error) {
      console.error(error);
      alert('Erro ao salvar estudante. Verifique os dados e tente novamente.');
    }
  }

  async function handleCepBlur(cep: string) {
    const { data } = await AddressService.getByCep(cep);
    if (!data.erro) {
      setValue('endereco', data.logradouro);
      setValue('cidade', data.localidade);
      setValue('estado', data.uf);
    }
  }

  return (
    <DashboardContent>
      <Box sx={{ mb: 5, display: 'flex', alignItems: 'center' }}>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>
          {isEditing ? 'Editar Estudante' : 'Cadastrar Estudante'}
        </Typography>
      </Box>

      <Card sx={{ p: 3 }}>
        <form onSubmit={handleSubmit(sendForm)}>
          <Grid container spacing={2}>
            <Grid size={12}>
              <TextField InputLabelProps={{ shrink: true }} fullWidth label="Nome Completo" {...register('nomeAluno')} />
              {errors.nomeAluno && <span style={{ color: 'red' }}>{errors.nomeAluno.message}</span>}
            </Grid>

            <Grid size={3}>
              <TextField InputLabelProps={{ shrink: true }} fullWidth label="CPF" {...register('cpf')} />
              {errors.cpf && <span style={{ color: 'red' }}>{errors.cpf.message}</span>}
            </Grid>
            <Grid size={3}>
             <Controller
                name="sexo"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel id="sexo-label">Gênero</InputLabel>
                    <Select
                      labelId="sexo-label"
                      {...field}
                      value={field.value || ''} 
                    >
                      <MenuItem value="M">Masculino</MenuItem>
                      <MenuItem value="F">Feminino</MenuItem>
                    </Select>
                    {errors.sexo && (
                      <span style={{ color: 'red' }}>{errors.sexo.message}</span>
                    )}
                  </FormControl>
                )}
              />
            </Grid>
            <Grid size={3}>
              <TextField InputLabelProps={{ shrink: true }} fullWidth label="Telefone" {...register('telefone')} />
              {errors.telefone && <span style={{ color: 'red' }}>{errors.telefone.message}</span>}
            </Grid>

            <Grid size={6}>
              <TextField InputLabelProps={{ shrink: true }} fullWidth type="email" label="E-mail" {...register('emailAluno')} />
              {errors.emailAluno && <span style={{ color: 'red' }}>{errors.emailAluno.message}</span>}
            </Grid>
            <Grid size={6}>
              <TextField InputLabelProps={{ shrink: true }} fullWidth type="password" label="Senha" {...register('password')} />
              {errors.password && <span style={{ color: 'red' }}>{errors.password.message}</span>}
            </Grid>

            <Grid size={8}>
              <TextField InputLabelProps={{ shrink: true }} fullWidth label="Endereço" {...register('endereco')} />
              {errors.endereco && <span style={{ color: 'red' }}>{errors.endereco.message}</span>}
            </Grid>
            <Grid size={4}>
              <TextField InputLabelProps={{ shrink: true }} fullWidth label="Estado" {...register('estado')} />
              {errors.estado && <span style={{ color: 'red' }}>{errors.estado.message}</span>}
            </Grid>

            <Grid size={8}>
              <TextField InputLabelProps={{ shrink: true }} fullWidth label="Cidade" {...register('cidade')} />
              {errors.cidade && <span style={{ color: 'red' }}>{errors.cidade.message}</span>}
            </Grid>
            <Grid size={4}>
              <TextField
                InputLabelProps={{ shrink: true }}
                fullWidth
                label="CEP"
                {...register('cep', {
                  onBlur: (event) => handleCepBlur(event.target.value),
                })}
              />
              {errors.cep && <span style={{ color: 'red' }}>{errors.cep.message}</span>}
            </Grid>

            {/* Botão Salvar */}
            <Grid size={12} textAlign="right">
              <Button type="submit" variant="contained" color="success">
                {isEditing ? 'Atualizar' : 'Salvar'}
              </Button>
            </Grid>
          </Grid>
        </form>
      </Card>
    </DashboardContent>
  );
}
