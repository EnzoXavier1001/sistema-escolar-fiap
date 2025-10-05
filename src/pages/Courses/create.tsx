import { z } from 'zod';
import Swal from 'sweetalert2';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { useAuth } from 'src/hooks/useAuth';

import { CourseService } from 'src/services/courses';
import { DashboardContent } from 'src/layouts/dashboard';

const CourseSchema = z.object({
  tituloCurso: z.string().min(3, 'O título do curso deve ter no mínimo 3 caracteres').max(100, 'O título do curso deve ter no máximo 100 caracteres'),
  conteudoCurso: z.string().min(10, 'O conteúdo do curso deve ter no mínimo 10 caracteres'),
});

type CourseSchema = z.infer<typeof CourseSchema>;

export function CourseCreate() {
  const { token } = useAuth();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const { register, handleSubmit, reset, formState: { errors },} = useForm<CourseSchema>({
    resolver: zodResolver(CourseSchema),
  });

  useEffect(() => {
    async function getCourseData() {
    if (isEditing) {
      const response = await CourseService.getById(id!);
      reset(response.data);
    }
  }

  getCourseData();
  }, [id, isEditing, reset]);

async function sendForm(data: CourseSchema) {
  try {
    let response;
    if (isEditing) {
        console.log(token, id, data)
      response = await CourseService.update(id!, data, token!);
      Swal.fire({
        icon: 'success',
        title: 'Sucesso!',
        text: 'Curso atualizado com sucesso!',
        confirmButtonColor: '#3085d6',
      });
    } else {
      response = await CourseService.create(data, token!);
      Swal.fire({
        icon: 'success',
        title: 'Sucesso!',
        text: 'Curso cadastrado com sucesso!',
        confirmButtonColor: '#3085d6',
      });
      reset()
    }
    console.log(response);
  } catch (error) {
    console.error(error);
    Swal.fire({
      icon: 'error',
      title: 'Erro!',
      text: 'Erro ao salvar curso. Verifique os dados e tente novamente.',
      confirmButtonColor: '#d33',
    });
  }
}

  return (
    <DashboardContent>
      <Box sx={{ mb: 5, display: 'flex', alignItems: 'center' }}>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>
          {isEditing ? 'Editar Curso' : 'Cadastrar Curso'}
        </Typography>
      </Box>

      <Card sx={{ p: 3 }}>
        <form onSubmit={handleSubmit(sendForm)}>
          <Grid container spacing={2}>
            <Grid size={12}>
              <TextField InputLabelProps={{ shrink: true }} fullWidth label="Título do Curso" {...register('tituloCurso')} />
              {errors.tituloCurso && <span style={{ color: 'red' }}>{errors.tituloCurso.message}</span>}
            </Grid>

          <Grid size={12}>
  <TextField
    InputLabelProps={{ shrink: true }}
    fullWidth
    label="Conteúdo do Curso"
    multiline
    minRows={4} // define a altura inicial
    {...register('conteudoCurso')}
  />
  {errors.conteudoCurso && (
    <span style={{ color: 'red' }}>{errors.conteudoCurso.message}</span>
  )}
</Grid>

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
