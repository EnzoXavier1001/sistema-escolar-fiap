import { z } from 'zod';
import Swal from 'sweetalert2';
import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';

import { useAuth } from 'src/hooks/useAuth';

import { CourseService } from 'src/services/courses';
import { StudentService } from 'src/services/student';
import { DashboardContent } from 'src/layouts/dashboard';
import { EnrollmentService } from 'src/services/enrollment';

const EnrollmentSchema = z.object({
  aluno: z.object({
    idAluno: z.number().min(1, 'Selecione um aluno'),
  }),
  curso: z.object({
    idCurso: z.number().min(1, 'Selecione um curso'),
  }),
});

type EnrollmentSchema = z.infer<typeof EnrollmentSchema>;

export function EnrollmentCreate() {
  const { token } = useAuth();

  const [courses, setCourses] = useState<{ idCurso: number; tituloCurso: string }[]>([]);
  const [students, setStudents] = useState<{ idAluno: number; nomeAluno: string }[]>([]);

  const { control, handleSubmit, reset, formState: { errors } } = useForm<EnrollmentSchema>({
    resolver: zodResolver(EnrollmentSchema),
    defaultValues: {
      aluno: { idAluno: 0 },
      curso: { idCurso: 0 },
    },
  });

  useEffect(() => {
    async function fetchOptions() {
      const coursesResponse = await CourseService.getAll();
      setCourses(coursesResponse.data);

      const studentsResponse = await StudentService.getAll();
      setStudents(studentsResponse.data);
    }
    fetchOptions();
  }, [token]);

  async function sendForm(data: EnrollmentSchema) {
    try {
      await EnrollmentService.create({
        idAlunos: [data.aluno.idAluno],
        idCurso: data.curso.idCurso,
        dataMatricula: new Date(),
      }, token!);

      Swal.fire({ icon: 'success', title: 'Sucesso!', text: 'Matrícula cadastrada!' });
      reset();
    } catch (error: any) {
      Swal.fire({ icon: 'error', title: 'Erro!', text: error?.response?.data?.errors[0] });
    }
  }

  return (
    <DashboardContent>
      <Box sx={{ mb: 5, display: 'flex', alignItems: 'center' }}>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>
          Cadastrar Matrícula
        </Typography>
      </Box>

      <Card sx={{ p: 3 }}>
        <form onSubmit={handleSubmit(sendForm)}>
          <Grid container spacing={2}>
            <Grid size={6}>
              <Controller
                name="aluno.idAluno"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel id="aluno-label">Aluno</InputLabel>
                    <Select {...field} labelId="aluno-label" label="Aluno" value={field.value || 0}>
                      <MenuItem value={0} disabled>Selecione um aluno</MenuItem>
                      {students.map(s => (
                        <MenuItem key={s.idAluno} value={s.idAluno}>{s.nomeAluno}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              />
              {errors.aluno && <Typography color="error">{errors.aluno.idAluno?.message}</Typography>}
            </Grid>

            <Grid size={6}>
              <Controller
                name="curso.idCurso"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel id="curso-label">Curso</InputLabel>
                    <Select {...field} labelId="curso-label" label="Curso" value={field.value || 0}>
                      <MenuItem value={0} disabled>Selecione um curso</MenuItem>
                      {courses.map(c => (
                        <MenuItem key={c.idCurso} value={c.idCurso}>{c.tituloCurso}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              />
              {errors.curso && <Typography color="error">{errors.curso.idCurso?.message}</Typography>}
            </Grid>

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
